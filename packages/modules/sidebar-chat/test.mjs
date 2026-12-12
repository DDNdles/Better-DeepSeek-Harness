import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const clientCode = fs.readFileSync(new URL('./client.js', import.meta.url), 'utf8');
let loadedModule = null;

const fakeReact = {
  Fragment: Symbol('Fragment'),
  createElement(type, props, ...children) {
    return { type, props: props ?? {}, children };
  },
};

const sandbox = {
  URL,
  URLSearchParams,
  Promise,
  Set,
  Symbol,
  Error,
  encodeURIComponent,
  decodeURIComponent,
  JSON,
  window: {
    __ModuleLoader__: {
      load(def) {
        loadedModule = def;
      },
    },
  },
  globalThis: {},
};
sandbox.globalThis = sandbox;

vm.runInNewContext(clientCode, sandbox);
assert.ok(loadedModule, 'client.js should register via window.__ModuleLoader__.load');
assert.equal(loadedModule.id, '@ddnoodles/dsh-sidebar-chat');

const mod = loadedModule.factory((id) => {
  if (id === 'react') return fakeReact;
  throw new Error(`unexpected require(${id})`);
});

// 1. Address build/parse roundtrip (subagent + root session)
const subAddr = mod.buildSidebarChatAddress({
  sessionId: 'dwfa-1234',
  parentSessionId: 'sess-root',
  title: '搜索员·校史沿革',
});
assert.equal(
  subAddr,
  'dsh-resource://sidebarchat/session/dwfa-1234?parent=sess-root&mode=unknown&title=%E6%90%9C%E7%B4%A2%E5%91%98%C2%B7%E6%A0%A1%E5%8F%B2%E6%B2%BF%E9%9D%A9',
);
assert.deepEqual({ ...mod.parseSidebarChatAddress(subAddr) }, {
  sessionId: 'dwfa-1234',
  parentSessionId: 'sess-root',
  mode: 'unknown',
  title: '搜索员·校史沿革',
});

const rootAddr = mod.buildSidebarChatAddress({ sessionId: 'sess-main', title: 'Main' });
assert.deepEqual({ ...mod.parseSidebarChatAddress(rootAddr) }, {
  sessionId: 'sess-main',
  title: 'Main',
});
const interactiveAddr = mod.buildSidebarChatAddress({
  sessionId: 'sess-side-q',
  title: 'Side Question',
  interactive: true,
});
assert.equal(
  interactiveAddr,
  'dsh-resource://sidebarchat/session/sess-side-q?title=Side+Question&interactive=1',
);
assert.deepEqual({ ...mod.parseSidebarChatAddress(interactiveAddr) }, {
  sessionId: 'sess-side-q',
  title: 'Side Question',
  interactive: true,
});
assert.equal(mod.parseSidebarChatAddress('dsh-resource://subagentchat/session/x?parent=p&mode=one-shot'), undefined);

// 2. Plugin registration & resource provider lifecycle
const cleanups = [];
let provider = null;
let tabDef = null;
const slotRegistrations = [];
const opened = [];
let released = 0;

const registeredLocales = {};
const providedServices = new Map();
const ctx = {
  reflect: {
    provide(name, value) {
      providedServices.set(name, value);
      return () => { providedServices.delete(name); };
    },
  },
  effect(fn) {
    const cleanup = fn();
    if (typeof cleanup === 'function') cleanups.push(cleanup);
  },
  locale: {
    register(_ns, dict) {
      Object.assign(registeredLocales, dict);
      return () => {};
    },
    bind() { return (key) => key; },
  },
  resources: {
    register(p) {
      provider = p;
      return () => { provider = null; };
    },
  },
  sidebarRightTabs: {
    register(def) {
      tabDef = def;
      return () => { tabDef = null; };
    },
  },
  sidebarRight: {
    openResource(address, options) {
      opened.push({ address, options });
    },
  },
  slots: {
    inject(_name, fn) { return fn(); },
    register(meta, component) {
      slotRegistrations.push({ meta, component });
      return () => {};
    },
  },
  sessions: {
    list: { getSnapshot: () => ({ byId: {} }) },
    retain(target, options) {
      return {
        target,
        source: options.source,
        release() { released += 1; },
      };
    },
  },
};

mod.apply(ctx);
assert.ok(provider, 'resource provider registered');
assert.equal(provider.protocol, 'sidebarchat');
assert.ok(tabDef, 'sidebarRightTabs registered');
assert.equal(tabDef.kind, 'dshSidebarChat');
assert.equal(tabDef.canOpen(subAddr), true);
assert.equal(tabDef.title(subAddr), '搜索员·校史沿革');
assert.equal(slotRegistrations.length, 2);

// 3. Cordis service + global bridge openSession (+ legacy alias)
assert.ok(providedServices.has('dshSidebarChat'), 'Cordis dshSidebarChat service registered');
assert.equal(providedServices.get('dshSidebarChat'), sandbox.__DSH_SIDEBAR_CHAT__, 'Cordis service matches bridge');
assert.ok(sandbox.__DSH_SIDEBAR_CHAT__, 'primary global bridge registered');
assert.equal(sandbox.__DSH_READONLY_CHAT__, sandbox.__DSH_SIDEBAR_CHAT__, 'legacy global bridge alias matches');
sandbox.__DSH_SIDEBAR_CHAT__.openSession({
  sessionId: 'dwfa-99',
  parentSessionId: 'sess-1',
  title: '审计员',
});
assert.equal(opened.length, 1);
assert.equal(opened[0].options.kind, 'dshSidebarChat');
assert.equal(opened[0].options.preferNewPane, false);

// 3b. Interactive mode keeps native composer enabled and disables hero shell on blank sessions
const tabComponent = slotRegistrations[0].component;
const panelComponent = slotRegistrations[1].component;
const interactiveTree = tabComponent({
  useTabInfo: () => ({ tab: { contentId: interactiveAddr } }),
  useResource: () => ({ value: { parsed: { sessionId: 'sess-side-q', interactive: true }, reference: { id: 'ref' } } }),
  SessionProvider: 'SessionProvider',
  renderSlot: (name, props) => ({ slot: name, props }),
  t: (k) => k,
});
assert.equal(interactiveTree.props.className, 'dsc-root dsc-interactive');
assert.equal(interactiveTree.props['data-sidebar-chat'], 'interactive');
const renderedFactoryCalls = [];
panelComponent({
  sessionId: 'sess-side-q',
  interactive: true,
  useSession: (sel) => sel({ blank: true, openState: 'open', running: false }),
  useConversation: (sel) => sel({ activeTargets: new Set() }),
  useSessions: (sel) => sel({ byId: { 'sess-side-q': { blank: true } } }),
  renderFactorySlot: (name, props) => {
    renderedFactoryCalls.push({ name, props });
    return null;
  },
});
assert.equal(renderedFactoryCalls.length, 1);
assert.equal(renderedFactoryCalls[0].props.hero, false);
assert.equal(renderedFactoryCalls[0].props.phase, 'active');

// 4. Resource stream retains & releases on abort
const ac = new AbortController();
const iter = provider.open(subAddr, { signal: ac.signal });
const first = await iter.next();
assert.equal(first.done, false);
assert.equal(first.value.ok, true);
assert.deepEqual({ ...first.value.value.reference.target }, {
  parentSessionId: 'sess-root',
  childSessionId: 'dwfa-1234',
  mode: 'unknown',
});
ac.abort();
const end = await iter.next();
assert.equal(end.done, true);
assert.equal(released, 1);

for (const fn of cleanups) fn();
assert.equal(providedServices.has('dshSidebarChat'), false);
assert.equal(sandbox.__DSH_SIDEBAR_CHAT__, undefined);
assert.equal(sandbox.__DSH_READONLY_CHAT__, undefined);

// 4b. Host entry exposes dshSidebarChatHost service marker
{
  const hostMod = await import(new URL('./index.js', import.meta.url));
  const hostServices = new Map();
  const hostCleanups = [];
  hostMod.apply({
    reflect: {
      provide(name, value) {
        hostServices.set(name, value);
        return () => { hostServices.delete(name); };
      },
    },
    effect(fn) {
      const cleanup = fn();
      if (typeof cleanup === 'function') hostCleanups.push(cleanup);
    },
  });
  assert.ok(hostServices.has('dshSidebarChatHost'), 'host provides dshSidebarChatHost');
  assert.equal(hostServices.get('dshSidebarChatHost').version, '0.1.3');
  for (const fn of hostCleanups) fn();
  assert.equal(hostServices.has('dshSidebarChatHost'), false);
}

// 5. Subagent click interception via uiWorkspace.openSession (including Cordis traceable proxy)
{
  const CORDIS_ORIGINAL = Symbol.for('cordis.original');
  const mainOpened = [];
  const sidebarOpened = [];
  let sidebarAvailable = true;

  class FakeUiWorkspace {
    openSession(target) {
      this.recordMain(target);
    }
    recordMain(target) {
      mainOpened.push(target);
    }
  }

  const rawWorkspace = new FakeUiWorkspace();
  const proxiedWorkspace = new Proxy(rawWorkspace, {
    get(target, prop, receiver) {
      if (prop === CORDIS_ORIGINAL) return target;
      const val = Reflect.get(target, prop, receiver);
      return typeof val === 'function' ? val.bind(receiver) : val;
    },
  });

  const redirectCleanups = [];
  const sessionsMock = {
    subagentAddress(id) {
      if (id === 'agent-resolved') {
        return {
          parentSessionId: 'sess-root',
          childSessionId: 'agent-resolved',
          mode: 'one-shot',
        };
      }
      return undefined;
    },
    list: {
      getSnapshot: () => ({
        byId: {
          'sess-root': { id: 'sess-root', title: '中科大搜索审计工作流' },
          'sess-fork': { id: 'sess-fork', title: '分支对话' },
          'agent-1': { id: 'agent-1', origin: 'subagent', parentId: 'sess-root' },
          'agent-2': {
            id: 'agent-2',
            origin: 'subagent',
            parentId: 'sess-root',
            projectionValues: { subagent: { label: '搜索员·人才培养' } },
          },
          'agent-resolved': { id: 'agent-resolved', title: '复核员·已解析' },
        },
        projectionsBySession: {
          'sess-root': {
            values: {
              subagentCatalog: [
                { id: 'agent-1', label: '搜索员·院系学科', mode: 'continuable' },
                { id: 'agent-3', label: '搜索员·校史沿革', mode: 'one-shot' },
                { id: 'ext-1', label: '外部任务', mode: 'external' },
              ],
            },
          },
        },
      }),
    },
    retain(target, options) {
      return { target, source: options.source, release() {} };
    },
  };

  const ctx2 = {
    effect(fn) {
      const cleanup = fn();
      if (typeof cleanup === 'function') redirectCleanups.push(cleanup);
    },
    inject(deps, cb) {
      assert.deepEqual([...deps], ['uiWorkspace']);
      cb({
        uiWorkspace: proxiedWorkspace,
        effect: (fn) => {
          const cleanup = fn();
          if (typeof cleanup === 'function') redirectCleanups.push(cleanup);
        },
      });
    },
    locale: {
      register() { return () => {}; },
      bind() { return (key) => key; },
    },
    resources: { register() { return () => {}; } },
    sidebarRightTabs: { register() { return () => {}; } },
    sidebarRight: {
      openResource(address, options) {
        if (!sidebarAvailable) throw new Error('sidebarRight: no session mounted');
        sidebarOpened.push({ address, options });
      },
    },
    slots: {
      inject(_name, fn) { return fn(); },
      register() { return () => {}; },
    },
    sessions: sessionsMock,
  };

  mod.apply(ctx2);

  // 5a. Clicking a subagent row from DSH's subagent dropdown (object address) -> opens in right sidebar, not main
  proxiedWorkspace.openSession({
    parentSessionId: 'sess-root',
    childSessionId: 'agent-1',
    mode: 'continuable',
  });
  assert.equal(mainOpened.length, 0, 'subagent click must not replace main conversation');
  assert.equal(sidebarOpened.length, 1);
  assert.equal(sidebarOpened[0].options.kind, 'dshSidebarChat');
  assert.equal(sidebarOpened[0].options.preferNewPane, false);
  assert.deepEqual({ ...mod.parseSidebarChatAddress(sidebarOpened[0].address) }, {
    sessionId: 'agent-1',
    parentSessionId: 'sess-root',
    mode: 'continuable',
    title: '搜索员·院系学科',
  });

  // 5b. Subagent opened by string id (via subagentAddress, byId.origin, or subagentCatalog) -> opens in right sidebar
  proxiedWorkspace.openSession('agent-resolved');
  proxiedWorkspace.openSession('agent-2');
  proxiedWorkspace.openSession('agent-3');
  assert.equal(mainOpened.length, 0, 'string-addressed subagents must not replace main conversation');
  assert.equal(sidebarOpened.length, 4);
  assert.deepEqual({ ...mod.parseSidebarChatAddress(sidebarOpened[1].address) }, {
    sessionId: 'agent-resolved',
    parentSessionId: 'sess-root',
    mode: 'one-shot',
    title: '复核员·已解析',
  });
  assert.deepEqual({ ...mod.parseSidebarChatAddress(sidebarOpened[2].address) }, {
    sessionId: 'agent-2',
    parentSessionId: 'sess-root',
    mode: 'unknown',
    title: '搜索员·人才培养',
  });
  assert.deepEqual({ ...mod.parseSidebarChatAddress(sidebarOpened[3].address) }, {
    sessionId: 'agent-3',
    parentSessionId: 'sess-root',
    mode: 'one-shot',
    title: '搜索员·校史沿革',
  });

  // 5c. Normal root sessions & forked sessions still navigate main conversation normally
  proxiedWorkspace.openSession('sess-root');
  proxiedWorkspace.openSession('sess-fork');
  assert.deepEqual(mainOpened, ['sess-root', 'sess-fork']);
  assert.equal(sidebarOpened.length, 4);

  // 5d. External subagent entry is not intercepted
  assert.equal(mod.resolveSubagentTarget('ext-1', sessionsMock), undefined);

  // 5e. Fallback to native openSession when no sidebar host session is mounted
  sidebarAvailable = false;
  proxiedWorkspace.openSession({
    parentSessionId: 'sess-root',
    childSessionId: 'agent-1',
    mode: 'continuable',
  });
  assert.equal(mainOpened.length, 3);
  assert.deepEqual(mainOpened[2], {
    parentSessionId: 'sess-root',
    childSessionId: 'agent-1',
    mode: 'continuable',
  });
  sidebarAvailable = true;

  // 5f. Cleanup restores original prototype method cleanly
  for (const fn of redirectCleanups) fn();
  assert.equal(Object.prototype.hasOwnProperty.call(rawWorkspace, 'openSession'), false);
  proxiedWorkspace.openSession({
    parentSessionId: 'sess-root',
    childSessionId: 'agent-1',
    mode: 'continuable',
  });
  assert.equal(mainOpened.length, 4);
}

// 6. Official plugin manifest, icon, locale, and detail assets
const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
assert.equal(pkg.name, '@ddnoodles/dsh-sidebar-chat');
assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-workspace'), 'injects ui-workspace');
assert.equal(pkg.icon, './icon.svg');
assert.equal(pkg.exports['./icon'], './icon.svg');
assert.equal(pkg.exports['./locale/*.json'], './locale/*.json');
assert.ok(fs.existsSync(new URL('./icon.svg', import.meta.url)), 'icon.svg exists');
const iconSvg = fs.readFileSync(new URL('./icon.svg', import.meta.url), 'utf8');
assert.ok(iconSvg.includes('viewBox="0 0 64 64"'), 'icon.svg follows crisp 64x64 minimalist style');

const ALL_LOCALES = ['zh', 'en', 'ja', 'de', 'es', 'fr', 'pt', 'ru'];
assert.deepEqual(Object.keys(registeredLocales).sort(), [...ALL_LOCALES].sort(), 'all 8 runtime locales registered');
for (const loc of ALL_LOCALES) {
  assert.ok(registeredLocales[loc]['tab.fallback'], `${loc} runtime tab.fallback`);
  assert.ok(registeredLocales[loc]['state.loading'], `${loc} runtime state.loading`);
  assert.ok(registeredLocales[loc]['state.error'], `${loc} runtime state.error`);
  const dict = JSON.parse(fs.readFileSync(new URL(`./locale/${loc}.json`, import.meta.url), 'utf8'));
  assert.ok(dict.meta?.title, `${loc} meta.title present`);
  assert.ok(dict.meta?.description, `${loc} meta.description present`);
  assert.ok(dict.meta?.detail, `${loc} meta.detail present`);
  assert.ok(fs.existsSync(new URL(`./${dict.meta.detail}`, import.meta.url)), `${loc} detail doc exists`);
}
assert.ok(fs.existsSync(new URL('./docs/preview.zh.svg', import.meta.url)), 'preview.zh.svg exists');
assert.ok(fs.existsSync(new URL('./docs/preview.svg', import.meta.url)), 'preview.svg exists');

console.log('dsh-sidebar-chat: all tests passed');
