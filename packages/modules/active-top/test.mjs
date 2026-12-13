import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ALL_LANGS = ['zh', 'en', 'ja', 'de', 'es', 'fr', 'pt', 'ru'];

function loadClientModule() {
  let loaded = null;
  const hadWindow = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  const prevWindow = globalThis.window;
  globalThis.window = {
    __ModuleLoader__: {
      load(spec) {
        loaded = spec;
      },
    },
  };
  const source = fs.readFileSync(path.join(__dirname, 'client.js'), 'utf8');
  try {
    vm.runInThisContext(source, { filename: 'client.js' });
  } finally {
    if (hadWindow) globalThis.window = prevWindow;
    else delete globalThis.window;
  }
  assert.ok(loaded && loaded.id === '@ddnoodles/dsh-active-top', 'client.js must register id dsh-active-top');
  return loaded.factory((id) => {
    throw new Error(`Unexpected require(${id})`);
  });
}

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => {
      map.set(k, String(v));
    },
    removeItem: (k) => {
      map.delete(k);
    },
    _map: map,
  };
}

function createFakeDocument() {
  const byId = new Map();
  const listeners = new Map();
  const head = {
    appendChild(el) {
      el.parentNode = head;
      if (el.id) byId.set(el.id, el);
    },
    removeChild(el) {
      if (el.id && byId.get(el.id) === el) byId.delete(el.id);
      el.parentNode = null;
    },
  };
  return {
    head,
    createElement(tag) {
      return { tagName: tag.toUpperCase(), id: '', textContent: '', parentNode: null };
    },
    getElementById(id) {
      return byId.get(id) ?? null;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    emit(type, event) {
      for (const fn of listeners.get(type) ?? []) fn(event);
    },
    _byId: byId,
    _listeners: listeners,
  };
}

function createObservable(initial) {
  let value = initial;
  const listeners = new Set();
  return {
    getSnapshot: () => value,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    set(next) {
      value = next;
      for (const fn of listeners) fn();
    },
  };
}

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

const mod = loadClientModule();

test('host index.js exports apply()', async () => {
  const host = await import('./index.js');
  assert.equal(typeof host.apply, 'function');
  assert.equal(host.apply(), undefined);
});

test('sanitizeSettings applies defaults and rejects invalid values', () => {
  const s = mod.sanitizeSettings({
    enabled: 'yes',
    priorityMode: 'invalid',
    sortWorkspaces: false,
    promoteCompleted: true,
  });
  assert.deepEqual(s, {
    enabled: true,
    sortWorkspaces: false,
    sortSessions: true,
    priorityMode: 'runningOnly',
    autoExpandActive: true,
    promoteCompleted: true,
    respectPinned: true,
  });
});

test('owningParentFolder handles Windows and POSIX paths accurately', () => {
  const winParents = ['C:\\repo', 'C:\\repo\\packages', 'D:\\other'];
  assert.equal(mod.owningParentFolder('C:\\repo\\packages\\app', winParents), 'C:\\repo\\packages');
  assert.equal(mod.owningParentFolder('C:\\repo\\sub', winParents), 'C:\\repo');
  assert.equal(mod.owningParentFolder('C:\\repo-extra\\sub', winParents), undefined);
  assert.equal(mod.owningParentFolder('/work/a/b', ['/work', '/work/a']), '/work/a');
});

test('classifySessionActivity respects running, subagents, pendingInteraction, current, archived, subagent origin', () => {
  const list = {
    ids: ['s1', 's2', 's3', 's4', 's5', 's6'],
    byId: {
      s1: { id: 's1', running: true, updatedAt: 100, retainedBy: {} },
      s2: { id: 's2', running: false, updatedAt: 200, retainedBy: { mainView: 1 } },
      s3: { id: 's3', running: false, updatedAt: 150, retainedBy: {} },
      s4: { id: 's4', running: false, updatedAt: 300, retainedBy: {} },
      s5: { id: 's5', running: true, updatedAt: 500, retainedBy: {}, origin: 'subagent' },
      s6: { id: 's6', running: true, updatedAt: 400, retainedBy: {} },
      child1: { id: 'child1', running: true, updatedAt: 350, retainedBy: {}, origin: 'subagent' },
    },
    projectionsBySession: {
      s4: { values: { subagentCatalog: [{ id: 'child1' }] } },
    },
    phase: 'ready',
  };
  const statuses = new Map([
    ['s3', { running: false, pendingInteraction: { kind: 'approval' }, completionUnread: false }],
    ['s2', { running: false, pendingInteraction: undefined, completionUnread: false }],
  ]);
  const workspaceSnap = { archivedSessionIds: ['s6'], pinnedSessionIds: [] };

  const res = mod.computeActiveSessions(list, workspaceSnap, statuses, mod.DEFAULT_SETTINGS, new Map());
  assert.deepEqual(
    res.activeList.map((x) => x.sessionId),
    ['s3', 's4', 's1'],
  );
  assert.equal(res.activeMap.has('s2'), false, 'clicking/viewing an idle session must NOT promote it by default');
  assert.equal(res.activeMap.has('s5'), false, 'subagent origin excluded');
  assert.equal(res.activeMap.has('s6'), false, 'archived session excluded');
});

test('priorityMode currentFirst vs runningOnly vs runningFirst', () => {
  const list = {
    ids: ['idle', 'running', 'current', 'done'],
    byId: {
      idle: { id: 'idle', running: false, updatedAt: 900, retainedBy: {} },
      running: { id: 'running', running: true, updatedAt: 500, retainedBy: {} },
      current: { id: 'current', running: false, updatedAt: 100, retainedBy: { mainView: 1 } },
      done: { id: 'done', running: false, updatedAt: 800, retainedBy: {} },
    },
    projectionsBySession: {},
    phase: 'ready',
  };
  const statuses = new Map([
    ['done', { running: false, completionUnread: true }],
  ]);
  const ws = { archivedSessionIds: [], pinnedSessionIds: [] };

  const rf = mod.computeActiveSessions(
    list,
    ws,
    statuses,
    { ...mod.DEFAULT_SETTINGS, priorityMode: 'runningFirst', promoteCompleted: true },
    new Map(),
  );
  assert.deepEqual(rf.activeList.map((x) => x.sessionId), ['running', 'current', 'done']);

  const cf = mod.computeActiveSessions(
    list,
    ws,
    statuses,
    { ...mod.DEFAULT_SETTINGS, priorityMode: 'currentFirst', promoteCompleted: false },
    new Map(),
  );
  assert.deepEqual(cf.activeList.map((x) => x.sessionId), ['current', 'running']);

  const ro = mod.computeActiveSessions(
    list,
    ws,
    statuses,
    { ...mod.DEFAULT_SETTINGS, priorityMode: 'runningOnly', promoteCompleted: false },
    new Map(),
  );
  assert.deepEqual(ro.activeList.map((x) => x.sessionId), ['running']);
});

test('default runningOnly never promotes on idle click and only promotes when session starts working (spinning)', async () => {
  const storage = createMemoryStorage();
  const doc = createFakeDocument();
  const insertCalls = [];
  let clock = 1000;

  const sessionsObs = createObservable({
    phase: 'ready',
    ids: ['s1', 's2', 's3'],
    byId: {
      s1: { id: 's1', running: false, updatedAt: 100, retainedBy: {} },
      s2: { id: 's2', running: false, updatedAt: 200, retainedBy: { mainView: 1 } },
      s3: { id: 's3', running: false, updatedAt: 150, retainedBy: {} },
    },
    projectionsBySession: {},
  });

  const workspacesObs = createObservable({
    phase: 'ready',
    state: 'idle',
    items: [
      { workspaceId: 'ws1', path: '/a', sessionIds: ['s1'] },
      { workspaceId: 'ws2', path: '/b', sessionIds: ['s2', 's3'] },
    ],
    archivedSessionIds: [],
    pinnedSessionIds: [],
  });

  const statusObs = createObservable(new Map());

  const ctx = {
    sessions: { list: sessionsObs },
    workspaces: {
      list: workspacesObs,
      async insertBefore(workspaceId, beforeWorkspaceId) {
        insertCalls.push([workspaceId, beforeWorkspaceId]);
        const items = [...workspacesObs.getSnapshot().items];
        const idx = items.findIndex((w) => w.workspaceId === workspaceId);
        const [moved] = items.splice(idx, 1);
        const beforeIdx = items.findIndex((w) => w.workspaceId === beforeWorkspaceId);
        items.splice(beforeIdx, 0, moved);
        workspacesObs.set({ ...workspacesObs.getSnapshot(), items });
      },
    },
    slots: { entriesOfSlot: () => [] },
  };

  const controller = mod.createController(ctx, {
    storage,
    document: doc,
    debounceMs: 0,
    now: () => (clock += 10),
  });
  // Simulate lazy Cordis scope injection of uiSession (absent on root ctx).
  controller.setUiSession({ sessionStatus: statusObs });

  // 1. Clicking/viewing idle s2 in ws2 must NOT promote ws2 or s2.
  await controller.reconcileNow();
  assert.deepEqual(insertCalls, [], 'clicking an idle session must not move its workspace');
  assert.deepEqual(controller.getState().promotedSessions, []);
  assert.equal(doc.getElementById('dsh-active-top/order-styles'), null);

  // 2. s3 starts working (spinner via uiSession.sessionStatus) -> ws2 and s3 immediately float to top.
  statusObs.set(new Map([['s3', { running: true }]]));
  await controller.reconcileNow();
  assert.deepEqual(insertCalls, [['ws2', 'ws1']], 'running session must promote its workspace');
  assert.deepEqual(controller.getState().promotedSessions, ['s3']);

  // 3. s1 ALSO starts working later -> s1 ranks above s3 (newer start).
  //    Clicking s3 (making it mainView) must NOT reshuffle s3 ahead of s1!
  statusObs.set(new Map([
    ['s3', { running: true }],
    ['s1', { running: true }],
  ]));
  await controller.reconcileNow();
  assert.deepEqual(controller.getState().promotedSessions, ['s1', 's3']);

  sessionsObs.set({
    ...sessionsObs.getSnapshot(),
    byId: {
      ...sessionsObs.getSnapshot().byId,
      s2: { id: 's2', running: false, updatedAt: 200, retainedBy: {} },
      s3: { id: 's3', running: false, updatedAt: 150, retainedBy: { mainView: 1 } },
    },
  });
  await controller.reconcileNow();
  assert.deepEqual(
    controller.getState().promotedSessions,
    ['s1', 's3'],
    'clicking another running session must not reshuffle running order',
  );

  controller.dispose();
});

test('planInsertBeforeMoves produces minimal moves and 0 moves when already sorted', () => {
  assert.deepEqual(mod.planInsertBeforeMoves(['a', 'b', 'c', 'd'], ['c']), [
    { workspaceId: 'c', beforeWorkspaceId: 'a' },
  ]);
  assert.deepEqual(mod.planInsertBeforeMoves(['a', 'b', 'c', 'd'], ['c', 'b']), [
    { workspaceId: 'c', beforeWorkspaceId: 'a' },
    { workspaceId: 'b', beforeWorkspaceId: 'a' },
  ]);
  assert.deepEqual(mod.planInsertBeforeMoves(['c', 'b', 'a', 'd'], ['c', 'b']), []);
  assert.deepEqual(mod.planInsertBeforeMoves(['b', 'c', 'a', 'd'], ['c', 'b']), [
    { workspaceId: 'c', beforeWorkspaceId: 'b' },
  ]);
});

test('computePromotedWorkspaceOrder propagates activity to ancestors only in workspace-tree mode', () => {
  const workspaces = [
    { workspaceId: 'root1', path: '/code/root1', sessionIds: ['s1'] },
    { workspaceId: 'root2', path: '/code/root2', sessionIds: ['s2'] },
    { workspaceId: 'child2', path: '/code/root2/pkg', sessionIds: ['s3'] },
  ];
  const activeMap = new Map([
    ['s3', { sessionId: 's3', tier: 1, subTier: 0, rankTime: 500, orderIndex: 0 }],
  ]);

  const flatPromoted = mod.computePromotedWorkspaceOrder(workspaces, activeMap, { nestWorkspaces: false });
  assert.deepEqual(flatPromoted, ['child2']);

  const treePromoted = mod.computePromotedWorkspaceOrder(workspaces, activeMap, { nestWorkspaces: true });
  assert.deepEqual(treePromoted, ['root2', 'child2']);
});

test('buildSidebarOrderCss outputs scoped flex rules, respects pinned toggle, blank row, ungrouped float, and drag pause', () => {
  const activeList = [
    { sessionId: 'sess-"1"', tier: 1, subTier: 0, rankTime: 200 },
    { sessionId: 'sess-2', tier: 2, subTier: 0, rankTime: 100 },
  ];

  const cssDefault = mod.buildSidebarOrderCss({
    settings: { ...mod.DEFAULT_SETTINGS, respectPinned: false },
    activeList,
    pinnedSessionIds: ['pin-1'],
    archivedSet: new Set(),
    currentBlankId: 'blank-1',
    floatUngrouped: true,
    isDragging: false,
  });
  assert.ok(cssDefault.includes('[data-row-key="session:blank-1"]{order:-8500 !important;}'));
  assert.ok(cssDefault.includes('[data-row-key="session:sess-\\"1\\""]{order:-7500 !important;}'));
  assert.ok(cssDefault.includes('[data-row-key="session:sess-2"]{order:-7499 !important;}'));
  assert.ok(cssDefault.includes('[data-row-key="session:pin-1"]{order:-5000 !important;}'));
  assert.ok(cssDefault.includes('div:has(> [data-row-key="workspace:"]){order:-100 !important;}'));

  const cssRespectPinned = mod.buildSidebarOrderCss({
    settings: { ...mod.DEFAULT_SETTINGS, respectPinned: true },
    activeList,
    pinnedSessionIds: ['pin-1'],
    archivedSet: new Set(),
    currentBlankId: undefined,
    floatUngrouped: false,
    isDragging: false,
  });
  assert.ok(cssRespectPinned.includes('[data-row-key="session:pin-1"]{order:-7000 !important;}'));
  assert.ok(cssRespectPinned.includes('[data-row-key="session:sess-\\"1\\""]{order:-6000 !important;}'));

  const cssDragging = mod.buildSidebarOrderCss({
    settings: mod.DEFAULT_SETTINGS,
    activeList,
    pinnedSessionIds: [],
    archivedSet: new Set(),
    isDragging: true,
  });
  assert.equal(cssDragging, '');
});

test('computeManualOrderUpdates promotes active sessions in manual mode respecting default pinned-first and optional active-first', () => {
  const baseArgs = {
    viewState: {
      orderBy: 'manual',
      sessionOrderByAccount: {
        ws1: ['s1', 's2', 's3'],
        ws2: ['s4', 's5'],
        __flat_session_order__: ['s1', 's4', 's2', 's3', 's5'],
      },
    },
    workspaces: [
      { workspaceId: 'ws1', sessionIds: ['s1', 's2', 's3'] },
      { workspaceId: 'ws2', sessionIds: ['s4', 's5'] },
    ],
    list: {
      ids: ['s1', 's2', 's3', 's4', 's5'],
      byId: {
        s1: { id: 's1', blank: false },
        s2: { id: 's2', blank: false },
        s3: { id: 's3', blank: false },
        s4: { id: 's4', blank: false },
        s5: { id: 's5', blank: false },
      },
    },
    activeList: [{ sessionId: 's3' }],
    pinnedSessionIds: ['s2'],
    archivedSet: new Set(),
    currentBlankId: undefined,
  };

  // Default (respectPinned: true): manually pinned s2 stays ahead of unpinned active s3.
  const defaultUpdates = mod.computeManualOrderUpdates({
    ...baseArgs,
    settings: mod.DEFAULT_SETTINGS,
  });
  assert.deepEqual(defaultUpdates, {
    ws1: ['s2', 's3', 's1'],
    __flat_session_order__: ['s2', 's3', 's1', 's4', 's5'],
  });

  // With respectPinned: false: active s3 floats ahead of idle pinned s2.
  const activeFirstUpdates = mod.computeManualOrderUpdates({
    ...baseArgs,
    settings: { ...mod.DEFAULT_SETTINGS, respectPinned: false },
  });
  assert.deepEqual(activeFirstUpdates, {
    ws1: ['s3', 's2', 's1'],
    __flat_session_order__: ['s3', 's2', 's1', 's4', 's5'],
  });
});

test('controller integration: promotes workspace via insertBefore, injects CSS, auto-expands once, respects permissions & drag', async () => {
  const storage = createMemoryStorage();
  const doc = createFakeDocument();
  const insertCalls = [];
  const expandedCalls = [];
  const syncedOrders = [];

  const sessionsObs = createObservable({
    phase: 'ready',
    ids: ['s1', 's2', 's3'],
    byId: {
      s1: { id: 's1', running: false, updatedAt: 100, retainedBy: {} },
      s2: { id: 's2', running: false, updatedAt: 200, retainedBy: {} },
      s3: { id: 's3', running: true, updatedAt: 150, retainedBy: {} },
    },
    projectionsBySession: {},
  });

  const workspacesObs = createObservable({
    phase: 'ready',
    state: 'idle',
    items: [
      { workspaceId: 'ws1', path: '/a', sessionIds: ['s1'] },
      { workspaceId: 'ws2', path: '/b', sessionIds: ['s2', 's3'] },
    ],
    archivedSessionIds: [],
    pinnedSessionIds: [],
  });

  const viewState = {
    groupBy: 'workspace',
    orderBy: 'manual',
    groupExpansion: { ws1: true, ws2: false },
    sessionOrderByAccount: { ws1: ['s1'], ws2: ['s2', 's3'] },
  };
  const viewStore = {
    getSnapshot: () => viewState,
    subscribe: () => () => {},
    actions: {
      setGroupExpanded(key, expanded) {
        viewState.groupExpansion[key] = expanded;
        expandedCalls.push([key, expanded]);
      },
      syncSessionOrders(orders) {
        Object.assign(viewState.sessionOrderByAccount, orders);
        syncedOrders.push(orders);
      },
    },
  };

  const ctx = {
    sessions: { list: sessionsObs },
    workspaces: {
      list: workspacesObs,
      async insertBefore(workspaceId, beforeWorkspaceId) {
        insertCalls.push([workspaceId, beforeWorkspaceId]);
        const items = [...workspacesObs.getSnapshot().items];
        const idx = items.findIndex((w) => w.workspaceId === workspaceId);
        const [moved] = items.splice(idx, 1);
        const beforeIdx = items.findIndex((w) => w.workspaceId === beforeWorkspaceId);
        items.splice(beforeIdx, 0, moved);
        workspacesObs.set({ ...workspacesObs.getSnapshot(), items });
      },
    },
    uiSession: { sessionStatus: createObservable(new Map()) },
    slots: {
      entriesOfSlot: (slot) =>
        slot === 'sidebar.workspaces' ? [{ options: { store: { create: () => viewStore } } }] : [],
    },
    remoteAccess: {
      source: () => ({ getSnapshot: () => true }),
    },
  };

  const controller = mod.createController(ctx, { storage, document: doc, debounceMs: 0, dragCooldownMs: 50 });
  await controller.reconcileNow();

  assert.deepEqual(insertCalls, [['ws2', 'ws1']], 'ws2 should be promoted before ws1');
  assert.deepEqual(
    workspacesObs.getSnapshot().items.map((w) => w.workspaceId),
    ['ws2', 'ws1'],
  );
  assert.deepEqual(expandedCalls, [['ws2', true]], 'collapsed ws2 should auto-expand once');
  assert.equal(viewState.sessionOrderByAccount.ws2[0], 's3', 's3 should lead ws2 in manual mode');
  assert.ok(doc.getElementById('dsh-active-top/order-styles')?.textContent.includes('session:s3'));

  // Simulate user manually collapsing ws2 while s3 is still active: must NOT fight user.
  viewState.groupExpansion.ws2 = false;
  await controller.reconcileNow();
  assert.deepEqual(expandedCalls, [['ws2', true]], 'should not re-expand after manual collapse');

  // Simulate dragstart pausing CSS ordering.
  controller.handleDragStart({ target: { closest: () => ({}) } });
  assert.equal(doc.getElementById('dsh-active-top/order-styles'), null);

  // Disabling clears CSS and updates settings in storage.
  controller.updateSettings({ enabled: false });
  assert.equal(JSON.parse(storage.getItem(mod.STORAGE_KEY)).enabled, false);
  assert.equal(doc.getElementById('dsh-active-top/order-styles'), null);

  controller.dispose();
});

test('apply() runs zero-UI (no settings slots), exposes global bridge, and cleans up on dispose', () => {
  const effects = [];
  const registeredSlots = [];
  const sessionsObs = createObservable({ phase: 'ready', ids: [], byId: {}, projectionsBySession: {} });
  const workspacesObs = createObservable({
    phase: 'ready',
    state: 'idle',
    items: [],
    archivedSessionIds: [],
    pinnedSessionIds: [],
  });
  const statusObs = createObservable(new Map());

  const ctx = {
    sessions: { list: sessionsObs },
    workspaces: { list: workspacesObs, insertBefore: async () => {} },
    uiSession: { sessionStatus: statusObs },
    slots: {
      entriesOfSlot: () => [],
      subscribe: () => () => {},
      inject(_name, fn) {
        fn();
        return () => {};
      },
      register(opts) {
        registeredSlots.push(opts.name);
        return () => {};
      },
    },
    effect(fn) {
      const cleanup = fn();
      if (typeof cleanup === 'function') effects.push(cleanup);
      return () => {};
    },
    inject(_deps, fn) {
      fn(ctx);
    },
  };

  mod.apply(ctx);
  assert.deepEqual(mod.inject, ['sessions', 'workspaces', 'slots']);
  assert.deepEqual(registeredSlots, [], 'must not register any settings page or UI slot');
  assert.ok(globalThis.__DSH_ACTIVE_TOP__ && globalThis.__DSH_ACTIVE_TOP__.id === 'dsh-active-top');

  // Cleanup all effects.
  for (const fn of effects) fn();
  assert.equal(globalThis.__DSH_ACTIVE_TOP__, undefined);
});

test('apply() works under strict Cordis Proxy that throws on un-injected service access', async () => {
  const effects = [];
  const insertCalls = [];
  const pendingInjects = new Map();
  const sessionsObs = createObservable({
    phase: 'ready',
    ids: ['s1', 's2'],
    byId: {
      s1: { id: 's1', running: false, updatedAt: 100, retainedBy: {} },
      s2: { id: 's2', running: false, updatedAt: 200, retainedBy: {} },
    },
    projectionsBySession: {},
  });
  const workspacesObs = createObservable({
    phase: 'ready',
    state: 'idle',
    items: [
      { workspaceId: 'ws1', path: '/a', sessionIds: ['s1'] },
      { workspaceId: 'ws2', path: '/b', sessionIds: ['s2'] },
    ],
    archivedSessionIds: [],
    pinnedSessionIds: [],
  });
  const statusObs = createObservable(new Map());
  const services = {
    sessions: { list: sessionsObs },
    workspaces: {
      list: workspacesObs,
      async insertBefore(workspaceId, beforeWorkspaceId) {
        insertCalls.push([workspaceId, beforeWorkspaceId]);
      },
    },
    slots: { entriesOfSlot: () => [], subscribe: () => () => {} },
    uiSession: { sessionStatus: statusObs },
    remoteAccess: { source: () => ({ getSnapshot: () => true }) },
  };

  function makeStrictScope(injectedNames, activeServices = new Set(['sessions', 'workspaces', 'slots'])) {
    const allowed = new Set([...injectedNames.map((name) => name.split('.')[0]), 'effect', 'inject', 'get']);
    const target = {
      effect(fn) {
        const cleanup = fn();
        if (typeof cleanup === 'function') effects.push(cleanup);
        return () => {};
      },
      inject(deps, fn) {
        for (const dep of deps) {
          pendingInjects.set(dep, () => fn(makeStrictScope([...injectedNames, ...deps], new Set([...activeServices, ...deps]))));
        }
      },
      get(name) {
        return activeServices.has(name) ? services[name] : undefined;
      },
    };
    return new Proxy(target, {
      get(obj, prop) {
        if (typeof prop === 'symbol') return obj[prop];
        if (prop in obj) return obj[prop];
        if (allowed.has(prop)) return services[prop];
        throw new Error(`cannot get property "${prop}" without inject`);
      },
    });
  }

  const rootCtx = makeStrictScope(mod.inject);
  // Must NOT throw "cannot get property 'uiSession' without inject" during apply() or reconcile!
  mod.apply(rootCtx);
  await globalThis.__DSH_ACTIVE_TOP__.reconcileNow();
  assert.deepEqual(insertCalls, []);

  // Now simulate Cordis resolving lazy uiSession & remoteAccess injections later.
  pendingInjects.get('uiSession.sessionStatus')?.();
  pendingInjects.get('remoteAccess')?.();

  statusObs.set(new Map([['s2', { running: true }]]));
  await globalThis.__DSH_ACTIVE_TOP__.reconcileNow();
  assert.deepEqual(insertCalls, [['ws2', 'ws1']]);

  // Dispose must also never touch un-injected ctx.uiSession / ctx.remoteAccess.
  for (const fn of effects) fn();
  assert.equal(globalThis.__DSH_ACTIVE_TOP__, undefined);
});

test('manifest, 8 locale json files, icon.svg, cordis.patch.yml, and docs exist and are valid', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  assert.equal(pkg.name, '@ddnoodles/dsh-active-top');
  assert.equal(pkg.main, './index.js');
  assert.equal(pkg.exports['./client'], './client.js');
  assert.equal(pkg.icon, './icon.svg');
  assert.equal(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-settings'), false);
  assert.ok(fs.existsSync(path.join(__dirname, 'icon.svg')));
  assert.ok(fs.existsSync(path.join(__dirname, 'cordis.patch.yml')));

  for (const lang of ALL_LANGS) {
    const p = path.join(__dirname, 'locale', `${lang}.json`);
    assert.ok(fs.existsSync(p), `missing locale/${lang}.json`);
    const json = JSON.parse(fs.readFileSync(p, 'utf8'));
    assert.ok(typeof json.meta?.title === 'string' && json.meta.title.length > 0);
    assert.ok(typeof json.meta?.description === 'string' && json.meta.description.length > 0);
    assert.ok(typeof json.meta?.detail === 'string' && json.meta.detail.length > 0);
    assert.ok(fs.existsSync(path.join(__dirname, json.meta.detail)), `missing ${json.meta.detail}`);
  }
});

let passed = 0;
for (const { name, fn } of tests) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}
console.log(`\n${passed}/${tests.length} tests passed.`);
