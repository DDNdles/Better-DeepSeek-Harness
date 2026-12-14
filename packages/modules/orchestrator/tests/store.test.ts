import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { EnabledSessionStore, PairStore } from '../src/host/store.js';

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

it('persists enabled session IDs across restarts and tolerates corrupt files', () => {
  const file = join(directory, 'sessions.json');
  const warn = vi.fn();
  const store = new EnabledSessionStore(file, warn);
  expect(store.has('session-a')).toBe(false);
  store.add('session-a');
  store.add('session-b');
  expect(new EnabledSessionStore(file, warn).has('session-a')).toBe(true);
  expect(new EnabledSessionStore(file, warn).has('session-b')).toBe(true);
  store.delete('session-a');
  const reloaded = new EnabledSessionStore(file, warn);
  expect(reloaded.has('session-a')).toBe(false);
  expect(reloaded.has('session-b')).toBe(true);
  expect(warn).not.toHaveBeenCalled();

  writeFileSync(file, '{corrupt', 'utf8');
  expect(new EnabledSessionStore(file, warn).size).toBe(0);
  expect(warn).toHaveBeenCalledOnce();
});
