import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { renderStylePrompt, suggestGate } from '../src/core/styles.js';
import { DEFAULT_SETTINGS, OUTPUT_STYLE_IDS } from '../src/core/types.js';
import { OutputStyleSettingsStore, normalizeSettings } from '../src/host/settings.js';
import { cardKindOf, parseCard } from '../src/client/cards.js';
import { OutputCardFence, registerCardFences } from '../src/client/OutputCard.js';
import { fillGlassMap, glassSpring } from '../src/client/glass.js';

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

describe('glass selection', () => {
  test('the flat center stays neutral and the curved bevel refracts inward', () => {
    const width = 81;
    const height = 61;
    const data = new Uint8ClampedArray(width * height * 4);
    fillGlassMap({ width, height, data, colorSpace: 'srgb' });
    const pixel = (column: number, row: number) => data.slice((row * width + column) * 4, (row * width + column) * 4 + 4);
    expect(Array.from(pixel(40, 30))).toEqual([128, 128, 0, 255]);
    expect(pixel(1, 30)[0]).toBeGreaterThan(200);
    expect(pixel(79, 30)[0]).toBeLessThan(56);
    expect(pixel(40, 1)[1]).toBeGreaterThan(200);
    expect(pixel(40, 59)[1]).toBeLessThan(56);
    expect(Array.from(pixel(0, 0))).toEqual([128, 128, 0, 255]);
  });

  test('the spring begins at the old position, overshoots and settles exactly', () => {
    expect(glassSpring(0)).toBe(1);
    expect(glassSpring(0.27)).toBeLessThan(0);
    expect(Math.abs(glassSpring(0.95))).toBeLessThan(0.01);
    expect(glassSpring(1)).toBe(0);
  });
});

describe('card parsing', () => {
  test('detects the language passed by the host fence slot', () => {
    expect(cardKindOf('dsh-insight')).toBe('insight');
    expect(cardKindOf('dsh-suggest')).toBe('suggest');
    expect(cardKindOf('ts')).toBeUndefined();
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

describe('chat fence cards', () => {
  const fallback = createElement('pre', null, 'Original fence');
  const render = (lang: string, code: string) => renderToStaticMarkup(createElement(OutputCardFence, {
    lang, code, t: (key) => key, children: fallback,
  }));

  test('registers only the three tagged chat fences', () => {
    const registrations: unknown[] = [];
    registerCardFences({ slots: {
      inject: (slot: string, callback: () => void) => {
        expect(slot).toBe('conversation.chat.markdown.fence');
        callback();
      },
      register: (options: unknown, component: unknown) => {
        expect(component).toBe(OutputCardFence);
        registrations.push(options);
      },
    } }, 'dsh-output-style');
    expect(registrations).toEqual(['insight', 'learn', 'suggest'].map((kind) => ({
      name: 'conversation.chat.markdown.fence',
      key: `dsh-${kind}`,
      id: `dsh-output-style/fence/${kind}`,
      locale: 'dsh-output-style',
    })));
  });

  test('renders an insight as prose with safe inline formatting, not a code block', () => {
    const html = render('dsh-insight', 'title: Why `WebView2`?\n- Reuse the **same service**.\n- Keep <script> as literal text.');
    expect(html).toContain('data-dos-card="insight"');
    expect(html).toContain('Why <code>WebView2</code>?');
    expect(html).toContain('<li>Reuse the <strong>same service</strong>.</li>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toMatch(/<(pre|svg|script)\b/);
  });

  test('uses labeled fields for learning and orders suggest steps', () => {
    expect(render('dsh-learn', 'task: Write `parse()`')).toContain('<dt>task</dt><dd>Write <code>parse()</code></dd>');
    expect(render('dsh-suggest', '1. Inspect\n2. Validate')).toContain('<ol class="dos-card-list"><li>Inspect</li><li>Validate</li></ol>');
  });

  test('preserves ordinary and empty fences', () => {
    expect(render('text', 'title: Normal example\n- leave this alone')).toBe('<pre>Original fence</pre>');
    expect(render('dsh-insight', 'title: ')).toBe('<pre>Original fence</pre>');
  });
});
