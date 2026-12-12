import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_SETTINGS, type NotifySettings, type NotifySettingsPatch } from '../core/types.js';

export function normalizeSettings(raw: unknown): NotifySettings {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    enabled: typeof input.enabled === 'boolean' ? input.enabled : DEFAULT_SETTINGS.enabled,
    sound: typeof input.sound === 'boolean' ? input.sound : DEFAULT_SETTINGS.sound,
  };
}

export class NotifySettingsStore {
  readonly filePath: string | null;
  private cache: NotifySettings | null = null;

  constructor(dataDir: string) {
    this.filePath = dataDir && dataDir !== ':memory:' ? path.join(dataDir, 'settings.json') : null;
  }

  get(): NotifySettings {
    if (!this.cache) {
      let raw: unknown = {};
      try {
        if (this.filePath && fs.existsSync(this.filePath)) {
          raw = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
        }
      } catch {
        raw = {};
      }
      this.cache = normalizeSettings(raw);
    }
    return { ...this.cache };
  }

  update(patch: NotifySettingsPatch): NotifySettings {
    const next = this.get();
    for (const key of ['enabled', 'sound'] as const) {
      if (patch[key] === undefined) continue;
      if (typeof patch[key] !== 'boolean') {
        throw new Error(`${key} must be a boolean`);
      }
      next[key] = patch[key];
    }
    this.cache = next;
    this.persist(next);
    return this.get();
  }

  private persist(value: NotifySettings): void {
    if (!this.filePath) return;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const text = `${JSON.stringify(value, null, 2)}\n`;
    const tmp = `${this.filePath}.tmp-${process.pid}-${Date.now()}`;
    try {
      fs.writeFileSync(tmp, text, 'utf8');
      fs.renameSync(tmp, this.filePath);
    } catch {
      try {
        fs.rmSync(tmp, { force: true });
      } catch {
        // Ignore cleanup failure.
      }
      fs.writeFileSync(this.filePath, text, 'utf8');
    }
  }
}
