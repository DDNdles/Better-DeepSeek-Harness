import {
  detectLegacyPluginConflicts,
  MODULE_BY_ID,
  MODULE_CATALOG,
  mountIsolatedSubPlugin,
  type DisposableHandle,
  type ModuleId,
  type ModuleRuntimeStatus,
  type ModuleStatusSnapshot,
  type ModuleToggleMap,
} from '@bdsh/shared';
import pkg from '../../package.json' with { type: 'json' };
import { WIRED_HOST_MODULES, type HostModuleRegistration } from './registry.js';
import { BundleSettingsStore } from './store.js';

export interface BundleDiagnostics {
  readonly version: string;
  readonly platform: string;
  readonly arch: string;
  readonly nodeVersion: string;
}

export interface ControlStatusPayload {
  readonly modules: readonly ModuleStatusSnapshot[];
  readonly enabledMap: ModuleToggleMap;
  readonly legacyConflicts: readonly string[];
  readonly loaderManaged?: boolean;
  readonly diagnostics?: BundleDiagnostics;
}

const SUBMODULE_PREFIX = 'better-deepseek-harness/';

function detectLoaderManagedMode(ctx: any): boolean {
  let loader: any;
  try {
    loader = typeof ctx?.get === 'function' ? ctx.get('loader') : undefined;
  } catch {
    return false;
  }
  if (!loader || typeof loader.entries !== 'function') return false;
  try {
    for (const entry of loader.entries()) {
      const name = entry?.options?.name;
      if (typeof name === 'string' && name.startsWith(SUBMODULE_PREFIX)) {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

export class BundleControlService {
  private readonly hostRegistry = new Map<ModuleId, HostModuleRegistration>();
  private readonly handles = new Map<ModuleId, DisposableHandle>();
  private readonly loaderContexts = new Map<ModuleId, any>();
  private readonly statusMap = new Map<ModuleId, { status: ModuleRuntimeStatus; message?: string }>();
  private readonly legacyConflicts: Set<string>;
  private readonly store: BundleSettingsStore;
  private readonly loaderManagedMode: boolean;
  private reconcileQueue: Promise<void> = Promise.resolve();
  private disposed = false;

  constructor(
    private readonly ctx: any,
    private readonly options: {
      dshHome: string;
      dataDir: string;
      disabledModules?: readonly string[];
      extraHostModules?: readonly HostModuleRegistration[];
      loaderManaged?: boolean;
    },
  ) {
    this.store = new BundleSettingsStore(options.dataDir, options.disabledModules ?? []);
    for (const reg of options.extraHostModules ?? WIRED_HOST_MODULES) {
      this.hostRegistry.set(reg.id, reg);
    }
    this.legacyConflicts = detectLegacyPluginConflicts(
      ctx,
      MODULE_CATALOG.map((item) => item.legacyPackageName),
    );
    this.loaderManagedMode = options.loaderManaged ?? detectLoaderManagedMode(ctx);
  }

  get isLoaderManaged(): boolean {
    return this.loaderManagedMode;
  }

  start(): void {
    void this.reconcile();
  }

  async ready(): Promise<void> {
    await this.reconcileQueue;
  }

  async attachLoaderModule(id: ModuleId, subCtx: any): Promise<void> {
    if (!(id in MODULE_BY_ID)) {
      throw new Error(`Unknown module: ${id}`);
    }
    this.loaderContexts.set(id, subCtx);
    await this.reconcile();
  }

  async detachLoaderModule(id: ModuleId, subCtx?: any): Promise<void> {
    const current = this.loaderContexts.get(id);
    if (subCtx !== undefined && current !== subCtx) return;
    this.loaderContexts.delete(id);
    await this.reconcile();
  }

  reconcile(): Promise<void> {
    const run = this.reconcileQueue.then(
      () => this.reconcileInternal(),
      () => this.reconcileInternal(),
    );
    this.reconcileQueue = run;
    return run;
  }

  private async reconcileInternal(): Promise<void> {
    if (this.disposed) return;
    const toggles = this.store.getToggles();

    // First unmount any disabled, conflicted, or dependency-blocked modules (reverse order)
    const orderedIds = Array.from(this.hostRegistry.keys());
    for (const id of [...orderedIds].reverse()) {
      const descriptor = MODULE_BY_ID[id];
      const desired = this.computeEligibility(id, toggles);
      if (desired.canMount) continue;

      const existing = this.handles.get(id);
      if (existing) {
        this.handles.delete(id);
        await existing.dispose();
      }
      this.statusMap.set(id, { status: desired.status, message: desired.message });
      if (descriptor.stage === 'active' && desired.status === 'conflict') {
        this.ctx.logger?.warn?.(
          `[better-deepseek-harness] skipping "${id}": standalone "${descriptor.legacyPackageName}" is already active`,
        );
      }
    }

    // Mount eligible wired modules in dependency order
    for (const id of orderedIds) {
      if (this.disposed) return;
      const desired = this.computeEligibility(id, toggles);
      if (!desired.canMount) continue;
      if (this.handles.has(id)) continue;

      const reg = this.hostRegistry.get(id)!;
      let plugin;
      try {
        plugin = 'load' in reg ? await reg.load() : reg.plugin;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.statusMap.set(id, { status: 'error', message });
        this.ctx.logger?.warn?.(`[better-deepseek-harness] module "${id}" failed to load: ${message}`);
        continue;
      }
      if (this.disposed) return;
      if (!this.computeEligibility(id, this.store.getToggles()).canMount) continue;
      const modConfig = reg.buildConfig ? reg.buildConfig({ dshHome: this.options.dshHome }) : {};
      const mountCtx = this.loaderManagedMode ? (this.loaderContexts.get(id) ?? this.ctx) : this.ctx;
      this.statusMap.set(id, { status: 'active' });
      const handle = mountIsolatedSubPlugin(mountCtx, id, plugin, modConfig, (status, message) => {
        this.statusMap.set(id, { status, message });
      });
      this.handles.set(id, handle);
    }

    // Flush one turn so Cordis finishes activating dependent sub-fibers
    await new Promise((resolve) => setTimeout(resolve, 0));

    // Mark unwired modules cleanly
    for (const item of MODULE_CATALOG) {
      if (this.hostRegistry.has(item.id)) continue;
      if (item.stage === 'planned') {
        this.statusMap.set(item.id, { status: 'planned' });
      } else {
        this.statusMap.set(item.id, {
          status: toggles[item.id] ? 'active' : 'disabled',
        });
      }
    }
  }

  private computeEligibility(
    id: ModuleId,
    toggles: ModuleToggleMap,
  ): { canMount: true } | { canMount: false; status: ModuleRuntimeStatus; message?: string } {
    const descriptor = MODULE_BY_ID[id];
    if (descriptor.stage !== 'active') {
      return { canMount: false, status: 'planned' };
    }
    if (this.legacyConflicts.has(descriptor.legacyPackageName)) {
      return {
        canMount: false,
        status: 'conflict',
        message: `Standalone package "${descriptor.legacyPackageName}" is active`,
      };
    }
    if (this.loaderManagedMode && !this.loaderContexts.has(id)) {
      return {
        canMount: false,
        status: 'disabled',
        message: 'Disabled in DSH Plugins',
      };
    }
    if (!toggles[id]) {
      return { canMount: false, status: 'disabled' };
    }
    for (const dep of descriptor.dependsOn ?? []) {
      const depCheck = this.computeEligibility(dep, toggles);
      if (!depCheck.canMount) {
        return {
          canMount: false,
          status: 'dependency-disabled',
          message: `Requires "${dep}"`,
        };
      }
    }
    return { canMount: true };
  }

  getStatus(): ControlStatusPayload {
    const toggles = this.store.getToggles();
    const modules: ModuleStatusSnapshot[] = MODULE_CATALOG.map((item) => {
      const state = this.statusMap.get(item.id) ?? {
        status: item.stage === 'planned' ? 'planned' : toggles[item.id] ? 'active' : 'disabled',
      };
      const loaderActive = !this.loaderManagedMode || this.loaderContexts.has(item.id);
      return {
        id: item.id,
        legacyPackageName: item.legacyPackageName,
        category: item.category,
        stage: item.stage,
        hasHost: item.hasHost,
        hasClient: item.hasClient,
        enabled: toggles[item.id] && loaderActive,
        status: state.status,
        ...(state.message ? { message: state.message } : {}),
      };
    });

    return {
      modules,
      enabledMap: toggles,
      legacyConflicts: Array.from(this.legacyConflicts),
      loaderManaged: this.loaderManagedMode,
      diagnostics: {
        version: typeof pkg.version === 'string' ? pkg.version : '0.0.0',
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
      },
    };
  }

  async setModuleEnabled(id: ModuleId, enabled: boolean): Promise<ControlStatusPayload> {
    if (!(id in MODULE_BY_ID)) {
      throw new Error(`Unknown module: ${id}`);
    }
    this.store.setEnabled(id, enabled);
    await this.reconcile();
    return this.getStatus();
  }

  async resetDefaults(): Promise<ControlStatusPayload> {
    this.store.resetDefaults();
    await this.reconcile();
    return this.getStatus();
  }

  async dispose(): Promise<void> {
    this.disposed = true;
    this.loaderContexts.clear();
    const entries = [...this.handles.entries()].reverse();
    this.handles.clear();
    for (const [, handle] of entries) {
      await handle.dispose();
    }
  }
}
