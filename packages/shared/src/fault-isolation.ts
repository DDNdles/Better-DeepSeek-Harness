import type { ModuleDescriptor, ModuleId } from './catalog.js';

export type ModuleRuntimeStatus =
  | 'active'
  | 'disabled'
  | 'planned'
  | 'conflict'
  | 'dependency-disabled'
  | 'error';

export interface ModuleStatusSnapshot {
  readonly id: ModuleId;
  readonly legacyPackageName: string;
  readonly category: ModuleDescriptor['category'];
  readonly stage: ModuleDescriptor['stage'];
  readonly hasHost: boolean;
  readonly hasClient: boolean;
  readonly enabled: boolean;
  readonly status: ModuleRuntimeStatus;
  readonly message?: string;
}

export interface CordisPluginLike {
  readonly name?: string;
  readonly inject?: readonly string[] | Record<string, unknown>;
  readonly Config?: unknown;
  apply(ctx: any, config?: any): unknown;
}

export interface DisposableHandle {
  dispose(): Promise<void> | void;
}

function normalizeLegacyPackageName(name: string): string {
  if (!name) return '';
  if (name.startsWith('@')) {
    const slash = name.indexOf('/');
    if (slash > 0) return name.slice(slash + 1);
  }
  return name;
}

/**
 * Inspect Cordis Loader (when present on the host context) to find legacy
 * standalone `dsh-*` plugins (unscoped or scoped, e.g. `@ddnoodles/dsh-*`)
 * that are already active in the same profile.
 */
export function detectLegacyPluginConflicts(
  ctx: any,
  legacyPackageNames: readonly string[],
): Set<string> {
  const conflicts = new Set<string>();
  const target = new Set(legacyPackageNames);

  let loader: any;
  try {
    loader = typeof ctx?.get === 'function' ? ctx.get('loader') : undefined;
  } catch {
    loader = undefined;
  }
  const rawEntries = typeof loader?.entries === 'function' ? loader.entries() : loader?.entries;
  if (rawEntries && typeof rawEntries[Symbol.iterator] === 'function') {
    for (const entry of rawEntries) {
      if (!entry || entry.disabled) continue;
      const pkgName =
        typeof entry.options?.name === 'string'
          ? entry.options.name.trim()
          : typeof entry.name === 'string'
            ? entry.name.trim()
            : '';
      // Orphan patch overrides in cordis.patch.yml (e.g. `- id: dsh-workflow / disabled: false`)
      // carry no package `name` and are not active standalone plugins.
      if (!pkgName) continue;
      if (pkgName === 'better-deepseek-harness' || pkgName.startsWith('better-deepseek-harness/')) {
        continue;
      }
      const rowId =
        typeof entry.options?.id === 'string'
          ? entry.options.id
          : typeof entry.id === 'string'
            ? entry.id
            : '';
      const normalizedPkg = normalizeLegacyPackageName(pkgName);
      if (target.has(pkgName)) conflicts.add(pkgName);
      else if (target.has(normalizedPkg)) conflicts.add(normalizedPkg);
      if (target.has(rowId)) conflicts.add(rowId);
    }
  }

  // Also check Cordis root registry if available
  const registry = ctx?.registry;
  if (registry && typeof registry.values === 'function') {
    for (const runtime of registry.values()) {
      const runtimeName = runtime?.name;
      if (typeof runtimeName === 'string') {
        const normalizedRuntime = normalizeLegacyPackageName(runtimeName);
        if (target.has(runtimeName)) {
          conflicts.add(runtimeName);
        } else if (target.has(normalizedRuntime)) {
          conflicts.add(normalizedRuntime);
        }
      }
    }
  }

  return conflicts;
}

/**
 * Wrap a module plugin so that synchronous/asynchronous failures inside `apply`
 * are isolated to that single module and recorded without crashing sibling modules.
 */
export function createIsolatedPlugin(
  moduleId: ModuleId,
  plugin: CordisPluginLike,
  onStatus: (status: ModuleRuntimeStatus, message?: string) => void,
): CordisPluginLike {
  const wrapper: CordisPluginLike = {
    name: `bdsh:${moduleId}`,
    ...(plugin.inject ? { inject: plugin.inject } : {}),
    apply(ctx: any, config?: any) {
      try {
        const result = plugin.apply(ctx, config);
        if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
          return Promise.resolve(result).then(
            () => {
              onStatus('active');
            },
            (error) => {
              const message = error instanceof Error ? error.message : String(error);
              ctx.logger?.warn?.(`[better-deepseek-harness] module "${moduleId}" failed asynchronously: ${message}`);
              onStatus('error', message);
            },
          );
        }
        onStatus('active');
        return undefined;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        ctx.logger?.warn?.(`[better-deepseek-harness] module "${moduleId}" failed: ${message}`);
        onStatus('error', message);
        return undefined;
      }
    },
  };
  return wrapper;
}

/**
 * Mount a Cordis sub-plugin and return a safe disposer handle.
 */
export function mountIsolatedSubPlugin(
  ctx: any,
  moduleId: ModuleId,
  plugin: CordisPluginLike,
  config: unknown,
  onStatus: (status: ModuleRuntimeStatus, message?: string) => void,
): DisposableHandle {
  try {
    const isolated = createIsolatedPlugin(moduleId, plugin, onStatus);
    const fork = ctx.plugin(isolated, config);
    return {
      async dispose() {
        try {
          await fork?.dispose?.();
        } catch {
          // Best-effort cleanup for fault-isolated sub-fiber
        }
      },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    ctx.logger?.warn?.(`[better-deepseek-harness] failed to mount "${moduleId}": ${message}`);
    onStatus('error', message);
    return { dispose() {} };
  }
}
