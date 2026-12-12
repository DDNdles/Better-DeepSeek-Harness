import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PairStore } from '../src/host/store.js';

let directory: string;
beforeEach(() => { directory = mkdtempSync(join(tmpdir(), 'dsho-settings-')); });
afterEach(() => { rmSync(directory, { recursive: true, force: true }); });

it('persists only the pair and preserves it when an invalid change is rejected', () => {
  const file = join(directory, 'settings.json');
  const pair = { planner: { provider: 'group', model: 'nested/model' }, executor: { provider: 'api', model: 'exec' } };
  const warn = vi.fn();
  const store = new PairStore(file, warn);
  expect(store.get()).toBeNull();
  store.save({ ...pair, prompt: 'do not persist' });
  expect(() => store.save({ ...pair, executor: { model: 'invalid' } })).toThrow();
  expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual(pair);
  expect(new PairStore(file, warn).get()).toEqual(pair);
  expect(warn).not.toHaveBeenCalled();
});

it('handles unreadable settings data without activating an invalid route', () => {
  const file = join(directory, 'settings.json');
  writeFileSync(file, '{bad json', 'utf8');
  const warn = vi.fn();
  expect(new PairStore(file, warn).get()).toBeNull();
  expect(warn).toHaveBeenCalledOnce();
});
