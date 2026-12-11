import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import { renderStylePrompt, suggestGate } from '../src/core/styles.js';
import { DEFAULT_SETTINGS, OUTPUT_STYLE_IDS } from '../src/core/types.js';
import { OutputStyleSettingsStore, normalizeSettings } from '../src/host/settings.js';
import { cardKindOf, parseCard } from '../src/client/cards.js';

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});

describe('style prompts', () => {
  test('default injects nothing; every other style injects text', () => {
    expect(renderStylePrompt(DEFAULT_SETTINGS)).toBe('');
    for (const style of OUTPUT_STYLE_IDS.filter((s) => s !== 'default')) {
      expect(renderStylePrompt({ ...DEFAULT_SETTINGS, style })).toMatch(/# Output Style:/);
    }
  });

  test('cards toggle switches fenced card tags', () => {
    const on = renderStylePrompt({ ...DEFAULT_SETTINGS, style: 'learning', cards: true });
    const off = renderStylePrompt({ ...DEFAULT_SETTINGS, style: 'learning', cards: false });
    expect(on).toContain('dsh-learn');
    expect(on).toContain('dsh-insight');
    expect(off).not.toContain('dsh-learn');
    expect(off).toContain('Learn by Doing');
  });

  test('suggest mode embeds the gating rules and appendix', () => {
    expect(suggestGate()).toMatch(/Execute directly/);
    const text = renderStylePrompt({ ...DEFAULT_SETTINGS, style: 'suggest', customAppendix: 'Answer in Chinese' });
    expect(text).toContain(suggestGate());
    expect(text).toContain('dsh-suggest');
    expect(text).toContain('Answer in Chinese');
  });
});

describe('settings store', () => {
  test('persists and reloads, rejects invalid values', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-output-style-'));
    dirs.push(dir);
    const store = new OutputStyleSettingsStore(dir);
    expect(store.get()).toEqual(DEFAULT_SETTINGS);
    store.update({ style: 'Suggest' as any, cards: false });
    expect(new OutputStyleSettingsStore(dir).get()).toMatchObject({ style: 'suggest', cards: false });
    expect(() => store.update({ style: 'bogus' as any })).toThrow(/Invalid style/);
    expect(() => store.update({ cards: 'yes' as any })).toThrow(/boolean/);
    expect(normalizeSettings({ style: 42 }).style).toBe('default');
  });
});

describe('card parsing', () => {
  test('detects card kinds from code class names', () => {
    expect(cardKindOf('language-dsh-insight')).toBe('insight');
    expect(cardKindOf('hljs language-dsh-suggest')).toBe('suggest');
    expect(cardKindOf('language-ts')).toBeUndefined();
  });

  test('parses title, fields, bullets and continuation lines', () => {
    const card = parseCard('learn', 'title: Hint\ncontext: built UI\n  more context\ntask: implement it\n- point one\n- point two');
    expect(card.title).toBe('Hint');
    expect(card.fields).toEqual([
      { label: 'context', body: 'built UI\nmore context' },
      { label: 'task', body: 'implement it' },
    ]);
    expect(card.bullets).toEqual(['point one', 'point two']);
  });
});
