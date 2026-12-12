import fs from 'node:fs';
import path from 'node:path';
import {
  createDefaultToggleMap,
  MODULE_BY_ID,
  MODULE_CATALOG,
  type ModuleId,
  type ModuleToggleMap,
} from '@bdsh/shared';

export interface PersistedSettings {
  readonly version: 1;
  readonly modules: ModuleToggleMap;
}

export class BundleSettingsStore {
  private readonly filePath: string;
  private state: ModuleToggleMap;

  constructor(dataDir: string, configDisabled: readonly string[] = []) {
    this.filePath = path.join(dataDir, 'settings.json');
    this.state = this.load(configDisabled);
  }

  private load(configDisabled: readonly string[]): ModuleToggleMap {
    const base = createDefaultToggleMap();
    for (const id of configDisabled) {
      if (id in MODULE_BY_ID) {
        base[id as ModuleId] = false;
      }
    }

    try {
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedSettings>;
      if (parsed && typeof parsed === 'object' && parsed.modules && typeof parsed.modules === 'object') {
        for (const item of MODULE_CATALOG) {
          const val = (parsed.modules as Record<string, unknown>)[item.id];
          if (typeof val === 'boolean') {
            base[item.id] = val;
          }
        }
      }
    } catch {
      // Missing or malformed settings file falls back cleanly to defaults
    }

    return base;
  }

  getToggles(): ModuleToggleMap {
    return { ...this.state };
  }

  isEnabled(id: ModuleId): boolean {
    return this.state[id] !== false;
  }

  setEnabled(id: ModuleId, enabled: boolean): ModuleToggleMap {
    this.state = { ...this.state, [id]: enabled };
    this.save();
    return this.getToggles();
  }

  resetDefaults(): ModuleToggleMap {
    this.state = createDefaultToggleMap();
    this.save();
    return this.getToggles();
  }

  private save(): void {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    const payload: PersistedSettings = {
      version: 1,
      modules: this.state,
    };
    fs.writeFileSync(tmpPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }
}
