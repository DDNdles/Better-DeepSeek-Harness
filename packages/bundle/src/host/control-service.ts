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
import { WIRED_HOST_MODULES, type HostModuleRegistration } from './registry.js';
import { BundleSettingsStore } from './store.js';

export interface ControlStatusPayload {
  readonly modules: readonly ModuleStatusSnapshot[];
  readonly enabledMap: ModuleToggleMap;
  readonly legacyConflicts: readonly string[];
}

export class BundleControlService {
  private readonly hostRegistry = new Map<ModuleId, HostModuleRegistration>();
  private readonly handles = new Map<ModuleId, DisposableHandle>();
  private readonly statusMap = new Map<ModuleId, { status: ModuleRuntimeStatus; message?: string }>();
  private readonly legacyConflicts: Set<string>;
  private readonly store: BundleSettingsStore;

  constructor(
    private readonly ctx: any,
    private readonly options: {
      dshHome: string;
      dataDir: string;
      disabledModules?: readonly string[];
      extraHostModules?: readonly HostModuleRegistration[];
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
  }

  start(): void {
    void this.reconcile();
  }

  async reconcile(): Promise<void> {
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
      const desired = this.computeEligibility(id, toggles);
      if (!desired.canMount) continue;
      if (this.handles.has(id)) continue;

      const reg = this.hostRegistry.get(id)!;
      const modConfig = reg.buildConfig ? reg.buildConfig({ dshHome: this.options.dshHome }) : {};
      this.statusMap.set(id, { status: 'active' });
      const handle = mountIsolatedSubPlugin(this.ctx, id, reg.plugin, modConfig, (status, message) => {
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
      return {
        id: item.id,
        legacyPackageName: item.legacyPackageName,
        category: item.category,
        stage: item.stage,
        hasHost: item.hasHost,
        hasClient: item.hasClient,
        enabled: toggles[item.id],
        status: state.status,
        ...(state.message ? { message: state.message } : {}),
      };
    });

    return {
      modules,
      enabledMap: toggles,
      legacyConflicts: Array.from(this.legacyConflicts),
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
    const entries = [...this.handles.entries()].reverse();
    this.handles.clear();
    for (const [, handle] of entries) {
      await handle.dispose();
    }
  }
}
