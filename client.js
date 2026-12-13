window.__ModuleLoader__.load({
  id: '@ddnoodles/dsh-active-top',
  factory() {
    const PLUGIN_ID = 'dsh-active-top';
    const STORAGE_KEY = 'dsh-active-top.settings.v2';
    const ORDER_STYLE_ID = 'dsh-active-top/order-styles';
    const FLAT_SESSION_ORDER_KEY = '__flat_session_order__';
    const UNGROUPED_KEY = '';
    const DEFAULT_DEBOUNCE_MS = 120;
    const DRAG_COOLDOWN_MS = 800;

    const PRIORITY_MODES = ['runningOnly', 'runningFirst', 'currentFirst'];
    const VALID_PENDING_KINDS = new Set(['approval', 'plan-review', 'question']);

    const DEFAULT_SETTINGS = Object.freeze({
      enabled: true,
      sortWorkspaces: true,
      sortSessions: true,
      priorityMode: 'runningOnly',
      autoExpandActive: true,
      promoteCompleted: false,
      respectPinned: true,
    });

    function sanitizeSettings(raw) {
      const src = raw && typeof raw === 'object' ? raw : {};
      const priorityMode = PRIORITY_MODES.includes(src.priorityMode)
        ? src.priorityMode
        : DEFAULT_SETTINGS.priorityMode;
      return {
        enabled: typeof src.enabled === 'boolean' ? src.enabled : DEFAULT_SETTINGS.enabled,
        sortWorkspaces:
          typeof src.sortWorkspaces === 'boolean'
            ? src.sortWorkspaces
            : DEFAULT_SETTINGS.sortWorkspaces,
        sortSessions:
          typeof src.sortSessions === 'boolean'
            ? src.sortSessions
            : DEFAULT_SETTINGS.sortSessions,
        priorityMode,
        autoExpandActive:
          typeof src.autoExpandActive === 'boolean'
            ? src.autoExpandActive
            : DEFAULT_SETTINGS.autoExpandActive,
        promoteCompleted:
          typeof src.promoteCompleted === 'boolean'
            ? src.promoteCompleted
            : DEFAULT_SETTINGS.promoteCompleted,
        respectPinned:
          typeof src.respectPinned === 'boolean'
            ? src.respectPinned
            : DEFAULT_SETTINGS.respectPinned,
      };
    }

    function readSettings(storage) {
      try {
        const raw = storage?.getItem?.(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_SETTINGS };
        return sanitizeSettings(JSON.parse(raw));
      } catch {
        return { ...DEFAULT_SETTINGS };
      }
    }

    function writeSettings(storage, settings) {
      try {
        storage?.setItem?.(STORAGE_KEY, JSON.stringify(sanitizeSettings(settings)));
      } catch {
        // Ignore storage quota / private mode failures.
      }
    }

    function normalizeFolderPath(p) {
      if (typeof p !== 'string' || !p) return '';
      const windows = /^[A-Za-z]:[/\\]/.test(p) || p.startsWith('\\\\');
      return (windows ? p.replaceAll('\\', '/') : p).replace(/\/+$/, '');
    }

    function owningParentFolder(path, parents) {
      const child = normalizeFolderPath(path);
      if (!child) return undefined;
      let owner;
      let length = -1;
      for (const parent of parents) {
        const root = normalizeFolderPath(parent);
        if (root.length > length && child !== root && child.startsWith(`${root}/`)) {
          owner = parent;
          length = root.length;
        }
      }
      return owner;
    }

    function buildWorkspaceParentMap(workspaces) {
      const keysByPath = new Map();
      const paths = [];
      for (const ws of workspaces) {
        if (typeof ws?.path === 'string' && ws.path) {
          keysByPath.set(ws.path, ws.workspaceId);
          paths.push(ws.path);
        }
      }
      const parentMap = new Map();
      for (const ws of workspaces) {
        const parentPath = owningParentFolder(ws?.path, paths);
        parentMap.set(ws.workspaceId, parentPath === undefined ? undefined : keysByPath.get(parentPath));
      }
      return parentMap;
    }

    function getMainSessionId(list) {
      const byId = list?.byId;
      if (!byId || typeof byId !== 'object') return undefined;
      for (const summary of Object.values(byId)) {
        if (summary && (summary.retainedBy?.mainView ?? 0) > 0) {
          return summary.id;
        }
      }
      return undefined;
    }

    function countRunningSubagents(list, sessionId, statuses) {
      const catalog = list?.projectionsBySession?.[sessionId]?.values?.subagentCatalog;
      if (!Array.isArray(catalog) || catalog.length === 0) return 0;
      let count = 0;
      for (const child of catalog) {
        if (!child?.id) continue;
        const status = statuses?.get?.(child.id);
        const childRunning = status?.running ?? list?.byId?.[child.id]?.running;
        if (childRunning === true) count += 1;
      }
      return count;
    }

    function classifySessionActivity(summary, opts) {
      if (!summary || typeof summary.id !== 'string') return null;
      if (summary.origin === 'subagent') return null;
      const archivedSet = opts?.archivedSet;
      if (archivedSet?.has?.(summary.id)) return null;

      const status = opts?.statuses?.get?.(summary.id);
      const pendingKind = status?.pendingInteraction?.kind;
      const pendingInteraction = VALID_PENDING_KINDS.has(pendingKind) ? pendingKind : undefined;
      const running = (status?.running ?? summary.running) === true;
      const runningSubagentCount = countRunningSubagents(opts?.list, summary.id, opts?.statuses);
      const isLive = running || runningSubagentCount > 0 || pendingInteraction !== undefined;
      const isCurrent = summary.id === opts?.mainSessionId;
      const isCompletedUnread = status?.completionUnread === true;
      const settings = opts?.settings ?? DEFAULT_SETTINGS;

      let tier = 0;
      let subTier = 1;
      if (settings.priorityMode === 'currentFirst') {
        if (isCurrent) {
          tier = 1;
          subTier = isLive ? 0 : 1;
        } else if (isLive) {
          tier = 2;
          subTier = pendingInteraction ? 0 : 1;
        } else if (settings.promoteCompleted && isCompletedUnread) {
          tier = 3;
          subTier = 0;
        }
      } else if (settings.priorityMode === 'runningFirst') {
        if (isLive) {
          tier = 1;
          subTier = isCurrent ? 0 : (pendingInteraction ? 1 : 2);
        } else if (isCurrent) {
          tier = 2;
          subTier = 0;
        } else if (settings.promoteCompleted && isCompletedUnread) {
          tier = 3;
          subTier = 0;
        }
      } else {
        // runningOnly (default): promote only sessions actively working (spinning / running subagents / awaiting decision)
        if (isLive) {
          tier = 1;
          subTier = pendingInteraction ? 0 : 1;
        } else if (settings.promoteCompleted && isCompletedUnread) {
          tier = 2;
          subTier = 0;
        }
      }

      if (tier === 0) return null;

      const observedAt = opts?.observedActiveAt?.get?.(summary.id) ?? 0;
      const updatedAt = typeof summary.updatedAt === 'number' && Number.isFinite(summary.updatedAt)
        ? summary.updatedAt
        : 0;
      const rankTime = Math.max(updatedAt, observedAt);

      return {
        sessionId: summary.id,
        tier,
        subTier,
        rankTime,
        isLive,
        isCurrent,
        isCompletedUnread,
        blank: summary.blank === true,
      };
    }

    function compareRank(a, b) {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (a.subTier !== b.subTier) return a.subTier - b.subTier;
      if (a.rankTime !== b.rankTime) return b.rankTime - a.rankTime;
      return (a.orderIndex ?? 0) - (b.orderIndex ?? 0);
    }

    function pickBetterRank(current, candidate) {
      if (!current) return candidate;
      if (!candidate) return current;
      return compareRank(candidate, current) < 0 ? candidate : current;
    }

    function computeActiveSessions(list, workspaceSnapshot, statuses, settings, observedActiveAt) {
      const byId = list?.byId ?? {};
      const ids = Array.isArray(list?.ids) ? list.ids : Object.keys(byId);
      const archivedSet = new Set(workspaceSnapshot?.archivedSessionIds ?? []);
      const mainSessionId = getMainSessionId(list);

      const seen = new Set();
      const orderedIds = [];
      for (const id of ids) {
        if (!seen.has(id) && byId[id]) {
          seen.add(id);
          orderedIds.push(id);
        }
      }
      if (mainSessionId && !seen.has(mainSessionId) && byId[mainSessionId]) {
        seen.add(mainSessionId);
        orderedIds.push(mainSessionId);
      }

      const activeMap = new Map();
      const activeList = [];
      for (let i = 0; i < orderedIds.length; i += 1) {
        const id = orderedIds[i];
        const info = classifySessionActivity(byId[id], {
          list,
          statuses,
          archivedSet,
          mainSessionId,
          settings,
          observedActiveAt,
        });
        if (!info) continue;
        const entry = { ...info, orderIndex: i };
        activeMap.set(id, entry);
        activeList.push(entry);
      }
      activeList.sort(compareRank);
      return { activeMap, activeList, mainSessionId, archivedSet };
    }

    function computePromotedWorkspaceOrder(workspaces, activeMap, opts) {
      if (!Array.isArray(workspaces) || workspaces.length <= 1) return [];
      const nestWorkspaces = opts?.nestWorkspaces === true;
      const parentMap = nestWorkspaces ? buildWorkspaceParentMap(workspaces) : new Map();

      const rankByWorkspace = new Map();
      for (let i = 0; i < workspaces.length; i += 1) {
        const ws = workspaces[i];
        if (!ws?.workspaceId || !Array.isArray(ws.sessionIds)) continue;
        let best = null;
        for (const sid of ws.sessionIds) {
          const info = activeMap.get(sid);
          if (!info) continue;
          best = pickBetterRank(best, {
            tier: info.tier,
            subTier: info.subTier,
            rankTime: info.rankTime,
            orderIndex: i,
          });
        }
        if (best) {
          rankByWorkspace.set(ws.workspaceId, {
            ...best,
            workspaceId: ws.workspaceId,
            depth: 0,
          });
        }
      }

      if (nestWorkspaces && rankByWorkspace.size > 0) {
        const depthOf = (wsId) => {
          let depth = 0;
          let cur = parentMap.get(wsId);
          const guard = new Set([wsId]);
          while (cur !== undefined && !guard.has(cur)) {
            guard.add(cur);
            depth += 1;
            cur = parentMap.get(cur);
          }
          return depth;
        };
        const indexById = new Map(workspaces.map((ws, idx) => [ws.workspaceId, idx]));
        const snapshot = [...rankByWorkspace.entries()];
        for (const [wsId, rank] of snapshot) {
          rank.depth = depthOf(wsId);
          let ancestor = parentMap.get(wsId);
          const guard = new Set([wsId]);
          while (ancestor !== undefined && !guard.has(ancestor)) {
            guard.add(ancestor);
            const propagated = {
              workspaceId: ancestor,
              tier: rank.tier,
              subTier: rank.subTier,
              rankTime: rank.rankTime,
              orderIndex: indexById.get(ancestor) ?? 0,
              depth: depthOf(ancestor),
            };
            rankByWorkspace.set(
              ancestor,
              pickBetterRank(rankByWorkspace.get(ancestor), propagated),
            );
            ancestor = parentMap.get(ancestor);
          }
        }
      }

      if (rankByWorkspace.size === 0) return [];
      const promoted = [...rankByWorkspace.values()];
      promoted.sort((a, b) => {
        const cmp = compareRank(a, b);
        if (cmp !== 0) return cmp;
        if ((a.depth ?? 0) !== (b.depth ?? 0)) return (a.depth ?? 0) - (b.depth ?? 0);
        return (a.orderIndex ?? 0) - (b.orderIndex ?? 0);
      });
      return promoted.map((item) => item.workspaceId);
    }

    function planInsertBeforeMoves(currentIds, promotedIds) {
      if (!Array.isArray(currentIds) || currentIds.length <= 1) return [];
      if (!Array.isArray(promotedIds) || promotedIds.length === 0) return [];

      const existingSet = new Set(currentIds);
      const validPromoted = [];
      const seen = new Set();
      for (const id of promotedIds) {
        if (existingSet.has(id) && !seen.has(id)) {
          seen.add(id);
          validPromoted.push(id);
        }
      }
      if (validPromoted.length === 0) return [];

      const sim = [...currentIds];
      const moves = [];
      for (let targetIndex = 0; targetIndex < validPromoted.length; targetIndex += 1) {
        const id = validPromoted[targetIndex];
        if (sim[targetIndex] === id) continue;
        const beforeWorkspaceId = sim[targetIndex];
        if (!beforeWorkspaceId || beforeWorkspaceId === id) continue;
        moves.push({ workspaceId: id, beforeWorkspaceId });
        const fromIndex = sim.indexOf(id);
        if (fromIndex !== -1) sim.splice(fromIndex, 1);
        sim.splice(targetIndex, 0, id);
      }
      return moves;
    }

    function escapeAttrString(value) {
      return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r|\n/g, '');
    }

    function hasActiveUngroupedSession(list, workspaces, activeMap) {
      if (!activeMap || activeMap.size === 0) return false;
      const accounted = new Set();
      for (const ws of workspaces ?? []) {
        for (const sid of ws?.sessionIds ?? []) accounted.add(sid);
      }
      for (const sid of activeMap.keys()) {
        if (!accounted.has(sid) && list?.byId?.[sid]) return true;
      }
      return false;
    }

    function buildSidebarOrderCss(params) {
      const settings = params?.settings ?? DEFAULT_SETTINGS;
      if (!settings.enabled || !settings.sortSessions || params?.isDragging) return '';

      const activeList = Array.isArray(params?.activeList) ? params.activeList : [];
      if (activeList.length === 0) return '';

      const pinnedIds = Array.isArray(params?.pinnedSessionIds) ? params.pinnedSessionIds : [];
      const archivedSet = params?.archivedSet ?? new Set();
      const blankSessionId = params?.currentBlankId;
      const floatUngrouped = params?.floatUngrouped === true;

      const rules = [
        '[data-sidebar-list-area] [role="tree"] > div:has(> [data-row-key^="workspace:"]),',
        '[data-sidebar-list-area] [role="group"] > div:has(> [data-row-key^="workspace:"]){display:flex;flex-direction:column;gap:2px;}',
        '[data-sidebar-list-area] [role="tree"] > div:has(> [data-row-key^="workspace:"]) > *,',
        '[data-sidebar-list-area] [role="group"] > div:has(> [data-row-key^="workspace:"]) > *{margin-top:0 !important;}',
        '[data-sidebar-list-area] [role="tree"]:has(> [data-row-key^="session:"]){display:flex;flex-direction:column;gap:2px;}',
        '[data-sidebar-list-area] [role="tree"]:has(> [data-row-key^="session:"]) > *{margin-top:0 !important;}',
        '[data-sidebar-list-area] [data-row-key^="workspace:"]{order:-10000 !important;}',
        '[data-sidebar-list-area] [role="tree"] > div:has(> [data-row-key^="workspace:"]) > [role="group"],',
        '[data-sidebar-list-area] [role="group"] > div:has(> [data-row-key^="workspace:"]) > [role="group"]{order:-9000 !important;}',
        '[data-sidebar-list-area] [data-row-key^="overflow:"]{order:10000 !important;}',
      ];

      if (floatUngrouped) {
        rules.push(
          '[data-sidebar-list-area] [role="tree"]:has(> div > [data-row-key="workspace:"]){display:flex;flex-direction:column;gap:4px;}',
          '[data-sidebar-list-area] [role="tree"]:has(> div > [data-row-key="workspace:"]) > div{margin-top:0 !important;}',
          '[data-sidebar-list-area] [role="tree"] > div:has(> [data-row-key="workspace:"]){order:-100 !important;}',
        );
      }

      if (blankSessionId) {
        const key = escapeAttrString(`session:${blankSessionId}`);
        rules.push(`[data-sidebar-list-area] [data-row-key="${key}"]{order:-8500 !important;}`);
      }

      const activeIdSet = new Set();
      const pinnedSet = new Set(pinnedIds.filter((id) => !archivedSet.has(id)));
      const respectPinned = settings.respectPinned === true;

      for (let i = 0; i < activeList.length; i += 1) {
        const item = activeList[i];
        if (!item?.sessionId || item.sessionId === blankSessionId) continue;
        activeIdSet.add(item.sessionId);
        const isPinned = pinnedSet.has(item.sessionId);
        const base = respectPinned ? (isPinned ? -7800 : -6000) : (isPinned ? -7800 : -7500);
        const order = base + i;
        const key = escapeAttrString(`session:${item.sessionId}`);
        rules.push(`[data-sidebar-list-area] [data-row-key="${key}"]{order:${order} !important;}`);
      }

      if (pinnedSet.size > 0) {
        const idlePinnedOrder = respectPinned ? -7000 : -5000;
        let idx = 0;
        for (const pid of pinnedSet) {
          if (activeIdSet.has(pid) || pid === blankSessionId) continue;
          const key = escapeAttrString(`session:${pid}`);
          rules.push(
            `[data-sidebar-list-area] [data-row-key="${key}"]{order:${idlePinnedOrder + idx} !important;}`,
          );
          idx += 1;
        }
      }

      return rules.join('\n');
    }

    function computeManualOrderUpdates(params) {
      const settings = params?.settings ?? DEFAULT_SETTINGS;
      if (!settings.enabled || !settings.sortSessions) return null;
      const viewState = params?.viewState;
      if (!viewState || viewState.orderBy !== 'manual') return null;

      const activeList = Array.isArray(params?.activeList) ? params.activeList : [];
      if (activeList.length === 0) return null;

      const activeOrderIndex = new Map(activeList.map((item, idx) => [item.sessionId, idx]));
      const pinnedSet = new Set(
        (params?.pinnedSessionIds ?? []).filter((id) => !params?.archivedSet?.has?.(id)),
      );
      const currentBlankId = params?.currentBlankId;
      const savedMap = viewState.sessionOrderByAccount ?? {};

      const accounts = new Map();
      const accounted = new Set();
      for (const ws of params?.workspaces ?? []) {
        if (!ws?.workspaceId) continue;
        const memberIds = Array.isArray(ws.sessionIds) ? ws.sessionIds : [];
        for (const sid of memberIds) accounted.add(sid);
        accounts.set(ws.workspaceId, memberIds);
      }

      const listIds = Array.isArray(params?.list?.ids) ? params.list.ids : [];
      const byId = params?.list?.byId ?? {};
      const ungroupedIds = listIds.filter((id) => byId[id] && !accounted.has(id));
      accounts.set(UNGROUPED_KEY, ungroupedIds);

      const flatIds = listIds.filter((id) => {
        const s = byId[id];
        return s && s.origin !== 'subagent' && (!s.blank || id === currentBlankId);
      });
      accounts.set(FLAT_SESSION_ORDER_KEY, flatIds);

      const changed = {};
      let changeCount = 0;

      for (const [accountKey, memberIds] of accounts.entries()) {
        const saved = Array.isArray(savedMap[accountKey]) ? savedMap[accountKey] : [];
        const memberSet = new Set(memberIds);
        const base = [];
        const seen = new Set();
        for (const id of saved) {
          if (memberSet.has(id) && !seen.has(id)) {
            seen.add(id);
            base.push(id);
          }
        }
        for (const id of memberIds) {
          if (!seen.has(id)) {
            seen.add(id);
            base.push(id);
          }
        }

        const activeInAccount = base
          .filter((id) => activeOrderIndex.has(id) && id !== currentBlankId)
          .sort((a, b) => activeOrderIndex.get(a) - activeOrderIndex.get(b));
        if (activeInAccount.length === 0) continue;

        const activeSet = new Set(activeInAccount);
        const blanks = base.filter((id) => id === currentBlankId);
        const pinnedActive = activeInAccount.filter((id) => pinnedSet.has(id));
        const unpinnedActive = activeInAccount.filter((id) => !pinnedSet.has(id));
        const pinnedIdle = base.filter((id) => !activeSet.has(id) && id !== currentBlankId && pinnedSet.has(id));
        const rest = base.filter((id) => !activeSet.has(id) && id !== currentBlankId && !pinnedSet.has(id));

        const next = settings.respectPinned
          ? [...blanks, ...pinnedActive, ...pinnedIdle, ...unpinnedActive, ...rest]
          : [...blanks, ...pinnedActive, ...unpinnedActive, ...pinnedIdle, ...rest];

        const same =
          next.length === saved.length && next.every((id, index) => id === saved[index]);
        if (!same) {
          changed[accountKey] = next;
          changeCount += 1;
        }
      }

      return changeCount > 0 ? changed : null;
    }

    function getWorkspaceViewStore(ctx) {
      try {
        const entries = ctx?.slots?.entriesOfSlot?.('sidebar.workspaces');
        if (!Array.isArray(entries) || entries.length === 0) return undefined;
        const storeDecl = entries[0]?.options?.store;
        if (!storeDecl || typeof storeDecl.create !== 'function') return undefined;
        return storeDecl.create();
      } catch {
        return undefined;
      }
    }

    function ensureStyleTag(doc, id, cssText) {
      if (!doc?.head) return;
      let el = doc.getElementById(id);
      if (!cssText) {
        if (el && el.parentNode) el.parentNode.removeChild(el);
        return;
      }
      if (!el) {
        el = doc.createElement('style');
        el.id = id;
        doc.head.appendChild(el);
      }
      if (el.textContent !== cssText) {
        el.textContent = cssText;
      }
    }

    function removeStyleTag(doc, id) {
      const el = doc?.getElementById?.(id);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    function getOptionalService(ctx, name) {
      if (!ctx) return undefined;
      if (typeof ctx.get === 'function') {
        try {
          return ctx.get(name);
        } catch {
          return undefined;
        }
      }
      try {
        return ctx[name];
      } catch {
        return undefined;
      }
    }

    function createController(ctx, options) {
      const storage =
        options?.storage ??
        (typeof globalThis !== 'undefined' && globalThis.localStorage
          ? globalThis.localStorage
          : null);
      const doc =
        options?.document ??
        (typeof document !== 'undefined' ? document : null);
      const debounceMs =
        typeof options?.debounceMs === 'number' ? options.debounceMs : DEFAULT_DEBOUNCE_MS;
      const dragCooldownMs =
        typeof options?.dragCooldownMs === 'number' ? options.dragCooldownMs : DRAG_COOLDOWN_MS;
      const nowFn = typeof options?.now === 'function' ? options.now : () => Date.now();

      let settings = readSettings(storage);
      let disposed = false;
      let isDragging = false;
      let dragCooldownUntil = 0;
      let debounceTimer = null;
      let dragTimer = null;
      let workspaceMoving = false;
      let pendingReconcile = false;
      let activeCount = 0;
      let lastPromotedWorkspaces = [];
      let lastPromotedSessions = [];

      const observedActiveAt = new Map();
      const prevLiveIds = new Set();
      let prevMainSessionId;
      const autoExpandedSignature = new Map();

      let uiSessionRef = getOptionalService(ctx, 'uiSession') ?? null;
      let remoteAccessRef = getOptionalService(ctx, 'remoteAccess') ?? null;

      const setUiSession = (nextUiSession) => {
        uiSessionRef = nextUiSession ?? null;
      };

      const setRemoteAccess = (nextRemoteAccess) => {
        remoteAccessRef = nextRemoteAccess ?? null;
      };

      const canReorderWorkspace = (workspaceId) => {
        try {
          const remoteAccess = remoteAccessRef ?? getOptionalService(ctx, 'remoteAccess');
          const access = remoteAccess?.source?.('workspace', workspaceId, 'workspace/insertBefore');
          if (access && typeof access.getSnapshot === 'function') {
            return access.getSnapshot() !== false;
          }
        } catch {
          // If remoteAccess is absent, assume permitted.
        }
        return true;
      };

      const getStatuses = () => {
        try {
          const uiSession = uiSessionRef ?? getOptionalService(ctx, 'uiSession');
          return uiSession?.sessionStatus?.getSnapshot?.() ?? new Map();
        } catch {
          return new Map();
        }
      };

      const updateObservedActivity = (list, statuses) => {
        const now = nowFn();
        const byId = list?.byId ?? {};
        const mainId = getMainSessionId(list);
        if (mainId && mainId !== prevMainSessionId) {
          if (settings.priorityMode !== 'runningOnly') {
            observedActiveAt.set(mainId, now);
          }
          prevMainSessionId = mainId;
        }
        const currentLive = new Set();
        for (const summary of Object.values(byId)) {
          if (!summary?.id || summary.origin === 'subagent') continue;
          const status = statuses?.get?.(summary.id);
          const pending = VALID_PENDING_KINDS.has(status?.pendingInteraction?.kind);
          const running = (status?.running ?? summary.running) === true;
          const subagents = countRunningSubagents(list, summary.id, statuses) > 0;
          if (running || subagents || pending) {
            currentLive.add(summary.id);
            if (!prevLiveIds.has(summary.id)) {
              observedActiveAt.set(summary.id, now);
            }
          }
        }
        prevLiveIds.clear();
        for (const id of currentLive) prevLiveIds.add(id);

        // Trim stale entries for deleted sessions.
        if (observedActiveAt.size > 200) {
          for (const key of observedActiveAt.keys()) {
            if (!byId[key]) observedActiveAt.delete(key);
          }
        }
      };

      const maybeAutoExpand = (workspaces, activeMap, viewStore) => {
        if (!settings.enabled || !settings.autoExpandActive || !viewStore?.actions?.setGroupExpanded) {
          return;
        }
        const viewState = viewStore.getSnapshot?.();
        if (!viewState || viewState.groupBy === 'flat') return;
        const expansion = viewState.groupExpansion ?? {};
        const nestWorkspaces = viewState.groupBy === 'workspace-tree';
        const parentMap = nestWorkspaces ? buildWorkspaceParentMap(workspaces) : new Map();

        for (const ws of workspaces) {
          const activeIds = (ws.sessionIds ?? []).filter((id) => activeMap.has(id));
          if (activeIds.length === 0) {
            autoExpandedSignature.delete(ws.workspaceId);
            continue;
          }
          const sig = activeIds.sort().join(',');
          if (autoExpandedSignature.get(ws.workspaceId) === sig) continue;
          autoExpandedSignature.set(ws.workspaceId, sig);

          if (expansion[ws.workspaceId] === false) {
            viewStore.actions.setGroupExpanded(ws.workspaceId, true);
          }
          if (nestWorkspaces) {
            let ancestor = parentMap.get(ws.workspaceId);
            const guard = new Set([ws.workspaceId]);
            while (ancestor !== undefined && !guard.has(ancestor)) {
              guard.add(ancestor);
              if (expansion[ancestor] === false) {
                viewStore.actions.setGroupExpanded(ancestor, true);
              }
              ancestor = parentMap.get(ancestor);
            }
          }
        }
      };

      const reconcileNow = async () => {
        if (disposed) return;

        if (!settings.enabled) {
          activeCount = 0;
          lastPromotedWorkspaces = [];
          lastPromotedSessions = [];
          ensureStyleTag(doc, ORDER_STYLE_ID, '');
          return;
        }

        const sessionList = ctx?.sessions?.list?.getSnapshot?.();
        const workspaceSnap = ctx?.workspaces?.list?.getSnapshot?.();
        if (!sessionList || !workspaceSnap) return;

        const statuses = getStatuses();
        updateObservedActivity(sessionList, statuses);

        const { activeMap, activeList, mainSessionId, archivedSet } = computeActiveSessions(
          sessionList,
          workspaceSnap,
          statuses,
          settings,
          observedActiveAt,
        );

        const nextActiveCount = activeList.length;
        const nextSessions = activeList.map((item) => item.sessionId);

        const currentBlankId =
          mainSessionId && sessionList.byId?.[mainSessionId]?.blank === true
            ? mainSessionId
            : undefined;

        const workspaces = Array.isArray(workspaceSnap.items) ? workspaceSnap.items : [];
        const viewStore = getWorkspaceViewStore(ctx);
        const viewState = viewStore?.getSnapshot?.();
        const nestWorkspaces = viewState?.groupBy === 'workspace-tree';

        // 1. Update session ordering CSS (immediate visual promotion in both Updated & Manual modes).
        const floatUngrouped =
          settings.sortWorkspaces && hasActiveUngroupedSession(sessionList, workspaces, activeMap);
        const css = buildSidebarOrderCss({
          settings,
          activeList,
          pinnedSessionIds: workspaceSnap.pinnedSessionIds,
          archivedSet,
          currentBlankId,
          floatUngrouped,
          isDragging,
        });
        ensureStyleTag(doc, ORDER_STYLE_ID, css);

        // 2. Sync manual-mode session order natively into DSH's view store when active.
        const ready =
          sessionList.phase === 'ready' &&
          workspaceSnap.phase === 'ready' &&
          workspaceSnap.state !== 'loading';

        if (ready && !isDragging && nowFn() >= dragCooldownUntil) {
          const manualUpdates = computeManualOrderUpdates({
            settings,
            viewState,
            workspaces,
            list: sessionList,
            activeList,
            pinnedSessionIds: workspaceSnap.pinnedSessionIds,
            archivedSet,
            currentBlankId,
          });
          if (manualUpdates && typeof viewStore?.actions?.syncSessionOrders === 'function') {
            try {
              viewStore.actions.syncSessionOrders(manualUpdates);
            } catch {
              // Ignore transient store race during reload.
            }
          }

          // 3. Auto-expand collapsed workspace once per active-session change.
          maybeAutoExpand(workspaces, activeMap, viewStore);
        }

        // 4. Native Host-backed workspace promotion via ctx.workspaces.insertBefore.
        const promotedWorkspaces = settings.sortWorkspaces
          ? computePromotedWorkspaceOrder(workspaces, activeMap, { nestWorkspaces })
          : [];

        activeCount = nextActiveCount;
        lastPromotedSessions = nextSessions;
        lastPromotedWorkspaces = promotedWorkspaces;

        if (
          !ready ||
          !settings.sortWorkspaces ||
          isDragging ||
          nowFn() < dragCooldownUntil ||
          promotedWorkspaces.length === 0 ||
          typeof ctx?.workspaces?.insertBefore !== 'function'
        ) {
          return;
        }

        const currentWsIds = workspaces.map((ws) => ws.workspaceId);
        const moves = planInsertBeforeMoves(currentWsIds, promotedWorkspaces).filter((move) =>
          canReorderWorkspace(move.workspaceId),
        );
        if (moves.length === 0) return;

        if (workspaceMoving) {
          pendingReconcile = true;
          return;
        }

        workspaceMoving = true;
        try {
          for (const move of moves) {
            if (disposed || isDragging || !settings.enabled || !settings.sortWorkspaces) break;
            await ctx.workspaces.insertBefore(move.workspaceId, move.beforeWorkspaceId);
          }
        } catch (error) {
          if (typeof console !== 'undefined' && typeof console.warn === 'function') {
            console.warn('[dsh-active-top] workspace reorder skipped:', error);
          }
        } finally {
          workspaceMoving = false;
          if (pendingReconcile && !disposed) {
            pendingReconcile = false;
            scheduleReconcile();
          }
        }
      };

      const scheduleReconcile = (immediate = false) => {
        if (disposed) return;
        if (debounceTimer !== null) {
          clearTimeout(debounceTimer);
          debounceTimer = null;
        }
        if (immediate || debounceMs <= 0) {
          void reconcileNow();
          return;
        }
        debounceTimer = setTimeout(() => {
          debounceTimer = null;
          void reconcileNow();
        }, debounceMs);
      };

      const handleDragStart = (event) => {
        const target = event?.target;
        if (target && typeof target.closest === 'function' && !target.closest('[data-sidebar-list-area]')) {
          return;
        }
        isDragging = true;
        ensureStyleTag(doc, ORDER_STYLE_ID, '');
      };

      const handleDragEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        dragCooldownUntil = nowFn() + dragCooldownMs;
        if (dragTimer !== null) clearTimeout(dragTimer);
        dragTimer = setTimeout(() => {
          dragTimer = null;
          scheduleReconcile(true);
        }, dragCooldownMs + 20);
      };

      const updateSettings = (patch) => {
        const next = sanitizeSettings({ ...settings, ...(patch ?? {}) });
        settings = next;
        writeSettings(storage, next);
        scheduleReconcile(true);
        return settings;
      };

      const resetSettings = () => updateSettings(DEFAULT_SETTINGS);

      const getState = () => ({
        settings: { ...settings },
        activeCount,
        promotedWorkspaces: [...lastPromotedWorkspaces],
        promotedSessions: [...lastPromotedSessions],
        isDragging,
      });

      const dispose = () => {
        disposed = true;
        if (debounceTimer !== null) {
          clearTimeout(debounceTimer);
          debounceTimer = null;
        }
        if (dragTimer !== null) {
          clearTimeout(dragTimer);
          dragTimer = null;
        }
        removeStyleTag(doc, ORDER_STYLE_ID);
      };

      return {
        getSettings: () => ({ ...settings }),
        updateSettings,
        resetSettings,
        getState,
        setUiSession,
        setRemoteAccess,
        scheduleReconcile,
        reconcileNow,
        handleDragStart,
        handleDragEnd,
        dispose,
      };
    }

    const inject = ['sessions', 'workspaces', 'slots'];

    function apply(ctx) {
      const controller = createController(ctx);

      ctx.effect(() => {
        if (typeof document !== 'undefined') {
          document.addEventListener('dragstart', controller.handleDragStart, true);
          document.addEventListener('dragend', controller.handleDragEnd, true);
          document.addEventListener('drop', controller.handleDragEnd, true);
        }
        return () => {
          if (typeof document !== 'undefined') {
            document.removeEventListener('dragstart', controller.handleDragStart, true);
            document.removeEventListener('dragend', controller.handleDragEnd, true);
            document.removeEventListener('drop', controller.handleDragEnd, true);
          }
          controller.dispose();
        };
      }, 'dsh-active-top: lifecycle');

      ctx.effect(() => {
        const unsubs = [];
        let trackedViewStore;
        let unsubViewStore;
        const bindViewStore = () => {
          const nextStore = getWorkspaceViewStore(ctx);
          if (nextStore === trackedViewStore) return;
          if (typeof unsubViewStore === 'function') {
            unsubViewStore();
            unsubViewStore = undefined;
          }
          trackedViewStore = nextStore;
          if (typeof nextStore?.subscribe === 'function') {
            unsubViewStore = nextStore.subscribe(() => controller.scheduleReconcile());
          }
        };
        if (typeof ctx.sessions?.list?.subscribe === 'function') {
          unsubs.push(ctx.sessions.list.subscribe(() => controller.scheduleReconcile()));
        }
        if (typeof ctx.workspaces?.list?.subscribe === 'function') {
          unsubs.push(ctx.workspaces.list.subscribe(() => controller.scheduleReconcile()));
        }
        if (typeof ctx.slots?.subscribe === 'function') {
          unsubs.push(
            ctx.slots.subscribe('sidebar.workspaces', () => {
              bindViewStore();
              controller.scheduleReconcile();
            }),
          );
        }
        bindViewStore();
        controller.scheduleReconcile(true);
        return () => {
          if (typeof unsubViewStore === 'function') unsubViewStore();
          for (const unsub of unsubs) {
            if (typeof unsub === 'function') unsub();
          }
        };
      }, 'dsh-active-top: subscriptions');

      const attachSessionStatus = (scope) => {
        scope.effect(() => {
          controller.setUiSession(scope.uiSession);
          if (typeof scope.uiSession?.sessionStatus?.subscribe !== 'function') {
            return () => {
              controller.setUiSession(null);
            };
          }
          const unsub = scope.uiSession.sessionStatus.subscribe(() => controller.scheduleReconcile());
          controller.scheduleReconcile();
          return () => {
            if (typeof unsub === 'function') unsub();
            controller.setUiSession(null);
          };
        }, 'dsh-active-top: uiSession status');
      };

      const attachRemoteAccess = (scope) => {
        scope.effect(() => {
          controller.setRemoteAccess(scope.remoteAccess);
          return () => {
            controller.setRemoteAccess(null);
          };
        }, 'dsh-active-top: remoteAccess');
      };

      if (typeof ctx.inject === 'function') {
        ctx.inject(['uiSession.sessionStatus'], attachSessionStatus);
        ctx.inject(['remoteAccess'], attachRemoteAccess);
      } else {
        if (getOptionalService(ctx, 'uiSession')) attachSessionStatus(ctx);
        if (getOptionalService(ctx, 'remoteAccess')) attachRemoteAccess(ctx);
      }

      const bridge = {
        id: PLUGIN_ID,
        getSettings: controller.getSettings,
        updateSettings: controller.updateSettings,
        resetSettings: controller.resetSettings,
        getState: controller.getState,
        reconcileNow: controller.reconcileNow,
      };

      ctx.effect(() => {
        if (typeof globalThis !== 'undefined') {
          globalThis.__DSH_ACTIVE_TOP__ = bridge;
        }
        return () => {
          if (typeof globalThis !== 'undefined' && globalThis.__DSH_ACTIVE_TOP__ === bridge) {
            delete globalThis.__DSH_ACTIVE_TOP__;
          }
        };
      }, 'dsh-active-top: bridge');
    }

    return {
      inject,
      apply,
      PLUGIN_ID,
      STORAGE_KEY,
      DEFAULT_SETTINGS,
      PRIORITY_MODES,
      sanitizeSettings,
      normalizeFolderPath,
      owningParentFolder,
      buildWorkspaceParentMap,
      getMainSessionId,
      countRunningSubagents,
      classifySessionActivity,
      computeActiveSessions,
      computePromotedWorkspaceOrder,
      planInsertBeforeMoves,
      buildSidebarOrderCss,
      computeManualOrderUpdates,
      hasActiveUngroupedSession,
      createController,
    };
  },
});
