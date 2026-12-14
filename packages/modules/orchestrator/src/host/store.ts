import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { dirname } from 'node:path';
import { parsePair, type Pair } from '../core/settings.js';

export const MAX_ENABLED_SESSIONS = 1024;

function writeJsonAtomic(file: string, data: unknown): void {
  const temporary = `${file}.${randomUUID()}.tmp`;
  mkdirSync(dirname(file), { recursive: true });
  try {
    writeFileSync(temporary, `${JSON.stringify(data, null, 2)}\n`, { flag: 'wx' });
    renameSync(temporary, file);
  } finally {
    rmSync(temporary, { force: true });
  }
}

export class PairStore {
  private value: Pair | null = null;

  constructor(private readonly file: string, warn: (message: string) => void) {
    try {
      this.value = parsePair(JSON.parse(readFileSync(file, 'utf8')));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') warn('Could not load the saved model pair.');
    }
  }

  get(): Pair | null {
    return this.value;
  }

  save(input: unknown): void {
    const pair = parsePair(input);
    writeJsonAtomic(this.file, pair);
    this.value = pair;
  }
}

function validSessionId(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= 256 && value.trim() === value;
}

export class EnabledSessionStore {
  private readonly ids = new Set<string>();

  constructor(private readonly file: string, warn: (message: string) => void) {
    try {
      const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));
      if (!Array.isArray(parsed)) throw new Error('Invalid enabled session list.');
      for (const item of parsed) {
        if (this.ids.size >= MAX_ENABLED_SESSIONS) break;
        if (validSessionId(item)) this.ids.add(item);
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') warn('Could not load saved orchestration sessions.');
    }
  }

  has(sessionId: string): boolean {
    return this.ids.has(sessionId);
  }

  get size(): number {
    return this.ids.size;
  }

  add(sessionId: string): void {
    if (this.ids.has(sessionId)) return;
    if (this.ids.size >= MAX_ENABLED_SESSIONS) {
      throw new Error('Disable the mode in an old session before enabling it here.');
    }
    const next = [...this.ids, sessionId];
    writeJsonAtomic(this.file, next);
    this.ids.add(sessionId);
  }

  delete(sessionId: string): void {
    if (!this.ids.has(sessionId)) return;
    const next = [...this.ids].filter(id => id !== sessionId);
    writeJsonAtomic(this.file, next);
    this.ids.delete(sessionId);
  }
}
