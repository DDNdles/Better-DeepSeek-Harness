import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_SETTINGS,
  MAX_APPENDIX_CHARS,
  OUTPUT_STYLE_IDS,
  type OutputStyleId,
  type OutputStyleSettings,
  type OutputStyleSettingsPatch,
} from '../core/types.js';

export function normalizeStyle(value: unknown): OutputStyleId | undefined {
  if (typeof value !== 'string') return undefined;
  const lower = value.trim().toLowerCase();
  return (OUTPUT_STYLE_IDS as readonly string[]).includes(lower) ? (lower as OutputStyleId) : undefined;
}

export function normalizeSettings(raw: unknown): OutputStyleSettings {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    style: normalizeStyle(input.style) ?? DEFAULT_SETTINGS.style,
    cards: typeof input.cards === 'boolean' ? input.cards : DEFAULT_SETTINGS.cards,
    applyToSubagents:
      typeof input.applyToSubagents === 'boolean' ? input.applyToSubagents : DEFAULT_SETTINGS.applyToSubagents,
    customAppendix:
      typeof input.customAppendix === 'string' ? input.customAppendix.slice(0, MAX_APPENDIX_CHARS) : '',
  };
}

export class OutputStyleSettingsStore {
  readonly filePath: string | null;
  private cache: OutputStyleSettings | null = null;

  constructor(dataDir: string) {
    this.filePath = dataDir && dataDir !== ':memory:' ? path.join(dataDir, 'settings.json') : null;
  }

  get(): OutputStyleSettings {
    if (!this.cache) {
      let raw: unknown = {};
      try {
        if (this.filePath && fs.existsSync(this.filePath)) raw = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
      } catch {
        raw = {};
      }
      this.cache = normalizeSettings(raw);
    }
    return { ...this.cache };
  }

  update(patch: OutputStyleSettingsPatch): OutputStyleSettings {
    const next = this.get();
    if (patch.style !== undefined) {
      const style = normalizeStyle(patch.style);
      if (!style) throw new Error(`Invalid style: ${String(patch.style)}`);
      next.style = style;
    }
    for (const key of ['cards', 'applyToSubagents'] as const) {
      if (patch[key] === undefined) continue;
      if (typeof patch[key] !== 'boolean') throw new Error(`${key} must be a boolean`);
      next[key] = patch[key] as boolean;
    }
    if (patch.customAppendix !== undefined) {
      if (typeof patch.customAppendix !== 'string') throw new Error('customAppendix must be a string');
      if (patch.customAppendix.length > MAX_APPENDIX_CHARS) {
        throw new Error(`customAppendix exceeds ${MAX_APPENDIX_CHARS} characters`);
      }
      next.customAppendix = patch.customAppendix;
    }
    this.cache = next;
    this.persist(next);
    return this.get();
  }

  private persist(value: OutputStyleSettings): void {
    if (!this.filePath) return;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const text = `${JSON.stringify(value, null, 2)}\n`;
    const tmp = `${this.filePath}.tmp-${process.pid}-${Date.now()}`;
    try {
      fs.writeFileSync(tmp, text, 'utf8');
      try {
        fs.renameSync(tmp, this.filePath);
      } catch {
        // Windows may reject rename while the destination is briefly locked.
        fs.writeFileSync(this.filePath, text, 'utf8');
      }
    } finally {
      try {
        if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
      } catch {
        // best effort
      }
    }
  }
}
