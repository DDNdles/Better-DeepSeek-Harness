import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { dirname } from 'node:path';
import { parsePair, type Pair } from '../core/settings.js';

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
    const temporary = `${this.file}.${randomUUID()}.tmp`;
    mkdirSync(dirname(this.file), { recursive: true });
    try {
      writeFileSync(temporary, `${JSON.stringify(pair, null, 2)}\n`, { flag: 'wx' });
      renameSync(temporary, this.file);
    } finally {
      rmSync(temporary, { force: true });
    }
    this.value = pair;
  }
}
