import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { clipText, redactSecrets, sanitizeSlug } from '../core/redact.js';
import {
  DEFAULT_SETTINGS,
  MAX_NOTE_CHARS,
  MAX_ROLLOUTS_RETAINED,
  MAX_SUMMARY_BYTES,
  type AdHocNote,
  type AdHocNoteAction,
  type RolloutRecord,
  type StyleMemorySettings,
  type StyleMemorySettingsPatch,
} from '../core/types.js';

interface PersistedState {
  version: 1;
  settings: StyleMemorySettings;
  notes: AdHocNote[];
  lastConsolidatedAt: number | null;
  totalLookups: number;
}

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function normalizeSettings(raw?: Partial<StyleMemorySettings> | null): StyleMemorySettings {
  const src = raw ?? {};
  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : DEFAULT_SETTINGS.enabled,
    autoLearn: typeof src.autoLearn === 'boolean' ? src.autoLearn : DEFAULT_SETTINGS.autoLearn,
    injectProfile: typeof src.injectProfile === 'boolean' ? src.injectProfile : DEFAULT_SETTINGS.injectProfile,
    applyToSubagents:
      typeof src.applyToSubagents === 'boolean' ? src.applyToSubagents : DEFAULT_SETTINGS.applyToSubagents,
    mode: src.mode === 'mirror' ? 'mirror' : 'understand',
    minTurnsPerSession: clampInt(src.minTurnsPerSession, DEFAULT_SETTINGS.minTurnsPerSession, 1, 10),
    maxUnusedDays: clampInt(src.maxUnusedDays, DEFAULT_SETTINGS.maxUnusedDays, 7, 365),
    maxSummaryBytes: clampInt(src.maxSummaryBytes, DEFAULT_SETTINGS.maxSummaryBytes, 1500, MAX_SUMMARY_BYTES),
  };
}

function atomicWrite(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.tmp.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2, 8)}`;
  fs.writeFileSync(tempPath, content, 'utf8');
  fs.renameSync(tempPath, filePath);
}

function safeRolloutFileName(sessionId: string): string {
  const hash = crypto.createHash('sha256').update(sessionId).digest('hex').slice(0, 12);
  const stem = sanitizeSlug(sessionId, 'session').slice(0, 32);
  return `${stem}-${hash}.json`;
}

export class StyleMemoryStorage {
  readonly statePath: string;
  readonly summaryPath: string;
  readonly handbookPath: string;
  readonly rolloutsDir: string;
  readonly notesMarkdownPath: string;

  private state: PersistedState;
  private rollouts = new Map<string, RolloutRecord>();
  private summaryMarkdown = '';
  private handbookMarkdown = '';

  constructor(readonly dataDir: string) {
    this.statePath = path.join(dataDir, 'state.json');
    this.summaryPath = path.join(dataDir, 'memory_summary.md');
    this.handbookPath = path.join(dataDir, 'MEMORY.md');
    this.rolloutsDir = path.join(dataDir, 'rollouts');
    this.notesMarkdownPath = path.join(dataDir, 'notes', 'ad_hoc.md');
    this.state = this.loadState();
    this.loadRollouts();
    this.summaryMarkdown = this.readTextFile(this.summaryPath);
    this.handbookMarkdown = this.readTextFile(this.handbookPath);
  }

  private readTextFile(filePath: string): string {
    try {
      return fs.readFileSync(filePath, 'utf8');
    } catch {
      return '';
    }
  }

  private loadState(): PersistedState {
    try {
      const raw = JSON.parse(fs.readFileSync(this.statePath, 'utf8')) as Partial<PersistedState>;
      const notes = Array.isArray(raw.notes)
        ? raw.notes.filter(
            (n): n is AdHocNote =>
              Boolean(n && typeof n.id === 'string' && typeof n.text === 'string' && typeof n.createdAt === 'number'),
          )
        : [];
      return {
        version: 1,
        settings: normalizeSettings(raw.settings),
        notes,
        lastConsolidatedAt: typeof raw.lastConsolidatedAt === 'number' ? raw.lastConsolidatedAt : null,
        totalLookups: typeof raw.totalLookups === 'number' && Number.isFinite(raw.totalLookups) ? raw.totalLookups : 0,
      };
    } catch {
      return {
        version: 1,
        settings: { ...DEFAULT_SETTINGS },
        notes: [],
        lastConsolidatedAt: null,
        totalLookups: 0,
      };
    }
  }

  private loadRollouts(): void {
    this.rollouts.clear();
    if (!fs.existsSync(this.rolloutsDir)) return;
    let entries: string[];
    try {
      entries = fs.readdirSync(this.rolloutsDir);
    } catch {
      return;
    }
    for (const entry of entries) {
      if (!entry.endsWith('.json')) continue;
      try {
        const parsed = JSON.parse(
          fs.readFileSync(path.join(this.rolloutsDir, entry), 'utf8'),
        ) as RolloutRecord;
        if (parsed && typeof parsed.sessionId === 'string') {
          this.rollouts.set(parsed.sessionId, parsed);
        }
      } catch {
        // Ignore corrupted rollout files
      }
    }
  }

  private persistState(): void {
    atomicWrite(this.statePath, JSON.stringify(this.state, null, 2) + '\n');
    const noteLines = [
      '# Ad-Hoc User Style Notes',
      '',
      ...this.state.notes.map((n) => {
        const date = new Date(n.createdAt).toISOString();
        return `- [${n.action.toUpperCase()}] (${date})${n.quote ? ` \`"${n.quote}"\` ->` : ''} ${n.text}`;
      }),
      '',
    ];
    atomicWrite(this.notesMarkdownPath, noteLines.join('\n'));
  }

  getSettings(): StyleMemorySettings {
    return { ...this.state.settings };
  }

  updateSettings(patch: StyleMemorySettingsPatch): StyleMemorySettings {
    this.state.settings = normalizeSettings({ ...this.state.settings, ...patch });
    this.persistState();
    return this.getSettings();
  }

  getNotes(): AdHocNote[] {
    return this.state.notes.map((n) => ({ ...n }));
  }

  addNote(input: { action: AdHocNoteAction; quote?: string; text: string }): AdHocNote {
    const action: AdHocNoteAction =
      input.action === 'forget' || input.action === 'correct' ? input.action : 'add';
    const text = clipText(input.text ?? '', MAX_NOTE_CHARS);
    const quote = input.quote ? clipText(input.quote, 140) : undefined;
    if (!text && !quote) {
      throw new Error('Note text or quote is required.');
    }
    const note: AdHocNote = {
      id: `note-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`,
      action,
      ...(quote ? { quote } : {}),
      text: text || quote || '',
      createdAt: Date.now(),
    };
    this.state.notes = [...this.state.notes, note].slice(-100);
    this.persistState();
    return { ...note };
  }

  removeNote(id: string): boolean {
    const before = this.state.notes.length;
    this.state.notes = this.state.notes.filter((n) => n.id !== id);
    if (this.state.notes.length === before) return false;
    this.persistState();
    return true;
  }

  getRollouts(): RolloutRecord[] {
    return [...this.rollouts.values()].sort((a, b) => b.updatedAt - a.updatedAt);
  }

  getRollout(sessionId: string): RolloutRecord | undefined {
    return this.rollouts.get(sessionId);
  }

  upsertRollout(record: RolloutRecord): RolloutRecord {
    const existing = this.rollouts.get(record.sessionId);
    const merged: RolloutRecord = {
      ...record,
      usageCount: Math.max(record.usageCount, existing?.usageCount ?? 0),
      lastUsedAt: record.lastUsedAt ?? existing?.lastUsedAt,
    };
    this.rollouts.set(merged.sessionId, merged);
    atomicWrite(
      path.join(this.rolloutsDir, safeRolloutFileName(merged.sessionId)),
      JSON.stringify(merged, null, 2) + '\n',
    );
    this.pruneExcessRollouts();
    return merged;
  }

  deleteRollout(sessionId: string): boolean {
    const existed = this.rollouts.delete(sessionId);
    if (!existed) return false;
    const filePath = path.join(this.rolloutsDir, safeRolloutFileName(sessionId));
    try {
      fs.rmSync(filePath, { force: true });
    } catch {
      // Ignore already-removed file
    }
    return true;
  }

  private pruneExcessRollouts(): void {
    if (this.rollouts.size <= MAX_ROLLOUTS_RETAINED) return;
    const sorted = [...this.rollouts.values()].sort(
      (a, b) => (b.lastUsedAt ?? b.updatedAt) - (a.lastUsedAt ?? a.updatedAt),
    );
    const toRemove = sorted.slice(MAX_ROLLOUTS_RETAINED);
    for (const r of toRemove) {
      this.deleteRollout(r.sessionId);
    }
  }

  recordLookupHits(sessionIds: readonly string[]): void {
    const now = Date.now();
    let changed = false;
    for (const id of sessionIds) {
      const r = this.rollouts.get(id);
      if (!r) continue;
      r.usageCount += 1;
      r.lastUsedAt = now;
      atomicWrite(
        path.join(this.rolloutsDir, safeRolloutFileName(r.sessionId)),
        JSON.stringify(r, null, 2) + '\n',
      );
      changed = true;
    }
    if (changed) {
      this.state.totalLookups += 1;
      this.persistState();
    }
  }

  getSummaryMarkdown(): string {
    return this.summaryMarkdown;
  }

  getHandbookMarkdown(): string {
    return this.handbookMarkdown;
  }

  getLastConsolidatedAt(): number | null {
    return this.state.lastConsolidatedAt;
  }

  getTotalLookups(): number {
    return this.state.totalLookups;
  }

  saveConsolidated(summaryMarkdown: string, handbookMarkdown: string, timestamp = Date.now()): void {
    const safeSummary = redactSecrets(summaryMarkdown);
    const safeHandbook = redactSecrets(handbookMarkdown);
    this.summaryMarkdown = safeSummary;
    this.handbookMarkdown = safeHandbook;
    this.state.lastConsolidatedAt = timestamp;
    atomicWrite(this.summaryPath, safeSummary);
    atomicWrite(this.handbookPath, safeHandbook);
    this.persistState();
  }

  resetAll(): void {
    for (const id of [...this.rollouts.keys()]) {
      this.deleteRollout(id);
    }
    this.state.notes = [];
    this.state.lastConsolidatedAt = null;
    this.state.totalLookups = 0;
    this.summaryMarkdown = '';
    this.handbookMarkdown = '';
    try {
      fs.rmSync(this.summaryPath, { force: true });
      fs.rmSync(this.handbookPath, { force: true });
    } catch {
      // Ignore missing files
    }
    this.persistState();
  }
}
