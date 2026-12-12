import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientSource = fs.readFileSync(path.join(__dirname, 'client.js'), 'utf8');

function loadClientPlugin(extraGlobals = {}) {
  let loaded = null;
  const fakeReact = {
    Fragment: Symbol('Fragment'),
    createElement: (type, props, ...children) => ({ type, props, children }),
    useState: (v) => [typeof v === 'function' ? v() : v, () => {}],
    useEffect: () => {},
    useRef: (v) => ({ current: v }),
    useCallback: (fn) => fn,
    useMemo: (fn) => fn(),
  };
  const fakeReactDOM = {
    createPortal: (node, target) => ({ __portal: true, node, target }),
  };
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    URL,
    File: globalThis.File,
    Blob: globalThis.Blob,
    Map,
    Set,
    Math,
    Date,
    Promise,
    Object,
    Array,
    Number,
    String,
    Boolean,
    RegExp,
    JSON,
    Error,
    window: {
      __ModuleLoader__: {
        load(spec) {
          loaded = spec;
        },
      },
      localStorage: {
        _map: new Map(),
        getItem(k) { return this._map.has(k) ? this._map.get(k) : null; },
        setItem(k, v) { this._map.set(k, String(v)); },
      },
      addEventListener() {},
      removeEventListener() {},
    },
    globalThis: {},
    ...extraGlobals,
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(clientSource, sandbox, { filename: 'client.js' });
  assert.ok(loaded, 'client.js must call window.__ModuleLoader__.load');
  assert.equal(loaded.id, '@ddnoodles/dsh-office-annotate');
  const mod = loaded.factory((id) => {
    if (id === 'react') return fakeReact;
    if (id === 'react-dom') return fakeReactDOM;
    throw new Error(`Unexpected require(${id})`);
  });
  return { mod, sandbox };
}

test('host shim index.js exports apply() and name', async () => {
  const host = await import('./index.js');
  assert.equal(host.name, 'dsh-office-annotate');
  assert.equal(typeof host.apply, 'function');
  assert.equal(host.apply(), undefined);
});

test('manifest, cordis patch, icon, and all 8 locale files are valid', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  assert.equal(pkg.name, '@ddnoodles/dsh-office-annotate');
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml');
  assert.equal(pkg.dsh?.client?.platform, 'web');
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-sidebar-documentpreview'));
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-conversation'));

  const patch = fs.readFileSync(path.join(__dirname, 'cordis.patch.yml'), 'utf8');
  assert.match(patch, /id:\s*dsh-office-annotate/);
  assert.match(patch, /name:\s*['"]?@ddnoodles\/dsh-office-annotate['"]?/);

  const icon = fs.readFileSync(path.join(__dirname, 'icon.svg'), 'utf8');
  assert.match(icon, /<svg\b/);

  assert.ok(!(pkg.description || '').toLowerCase().includes('codex'), 'package.json description must not mention codex');

  const langs = ['zh', 'en', 'ja', 'de', 'es', 'fr', 'pt', 'ru'];
  for (const lang of langs) {
    const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'locale', `${lang}.json`), 'utf8'));
    assert.ok(data.meta?.title?.length > 0, `${lang}.json missing meta.title`);
    assert.ok(data.meta?.description?.length > 0, `${lang}.json missing meta.description`);
    assert.ok(!data.meta.description.toLowerCase().includes('codex'), `${lang}.json description must not mention codex`);
    assert.ok(data.meta?.detail?.startsWith('docs/DETAIL'), `${lang}.json missing meta.detail`);
    const detailText = fs.readFileSync(path.join(__dirname, data.meta.detail), 'utf8');
    assert.ok(!detailText.toLowerCase().includes('codex'), `${data.meta.detail} must not mention codex`);
  }

  const { mod } = loadClientPlugin();
  const baseKeys = Object.keys(mod._internal.LOCALES.en).sort();
  for (const lang of langs) {
    const keys = Object.keys(mod._internal.LOCALES[lang]).sort();
    assert.deepEqual(keys, baseKeys, `UI locale "${lang}" key mismatch`);
  }
});

test('isAnnotatableDocument accepts PDF/Word/PPT/Excel and rejects plain code unless enabled', () => {
  const { mod } = loadClientPlugin();
  const { isAnnotatableDocument } = mod._internal;

  assert.equal(isAnnotatableDocument('@deepseek-ai/dsh-client-ui-sidebar-documentpreview/pdf', '/a/b.pdf'), true);
  assert.equal(isAnnotatableDocument('@deepseek-ai/dsh-client-ui-sidebar-documentpreview/office', '/a/report.docx'), true);
  assert.equal(isAnnotatableDocument('@deepseek-ai/dsh-client-ui-sidebar-documentpreview/excel', '/a/sheet.xlsx'), true);
  assert.equal(isAnnotatableDocument('@deepseek-ai/dsh-client-ui-sidebar-documentpreview/code', '/a/app.ts'), false);
  assert.equal(isAnnotatableDocument('@deepseek-ai/dsh-client-ui-sidebar-documentpreview/markdown', '/a/README.md'), false);
  assert.equal(isAnnotatableDocument('@deepseek-ai/dsh-client-ui-sidebar-documentpreview/code', '/a/app.ts', true), true);

  // Fallback by file extension when previewId is empty
  assert.equal(isAnnotatableDocument('', 'C:\\docs\\deck.pptx'), true);
  assert.equal(isAnnotatableDocument('', 'C:\\docs\\legacy.doc'), true);
  assert.equal(isAnnotatableDocument('', 'C:\\docs\\data.csv'), true);
  assert.equal(isAnnotatableDocument('', 'C:\\src\\index.js'), false);
});

const plain = (v) => JSON.parse(JSON.stringify(v));

test('normalizeSelectionRect handles reverse drag, clamping, and tiny click filtering', () => {
  const { mod } = loadClientPlugin();
  const { normalizeSelectionRect } = mod._internal;

  // Tiny accidental click rejected
  assert.equal(normalizeSelectionRect(100, 100, 105, 104, 800, 1000), null);

  // Reverse drag (bottom-right to top-left) normalized cleanly
  const r = normalizeSelectionRect(600, 400, 200, 100, 800, 1000);
  assert.deepEqual(plain(r), { x: 0.25, y: 0.1, w: 0.5, h: 0.3 });

  // Out-of-bounds drag clamped into [0, 1]
  const clamped = normalizeSelectionRect(-40, 900, 1000, 1200, 800, 1000);
  assert.deepEqual(plain(clamped), { x: 0, y: 0.9, w: 1, h: 0.1 });
});

test('rectIntersectionRatio & assembleExtractedLines group CJK/Latin lines in reading order', () => {
  const { mod } = loadClientPlugin();
  const { rectIntersectionRatio, assembleExtractedLines } = mod._internal;

  const full = rectIntersectionRatio(
    { left: 20, top: 20, right: 60, bottom: 40 },
    { left: 10, top: 10, right: 100, bottom: 100 },
  );
  assert.equal(full, 1);

  const half = rectIntersectionRatio(
    { left: 0, top: 0, right: 20, bottom: 10 },
    { left: 10, top: 0, right: 50, bottom: 10 },
  );
  assert.equal(half, 0.5);

  const text = assembleExtractedLines([
    { text: '结果分析', left: 120, top: 40, right: 190, bottom: 56, height: 16 },
    { text: '实验', left: 80, top: 41, right: 118, bottom: 57, height: 16 },
    { text: 'R² = 0.999', left: 80, top: 72, right: 150, bottom: 88, height: 16 },
    { text: 'linear fit', left: 160, top: 71, right: 220, bottom: 87, height: 16 },
  ]);
  assert.equal(text, '实验结果分析\nR² = 0.999 linear fit');
});

test('relativizeDocumentPath handles Windows and POSIX paths', () => {
  const { mod } = loadClientPlugin();
  const { relativizeDocumentPath } = mod._internal;

  assert.equal(
    relativizeDocumentPath('C:\\Users\\demo\\proj\\docs\\report.docx', 'c:\\users\\demo\\proj'),
    'docs/report.docx',
  );
  assert.equal(
    relativizeDocumentPath('/home/user/repo/slides/demo.pptx', '/home/user/repo/'),
    'slides/demo.pptx',
  );
  assert.equal(
    relativizeDocumentPath('/tmp/outside.pdf', '/home/user/repo'),
    '/tmp/outside.pdf',
  );
});

test('formatAnnotationsPrompt produces Codex-style concise plain text (with quote only when no screenshot)', () => {
  const { mod } = loadClientPlugin();
  const { formatAnnotationsPrompt } = mod._internal;

  // With screenshot attached: concise file · page + comment only (no raw markdown)
  const withShot = formatAnnotationsPrompt({
    absolutePath: 'C:\\work\\lab\\report.docx',
    sessionCwd: 'C:\\work\\lab',
    annotations: [
      {
        id: 'a1',
        page: 4,
        rect: { x: 0.15, y: 0.36, w: 0.73, h: 0.2 },
        extractedText: '拟合结果为 R² = 0.999873',
        comment: '补充不确定度推导步骤',
      },
    ],
    screenshotIndexById: new Map([['a1', 1]]),
    lang: 'zh',
  });
  assert.equal(withShot, 'report.docx · 第 4 页\n补充不确定度推导步骤');

  // Text-only fallback (no screenshot): includes clean `> ...` quote line
  const textOnly = formatAnnotationsPrompt({
    absolutePath: 'C:\\work\\lab\\report.docx',
    sessionCwd: 'C:\\work\\lab',
    annotations: [
      {
        id: 'a1',
        page: 4,
        rect: { x: 0.15, y: 0.36, w: 0.73, h: 0.2 },
        extractedText: '拟合结果为 R² = 0.999873',
        comment: '补充不确定度推导步骤',
      },
    ],
    screenshotIndexById: new Map(),
    lang: 'zh',
  });
  assert.equal(textOnly, 'report.docx · 第 4 页\n> 拟合结果为 R² = 0.999873\n补充不确定度推导步骤');

  // Multi-region Excel with screenshots attached
  const multi = formatAnnotationsPrompt({
    absolutePath: '/repo/budget.xlsx',
    sessionCwd: '/repo',
    annotations: [
      {
        id: 's1',
        page: null,
        sheetName: 'Q4 Summary',
        cellRef: 'C4:F12',
        rect: { x: 0.1, y: 0.2, w: 0.5, h: 0.3 },
        extractedText: '=SUM(C4:C11)',
        comment: 'Fix tax multiplier to 13%',
      },
      {
        id: 's2',
        page: null,
        sheetName: 'Q4 Summary',
        cellRef: null,
        rect: { x: 0.6, y: 0.5, w: 0.3, h: 0.25 },
        extractedText: '',
        comment: 'Highlight negative margin rows in red',
      },
    ],
    screenshotIndexById: new Map([['s1', 1], ['s2', 2]]),
    lang: 'en',
  });
  assert.equal(
    multi,
    'budget.xlsx · Q4 Summary (C4:F12)\nFix tax multiplier to 13%\n\nbudget.xlsx · Q4 Summary\nHighlight negative margin rows in red',
  );
});

test('computePopoverPlacement flips below near top and aligns horizontally', () => {
  const { mod } = loadClientPlugin();
  const { computePopoverPlacement } = mod._internal;

  assert.deepEqual(plain(computePopoverPlacement({ x: 0.05, y: 0.04, w: 0.2, h: 0.1 })), {
    vertical: 'below',
    horizontal: 'left',
  });
  assert.deepEqual(plain(computePopoverPlacement({ x: 0.65, y: 0.4, w: 0.3, h: 0.2 })), {
    vertical: 'above',
    horizontal: 'right',
  });
  assert.deepEqual(plain(computePopoverPlacement({ x: 0.3, y: 0.5, w: 0.4, h: 0.2 })), {
    vertical: 'above',
    horizontal: 'center',
  });
});

test('buildScreenshotFilename sanitizes names for PDF pages and Excel sheets', () => {
  const { mod } = loadClientPlugin();
  const { buildScreenshotFilename } = mod._internal;

  assert.equal(
    buildScreenshotFilename('C:\\work\\磁阻效应 实验报告.docx', { page: 4 }, 1),
    'document-p4-mark1.png',
  );
  assert.equal(
    buildScreenshotFilename('/ws/Q4_Budget.xlsx', { page: null, sheetName: 'Summary 2026' }, 2),
    'Q4_Budget-Summary2026-mark2.png',
  );
});

test('deliverAnnotations stages text and PNG attachments into composer without losing existing draft', async () => {
  const { mod } = loadClientPlugin();
  const { deliverAnnotations } = mod._internal;

  let draftText = 'Existing note:';
  const attachedIds = [];
  let focused = false;
  const fakeFile = new File([new Uint8Array([137, 80, 78, 71])], 'report-p4-mark1.png', { type: 'image/png' });

  const ctx = {
    sessions: {
      binding: (id) => ({
        sessionId: id,
        ctx: { id: 'actx-1' },
        session: { getSnapshot: () => ({ removed: false, subagent: null, cwd: '/ws' }) },
      }),
      list: { getSnapshot: () => ({ byId: { 'sess-1': { cwd: '/ws' } } }) },
    },
    conversation: {
      createDrafts: (_sid, files) => files.map((f, i) => ({ id: `draft-${i + 1}`, file: f })),
      input: {
        for: () => ({
          state: { getSnapshot: () => ({ draft: draftText }) },
          addAttachments: (ids) => { attachedIds.push(...ids); return true; },
          setDraft: (next) => { draftText = next; },
          focus: () => { focused = true; },
        }),
      },
    },
  };

  const res = await deliverAnnotations({
    ctx,
    sessionId: 'sess-1',
    absolutePath: '/ws/docs/report.pdf',
    annotations: [
      {
        id: 'a1',
        page: 2,
        rect: { x: 0.1, y: 0.2, w: 0.4, h: 0.2 },
        extractedText: 'Figure 2',
        comment: 'Increase axis font size',
        crop: { file: fakeFile },
      },
    ],
    mode: 'compose',
    settings: { attachScreenshots: true, includeExtractedText: true },
    lang: 'en',
  });

  assert.equal(res.ok, true);
  assert.equal(res.mode, 'compose');
  assert.equal(res.shots, 1);
  assert.deepEqual(attachedIds, ['draft-1']);
  assert.equal(focused, true);
  assert.ok(draftText.startsWith('Existing note:\n\n'));
  assert.match(draftText, /Increase axis font size/);
});

test('deliverAnnotations direct send waits for uploads and falls back to text if images rejected', async () => {
  const { mod } = loadClientPlugin();
  const { deliverAnnotations } = mod._internal;

  const fakeFile = new File([new Uint8Array([137, 80, 78, 71])], 'shot.png', { type: 'image/png' });
  const uploadListeners = new Set();
  let uploadMap = { 'd-1': { status: 'uploading' } };
  const sentCalls = [];
  const released = [];

  const ctx = {
    sessions: {
      binding: (id) => ({
        sessionId: id,
        ctx: { id: 'actx-1' },
        session: { getSnapshot: () => ({ removed: false, subagent: null, cwd: '/ws' }) },
      }),
      list: { getSnapshot: () => ({ byId: { 'sess-1': { cwd: '/ws' } } }) },
    },
    conversation: {
      fileUploads: {
        getSnapshot: () => uploadMap,
        subscribe: (fn) => { uploadListeners.add(fn); return () => uploadListeners.delete(fn); },
      },
      createDrafts: () => {
        setTimeout(() => {
          uploadMap = { 'd-1': { status: 'ready', receiptId: 'rcpt-1' } };
          for (const fn of uploadListeners) fn();
        }, 10);
        return [{ id: 'd-1', file: fakeFile }];
      },
      releaseDraftAttachment: (id) => { released.push(id); },
      sendSession: async (_session, text, ids) => {
        sentCalls.push({ text, ids });
        if (ids.length > 0) return { kind: 'error', text: 'images not supported' };
        return { kind: 'success' };
      },
    },
  };

  const res = await deliverAnnotations({
    ctx,
    sessionId: 'sess-1',
    absolutePath: '/ws/paper.pdf',
    annotations: [
      {
        id: 'a1',
        page: 1,
        rect: { x: 0.2, y: 0.2, w: 0.3, h: 0.2 },
        extractedText: 'Abstract',
        comment: 'Tighten wording',
        crop: { file: fakeFile },
      },
    ],
    mode: 'send',
    settings: { attachScreenshots: true, includeExtractedText: true },
    lang: 'en',
  });

  assert.equal(res.ok, true);
  assert.equal(res.textFallback, true);
  assert.equal(sentCalls.length, 2);
  assert.deepEqual(plain(sentCalls[0].ids), ['d-1']);
  assert.deepEqual(plain(sentCalls[1].ids), []);
  assert.deepEqual(plain(released), ['d-1']);
});

test('deliverAnnotations rejects removed sessions and non-continuable subagents', async () => {
  const { mod } = loadClientPlugin();
  const { deliverAnnotations } = mod._internal;

  const removedCtx = {
    sessions: {
      binding: () => ({ session: { getSnapshot: () => ({ removed: true, subagent: null }) } }),
    },
    conversation: {},
  };
  const r1 = await deliverAnnotations({
    ctx: removedCtx,
    sessionId: 's1',
    absolutePath: '/a.pdf',
    annotations: [{ id: '1', page: 1, rect: { x: 0, y: 0, w: 0.2, h: 0.2 }, comment: 'Fix' }],
    mode: 'send',
    settings: { attachScreenshots: false, includeExtractedText: true },
    lang: 'en',
  });
  assert.equal(r1.ok, false);
  assert.equal(r1.reason, 'sessionUnavailable');

  const subagentCtx = {
    sessions: {
      binding: () => ({
        session: { getSnapshot: () => ({ removed: false, subagent: { address: { mode: 'one-shot' } } }) },
      }),
    },
    conversation: {},
  };
  const r2 = await deliverAnnotations({
    ctx: subagentCtx,
    sessionId: 's2',
    absolutePath: '/a.pdf',
    annotations: [{ id: '1', page: 1, rect: { x: 0, y: 0, w: 0.2, h: 0.2 }, comment: 'Fix' }],
    mode: 'compose',
    settings: { attachScreenshots: false, includeExtractedText: true },
    lang: 'en',
  });
  assert.equal(r2.ok, false);
  assert.equal(r2.reason, 'sessionUnavailable');
});

test('apply(ctx) registers slot, locales, shortcut, styles, bridge and cleans up on dispose', () => {
  const { mod, sandbox } = loadClientPlugin();
  const disposers = [];
  const registeredSlots = [];
  const registeredLocales = [];
  const registeredShortcuts = [];
  const styleNodes = [];

  sandbox.document = {
    documentElement: { lang: 'zh' },
    head: {
      appendChild(node) { styleNodes.push(node); node.parentNode = this; },
      removeChild(node) {
        const i = styleNodes.indexOf(node);
        if (i >= 0) styleNodes.splice(i, 1);
      },
    },
    getElementById(id) { return styleNodes.find((n) => n.id === id) || null; },
    createElement(tag) { return { tagName: tag.toUpperCase(), id: '', textContent: '' }; },
  };

  const ctx = {
    effect(fn) {
      const dispose = fn();
      if (typeof dispose === 'function') disposers.push(dispose);
      return dispose;
    },
    on() {
      const dispose = () => {};
      disposers.push(dispose);
      return dispose;
    },
    locale: {
      getSnapshot: () => ({ active: 'zh' }),
      register(ns, dicts) {
        registeredLocales.push({ ns, dicts });
        return () => { registeredLocales.length = 0; };
      },
    },
    slots: {
      inject(target, factory) {
        const dispose = factory();
        if (typeof dispose === 'function') disposers.push(dispose);
      },
      register(spec, component) {
        registeredSlots.push({ spec, component });
        return () => { registeredSlots.length = 0; };
      },
    },
    shortcuts: {
      register(spec) {
        registeredShortcuts.push(spec);
        return () => { registeredShortcuts.length = 0; };
      },
    },
    sessions: {},
    conversation: {},
  };

  mod.apply(ctx);

  assert.equal(registeredSlots.length, 1);
  assert.equal(registeredSlots[0].spec.name, 'sidebar.right.tab.document.actions');
  assert.equal(registeredLocales.length, 1);
  assert.equal(registeredLocales[0].ns, 'dsh-office-annotate');
  assert.equal(registeredShortcuts.length, 1);
  assert.equal(registeredShortcuts[0].defaults['desktop:windows'].code, 'KeyX');
  assert.equal(registeredShortcuts[0].defaults['desktop:linux'], undefined);
  assert.equal(registeredShortcuts[0].defaults['web:linux'], undefined);
  assert.equal(styleNodes.length, 1);
  assert.ok(sandbox.globalThis.__DSH_OFFICE_ANNOTATE__);
  assert.equal(sandbox.globalThis.__DSH_OFFICE_ANNOTATE__.getState().lang, 'zh');

  // Dispose everything cleanly
  for (const d of disposers.reverse()) d();
  assert.equal(registeredSlots.length, 0);
  assert.equal(registeredLocales.length, 0);
  assert.equal(registeredShortcuts.length, 0);
  assert.equal(styleNodes.length, 0);
  assert.equal(sandbox.globalThis.__DSH_OFFICE_ANNOTATE__, undefined);
});

test('apply(ctx) survives shortcut registration failure and satisfies DSH 6-profile shortcut rules', () => {
  const { mod, sandbox } = loadClientPlugin();
  const registeredSlots = [];
  const listeners = [];
  sandbox.window.addEventListener = (type, fn) => { listeners.push({ type, fn }); };
  sandbox.window.removeEventListener = () => {};

  const ctx = {
    effect(fn) { return fn(); },
    on() { return () => {}; },
    locale: { getSnapshot: () => ({ active: 'en' }), register: () => () => {} },
    slots: {
      inject(_target, factory) { return factory(); },
      register(spec, component) { registeredSlots.push({ spec, component }); return () => {}; },
    },
    shortcuts: {
      register() { throw new Error('Conflicting shortcut defaults'); },
    },
    sessions: {},
    conversation: {},
  };

  assert.doesNotThrow(() => mod.apply(ctx));
  assert.equal(registeredSlots.length, 1);
  assert.ok(sandbox.globalThis.__DSH_OFFICE_ANNOTATE__);
  assert.ok(listeners.some((l) => l.type === 'keydown'));
});

test('matchOfficeAnnotationsUserText parses standalone and inline annotation blocks cleanly', () => {
  const { mod } = loadClientPlugin();
  const { matchOfficeAnnotationsUserText } = mod._internal;

  const standaloneText = '测试文档_test.pdf · 第 2 页\n111\n\n测试文档_test.pdf · 第 1 页\n222';
  const m1 = plain(matchOfficeAnnotationsUserText(standaloneText, 0));
  assert.equal(m1.id, 'office-annotate');
  assert.equal(m1.start, 0);
  assert.equal(m1.end, standaloneText.length);
  assert.equal(m1.data.standalone, true);
  assert.equal(m1.data.items.length, 2);
  assert.equal(m1.data.items[0].baseName, '测试文档_test.pdf');
  assert.equal(m1.data.items[0].ext, 'pdf');
  assert.equal(m1.data.items[0].location, '第 2 页');
  assert.equal(m1.data.items[0].comment, '111');
  assert.equal(m1.data.items[1].comment, '222');

  const mixedText = '请帮我修改以下位置：\n\ndocs/report.docx · Page 4\n> R² = 0.999873\n补全误差分析';
  const m2 = plain(matchOfficeAnnotationsUserText(mixedText, 0));
  assert.equal(m2.data.standalone, false);
  assert.equal(m2.data.items.length, 1);
  assert.equal(m2.data.items[0].baseName, 'report.docx');
  assert.equal(m2.data.items[0].quote, 'R² = 0.999873');
  assert.equal(m2.data.items[0].comment, '补全误差分析');

  assert.equal(matchOfficeAnnotationsUserText('普通的对话消息，不是文档批注', 0), undefined);
});

test('apply(ctx) registers uiConversation user-text rule and node renderer when available', () => {
  const { mod } = loadClientPlugin();
  const registeredRules = [];
  const registeredSlots = [];
  const disposers = [];

  const scope = {
    effect(fn) {
      const d = fn();
      if (typeof d === 'function') disposers.push(d);
    },
    uiConversation: {
      userText: {
        register(rule) {
          registeredRules.push(rule);
          return () => { registeredRules.length = 0; };
        },
      },
    },
    slots: {
      inject(_target, factory) {
        const d = factory();
        if (typeof d === 'function') disposers.push(d);
      },
      register(spec, comp) {
        registeredSlots.push({ spec, comp });
        return () => {
          const i = registeredSlots.findIndex((x) => x.spec === spec);
          if (i >= 0) registeredSlots.splice(i, 1);
        };
      },
    },
  };

  const ctx = {
    effect(fn) {
      const d = fn();
      if (typeof d === 'function') disposers.push(d);
    },
    on() { return () => {}; },
    inject(deps, cb) {
      if (deps.includes('uiConversation')) cb(scope);
    },
    locale: { getSnapshot: () => ({ active: 'zh' }), register: () => () => {} },
    slots: scope.slots,
    sessions: {},
    conversation: {},
  };

  mod.apply(ctx);
  assert.equal(registeredRules.length, 1);
  assert.equal(registeredRules[0].id, 'office-annotate');
  assert.ok(registeredSlots.some((s) => s.spec.name === 'conversation.user.text.node' && s.spec.key === 'office-annotate'));

  for (const d of disposers.reverse()) d();
  assert.equal(registeredRules.length, 0);
  assert.equal(registeredSlots.length, 0);
});
