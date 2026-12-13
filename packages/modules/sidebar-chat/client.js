window.__ModuleLoader__.load({
  id: '@ddnoodles/dsh-sidebar-chat',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const Fragment = React.Fragment;

    const PLUGIN_ID = 'dsh-sidebar-chat';
    const TAB_KIND = 'dshSidebarChat';
    const RESOURCE_PROTOCOL = 'sidebarchat';
    const ADDRESS_PREFIX = 'dsh-resource://sidebarchat/session/';
    const CONVERSATION_SLOT = 'dsh-sidebar-chat.conversation';
    const NS = 'dsh-sidebar-chat';
    const STYLE_TAG_ID = 'dsh-sidebar-chat/styles';

    const CSS = [
      '.dsc-root{width:100%;min-width:0;height:100%;min-height:0;display:flex;position:relative;}',
      '.dsc-root.dsc-readonly [data-composer-seat]{display:none !important;}',
      '.dsc-root.dsc-readonly [data-conversation-region="composer"]{display:none !important;}',
      '.dsc-root.dsc-readonly [data-conversation-scroll]{padding-bottom:16px;}',
      '.dsc-root.dsc-interactive [data-conversation-content]{width:100%;height:100%;min-height:0;}',
      '.dsc-empty{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:24px;color:var(--dsw-alias-label-secondary,#888);font-size:13px;text-align:center;}',
    ].join('\n');

    const LOCALES = {
      zh: {
        'tab.fallback': '侧边栏对话',
        'state.loading': '正在加载对话…',
        'state.error': '无法加载该会话',
      },
      en: {
        'tab.fallback': 'Sidebar Chat',
        'state.loading': 'Loading conversation…',
        'state.error': 'Unable to load this session',
      },
      ja: {
        'tab.fallback': 'サイドバーチャット',
        'state.loading': '会話を読み込み中…',
        'state.error': 'このセッションを読み込めませんでした',
      },
      de: {
        'tab.fallback': 'Seitenleisten-Chat',
        'state.loading': 'Unterhaltung wird geladen…',
        'state.error': 'Diese Sitzung konnte nicht geladen werden',
      },
      es: {
        'tab.fallback': 'Chat lateral',
        'state.loading': 'Cargando conversación…',
        'state.error': 'No se pudo cargar esta sesión',
      },
      fr: {
        'tab.fallback': 'Chat latéral',
        'state.loading': 'Chargement de la conversation…',
        'state.error': 'Impossible de charger cette session',
      },
      pt: {
        'tab.fallback': 'Chat lateral',
        'state.loading': 'Carregando conversa…',
        'state.error': 'Não foi possível carregar esta sessão',
      },
      ru: {
        'tab.fallback': 'Боковой чат',
        'state.loading': 'Загрузка диалога…',
        'state.error': 'Не удалось загрузить эту сессию',
      },
    };

    const VALID_MODES = new Set(['one-shot', 'continuable', 'unknown']);
    const CORDIS_ORIGINAL = Symbol.for('cordis.original');

    function unwrapCordisService(service) {
      if (!service || (typeof service !== 'object' && typeof service !== 'function')) {
        return service;
      }
      try {
        return service[CORDIS_ORIGINAL] ?? service;
      } catch {
        return service;
      }
    }

    function resolveSubagentTarget(target, sessions) {
      if (target && typeof target === 'object') {
        const childSessionId =
          typeof target.childSessionId === 'string' ? target.childSessionId.trim() : '';
        const parentSessionId =
          typeof target.parentSessionId === 'string' ? target.parentSessionId.trim() : '';
        if (childSessionId && parentSessionId) {
          return {
            sessionId: childSessionId,
            parentSessionId,
            mode: VALID_MODES.has(target.mode) ? target.mode : 'unknown',
          };
        }
        return undefined;
      }

      if (typeof target !== 'string') return undefined;
      const sessionId = target.trim();
      if (!sessionId) return undefined;

      if (typeof sessions?.subagentAddress === 'function') {
        const resolved = sessions.subagentAddress(sessionId);
        const childSessionId =
          typeof resolved?.childSessionId === 'string' ? resolved.childSessionId.trim() : '';
        const parentSessionId =
          typeof resolved?.parentSessionId === 'string' ? resolved.parentSessionId.trim() : '';
        if (childSessionId && parentSessionId) {
          return {
            sessionId: childSessionId,
            parentSessionId,
            mode: VALID_MODES.has(resolved.mode) ? resolved.mode : 'unknown',
          };
        }
      }

      const snapshot = sessions?.list?.getSnapshot?.();
      if (!snapshot) return undefined;

      const summary = snapshot.byId?.[sessionId];
      if (
        summary?.origin === 'subagent' &&
        typeof summary.parentId === 'string' &&
        summary.parentId.trim()
      ) {
        const parentSessionId = summary.parentId.trim();
        const catalogEntry = snapshot.projectionsBySession?.[parentSessionId]?.values?.subagentCatalog?.find(
          (entry) => entry?.id === sessionId,
        );
        const mode =
          catalogEntry?.mode && VALID_MODES.has(catalogEntry.mode) ? catalogEntry.mode : 'unknown';
        return {
          sessionId,
          parentSessionId,
          mode,
        };
      }

      const projections = snapshot.projectionsBySession;
      if (projections && typeof projections === 'object') {
        for (const [parentId, proj] of Object.entries(projections)) {
          const entry = proj?.values?.subagentCatalog?.find((item) => item?.id === sessionId);
          if (entry && entry.mode !== 'external') {
            return {
              sessionId,
              parentSessionId: parentId,
              mode: VALID_MODES.has(entry.mode) ? entry.mode : 'unknown',
            };
          }
        }
      }

      return undefined;
    }

    function resolveSessionTitle(sessions, sessionId, parentSessionId) {
      const snapshot = sessions?.list?.getSnapshot?.();
      if (!snapshot) return undefined;
      if (parentSessionId) {
        const entry = snapshot.projectionsBySession?.[parentSessionId]?.values?.subagentCatalog?.find(
          (item) => item?.id === sessionId,
        );
        if (typeof entry?.label === 'string' && entry.label.trim()) {
          return entry.label.trim();
        }
      }
      const summary = snapshot.byId?.[sessionId];
      if (
        typeof summary?.projectionValues?.subagent?.label === 'string' &&
        summary.projectionValues.subagent.label.trim()
      ) {
        return summary.projectionValues.subagent.label.trim();
      }
      if (typeof summary?.title === 'string' && summary.title.trim()) {
        return summary.title.trim();
      }
      return undefined;
    }

    function patchOpenSession(uiWorkspace, sessions, openInSidebar) {
      const targetService = unwrapCordisService(uiWorkspace);
      if (!targetService || typeof targetService.openSession !== 'function') {
        return undefined;
      }
      const hadOwn = Object.prototype.hasOwnProperty.call(targetService, 'openSession');
      const ownDescriptor = hadOwn
        ? Object.getOwnPropertyDescriptor(targetService, 'openSession')
        : undefined;
      const originalOpenSession = targetService.openSession;

      function interceptedOpenSession(target) {
        const subagent = resolveSubagentTarget(target, sessions);
        if (subagent) {
          try {
            const title = resolveSessionTitle(
              sessions,
              subagent.sessionId,
              subagent.parentSessionId,
            );
            openInSidebar({
              sessionId: subagent.sessionId,
              parentSessionId: subagent.parentSessionId,
              mode: subagent.mode,
              ...(title ? { title } : {}),
              preferNewPane: false,
            });
            return;
          } catch {
            // Fall back to native navigation if no sidebar host session is mounted.
          }
        }
        return originalOpenSession.call(this, target);
      }

      targetService.openSession = interceptedOpenSession;

      return () => {
        if (targetService.openSession !== interceptedOpenSession) return;
        if (hadOwn && ownDescriptor) {
          Object.defineProperty(targetService, 'openSession', ownDescriptor);
        } else {
          delete targetService.openSession;
        }
      };
    }

    function buildSidebarChatAddress(options) {
      const sessionId = typeof options?.sessionId === 'string' ? options.sessionId.trim() : '';
      if (!sessionId) throw new Error('dsh-sidebar-chat: sessionId is required');
      const query = new URLSearchParams();
      if (typeof options.parentSessionId === 'string' && options.parentSessionId.trim()) {
        query.set('parent', options.parentSessionId.trim());
        const mode = VALID_MODES.has(options.mode) ? options.mode : 'unknown';
        query.set('mode', mode);
      }
      if (typeof options.title === 'string' && options.title.trim()) {
        query.set('title', options.title.trim());
      }
      if (options.interactive === true) {
        query.set('interactive', '1');
      }
      const qs = query.toString();
      return `${ADDRESS_PREFIX}${encodeURIComponent(sessionId)}${qs ? `?${qs}` : ''}`;
    }

    function parseSidebarChatAddress(value) {
      if (typeof value !== 'string' || !value) return undefined;
      let url;
      try {
        url = new URL(value);
      } catch {
        return undefined;
      }
      if (url.protocol !== 'dsh-resource:' || url.hostname.toLowerCase() !== RESOURCE_PROTOCOL) {
        return undefined;
      }
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length !== 2 || parts[0] !== 'session') return undefined;
      let sessionId;
      try {
        sessionId = decodeURIComponent(parts[1]);
      } catch {
        return undefined;
      }
      if (!sessionId) return undefined;
      const parentSessionId = url.searchParams.get('parent') || undefined;
      const rawMode = url.searchParams.get('mode') || 'unknown';
      const mode = VALID_MODES.has(rawMode) ? rawMode : 'unknown';
      const title = url.searchParams.get('title') || undefined;
      const rawInteractive = url.searchParams.get('interactive');
      const interactive = rawInteractive === '1' || rawInteractive === 'true';
      return {
        sessionId,
        ...(parentSessionId ? { parentSessionId, mode } : {}),
        ...(title ? { title } : {}),
        ...(interactive ? { interactive: true } : {}),
      };
    }

    function waitForAbort(signal) {
      if (!signal || signal.aborted) return Promise.resolve();
      return new Promise((resolve) => {
        signal.addEventListener('abort', () => resolve(), { once: true });
      });
    }

    function createResourceProvider(sessions) {
      return {
        protocol: RESOURCE_PROTOCOL,
        async *open(resourceAddress, { signal }) {
          const parsed = parseSidebarChatAddress(resourceAddress);
          if (!parsed) {
            throw new Error(`dsh-sidebar-chat: invalid resource address "${resourceAddress}"`);
          }
          if (signal?.aborted) return;
          const target = parsed.parentSessionId
            ? {
                parentSessionId: parsed.parentSessionId,
                childSessionId: parsed.sessionId,
                mode: parsed.mode || 'unknown',
              }
            : parsed.sessionId;
          const reference = sessions.retain(target, {
            source: 'sidebarChat',
            facets: { conversation: true },
            signal,
          });
          try {
            yield {
              ok: true,
              value: {
                parsed,
                reference,
              },
            };
            await waitForAbort(signal);
          } finally {
            reference.release();
          }
        },
      };
    }

    function FixedChatConversationView(props) {
      return h(Fragment, null, props.renderSlot('conversation.session', { view: 'chat' }));
    }

    function SidebarConversationPanel(props) {
      const { sessionId, interactive, useSession, useConversation, useSessions, renderFactorySlot } = props;
      const session = useSession((value) => value);
      const conversation = useConversation((value) => value);
      const summaryBlank = useSessions((state) => state.byId[sessionId]?.blank);
      const activeCount = conversation?.activeTargets?.size ?? 0;
      const shellPhase =
        activeCount > 0 || (!session?.blank && !session?.awaitingFirstTurn) || session?.running
          ? 'active'
          : session?.promptAttempted
            ? 'engaging'
            : 'blank';
      const settling =
        shellPhase === 'blank' && session?.openState === 'loading' && summaryBlank !== true;
      const hero =
        interactive !== true &&
        shellPhase === 'blank' &&
        (session?.openState === 'open' || summaryBlank === true);
      return renderFactorySlot(
        'conversation.content',
        {
          variant: 'embedded',
          phase: settling ? 'settling' : hero ? 'hero' : 'active',
          hero,
        },
        {
          slots: { views: FixedChatConversationView },
        },
      );
    }

    function SidebarChatTab(props) {
      const { useResource, useTabInfo, SessionProvider, renderSlot, t } = props;
      const { tab } = useTabInfo();
      const resource = useResource(tab.contentId);
      const value = resource?.value;
      const interactive =
        value?.parsed?.interactive === true ||
        parseSidebarChatAddress(tab.contentId)?.interactive === true;
      const rootClass = interactive ? 'dsc-root dsc-interactive' : 'dsc-root dsc-readonly';
      const modeAttr = interactive ? 'interactive' : 'readonly';
      if (resource?.error) {
        const message =
          typeof resource.error === 'string'
            ? resource.error
            : resource.error?.message || t('state.error');
        return h('div', { className: rootClass, 'data-sidebar-chat': modeAttr },
          h('div', { className: 'dsc-empty' }, message));
      }
      return h(
        'div',
        { className: rootClass, 'data-sidebar-chat': modeAttr },
        value === undefined
          ? h('div', { className: 'dsc-empty' }, t('state.loading'))
          : h(
              SessionProvider,
              { session: value.reference },
              renderSlot(CONVERSATION_SLOT, { interactive }),
            ),
      );
    }

    const inject = ['sessions', 'slots', 'locale', 'sidebarRight', 'resources', 'sidebarRightTabs'];

    function apply(ctx) {
      ctx.effect(() => {
        if (typeof document === 'undefined') return undefined;
        let tag = document.querySelector(`style[data-plugin-css=${JSON.stringify(STYLE_TAG_ID)}]`);
        if (tag) return undefined;
        tag = document.createElement('style');
        tag.dataset.plugin = PLUGIN_ID;
        tag.dataset.pluginCss = STYLE_TAG_ID;
        tag.textContent = CSS;
        document.head.appendChild(tag);
        return () => tag.remove();
      }, 'dsh-sidebar-chat: styles');

      ctx.effect(() => ctx.locale.register(NS, LOCALES), 'dsh-sidebar-chat: locale');
      const t = ctx.locale.bind(NS);

      ctx.effect(
        () => ctx.resources.register(createResourceProvider(ctx.sessions)),
        'dsh-sidebar-chat: resource provider',
      );

      ctx.effect(
        () =>
          ctx.sidebarRightTabs.register({
            id: PLUGIN_ID,
            kind: TAB_KIND,
            patterns: [`${ADDRESS_PREFIX}**`],
            priority: 'extension',
            canOpen: (address) => parseSidebarChatAddress(address) !== undefined,
            title: (address) => {
              const parsed = parseSidebarChatAddress(address);
              if (!parsed) return t('tab.fallback');
              if (parsed.title) return parsed.title;
              return (
                resolveSessionTitle(ctx.sessions, parsed.sessionId, parsed.parentSessionId) ||
                parsed.sessionId
              );
            },
          }),
        'dsh-sidebar-chat: sidebar tab type',
      );

      ctx.effect(
        () =>
          ctx.slots.inject('sidebar.right.pane.tab', () =>
            ctx.slots.register(
              {
                name: 'sidebar.right.pane.tab',
                key: PLUGIN_ID,
                locale: NS,
                inject: () => ({ t }),
                children: {
                  [CONVERSATION_SLOT]: {
                    kind: 'single',
                    scope: 'session',
                  },
                },
              },
              SidebarChatTab,
            ),
          ),
        'dsh-sidebar-chat: sidebar tab body',
      );

      ctx.effect(
        () =>
          ctx.slots.inject(CONVERSATION_SLOT, () =>
            ctx.slots.register({ name: CONVERSATION_SLOT }, SidebarConversationPanel),
          ),
        'dsh-sidebar-chat: embedded conversation panel',
      );

      const api = {
        version: '0.1.3',
        kind: TAB_KIND,
        protocol: RESOURCE_PROTOCOL,
        buildAddress: buildSidebarChatAddress,
        parseAddress: parseSidebarChatAddress,
        openSession(options) {
          const address = buildSidebarChatAddress(options);
          ctx.sidebarRight.openResource(address, {
            kind: TAB_KIND,
            preferNewPane: options?.preferNewPane === true,
          });
          return address;
        },
      };

      if (typeof ctx.reflect?.provide === 'function') {
        const disposeService = ctx.reflect.provide('dshSidebarChat', api);
        ctx.effect(() => () => {
          void disposeService();
        }, 'dsh-sidebar-chat: service');
      }

      ctx.effect(() => {
        if (typeof globalThis !== 'undefined') {
          globalThis.__DSH_SIDEBAR_CHAT__ = api;
          globalThis.__DSH_READONLY_CHAT__ = api;
        }
        return () => {
          if (typeof globalThis !== 'undefined') {
            if (globalThis.__DSH_SIDEBAR_CHAT__ === api) delete globalThis.__DSH_SIDEBAR_CHAT__;
            if (globalThis.__DSH_READONLY_CHAT__ === api) delete globalThis.__DSH_READONLY_CHAT__;
          }
        };
      }, 'dsh-sidebar-chat: bridge');

      const installSubagentRedirect = (scope) => {
        scope.effect(
          () => patchOpenSession(scope.uiWorkspace, ctx.sessions, api.openSession),
          'dsh-sidebar-chat: redirect subagent clicks',
        );
      };

      if (typeof ctx.inject === 'function') {
        ctx.inject(['uiWorkspace'], installSubagentRedirect);
      } else if (ctx.uiWorkspace) {
        installSubagentRedirect(ctx);
      }
    }

    return {
      inject,
      apply,
      TAB_KIND,
      RESOURCE_PROTOCOL,
      ADDRESS_PREFIX,
      buildSidebarChatAddress,
      parseSidebarChatAddress,
      resolveSubagentTarget,
      resolveSessionTitle,
      patchOpenSession,
      buildReadonlyChatAddress: buildSidebarChatAddress,
      parseReadonlyChatAddress: parseSidebarChatAddress,
    };
  },
});
