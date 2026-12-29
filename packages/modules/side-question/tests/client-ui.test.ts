import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  apply,
  buildHiddenRowsCss,
  inject,
  PLUGIN_ID,
  resolveParentWorkspaceId,
  type ClientContext,
  type WorkspacesServiceLike,
} from '../src/client/index.js';
import { SideQuestionSelectionAction } from '../src/client/SelectionAction.js';

describe('client/ui & native right-sidebar integration', () => {
  it('uses native selection actions and an independent right-sidebar tab', () => {
    expect(inject).not.toContain('dshSidebarChat');
    expect(inject).toContain('sessions');
    expect(inject).toContain('conversation');
    expect(inject).toContain('resources');
    expect(inject).toContain('sidebarRightTabs');
  });

  it('renders Side Question as a secondary action without replacing native Quote', () => {
    const html = renderToStaticMarkup(
      createElement(SideQuestionSelectionAction, {
        sessionId: 'parent-1',
        dismiss: () => {},
        readText: () => 'React',
        clearSelection: () => {},
        onSideQuestion: () => {},
        t: () => 'Side Question',
      }),
    );

    expect(html).toContain('Side Question');
  });

  it('resolves parent workspaceId and builds CSS rules to hide active side-question rows', () => {
    const workspaces: WorkspacesServiceLike = {
      list: {
        getSnapshot: () => ({
          items: [
            { workspaceId: 'ws-alpha', path: 'D:\\workspace\\demo\\', sessionIds: ['parent-1'] },
            { workspaceId: 'ws-beta', path: 'D:/workspace/other', sessionIds: ['other-1'] },
          ],
          archivedSessionIds: [],
          phase: 'ready',
        }),
      },
    };

    expect(resolveParentWorkspaceId('parent-1', 'D:/workspace/other', workspaces)).toBe('ws-alpha');
    expect(resolveParentWorkspaceId('unlisted-session', 'd:/workspace/demo', workspaces)).toBe('ws-alpha');
    expect(resolveParentWorkspaceId('unknown', 'D:/no-match', workspaces)).toBeUndefined();
    expect(buildHiddenRowsCss(['side-1', 'side-2'])).toBe(
      '[data-row-key="session:side-1"] { display: none !important; }\n[data-row-key="session:side-2"] { display: none !important; }',
    );
  });

  it('creates a workspace-attached session, opens it via native sidequestion right-sidebar tab, inserts native quote chip, and auto-archives non-blank sessions on tab close', async () => {
    let createdCount = 0;
    const createCalls: unknown[] = [];
    const sidebarOpens: unknown[] = [];
    const insertedQuotes: Array<{ scope: unknown; text: string }> = [];
    const focusCalls: unknown[] = [];
    const rpcCalls: unknown[] = [];
    const archiveCalls: Array<{ id: string; options?: { stopActivity?: boolean } }> = [];
    const archivedSessionIds: string[] = [];
    const workspaceListeners = new Set<() => void>();
    const retainState = new Map<string, { referenceCount: number; retainedBy: Record<string, number> }>();
    const retainListeners = new Map<string, Set<() => void>>();
    const sessionSummaries: Record<string, { cwd?: string; blank?: boolean; running?: boolean }> = {
      'parent-1': { cwd: 'D:/workspace/demo', blank: false },
      'side-1': { cwd: 'D:/workspace/demo', blank: false, running: false },
      'side-2': { cwd: 'D:/workspace/demo', blank: true, running: false },
    };
    let actionInject: ((sessionId: string) => { onSideQuestion?: (q: string, ex?: string) => void }) | undefined;

    const notifyRetain = (id: string) => {
      for (const fn of retainListeners.get(id) ?? []) fn();
    };
    const notifyWorkspaces = () => {
      for (const fn of workspaceListeners) fn();
    };

    const ctx: ClientContext & { workspaces: WorkspacesServiceLike } = {
      get: () => undefined,
      locale: {
        register: () => () => {},
        bind: () => (key) => (key === 'tab.title' ? 'Side Question' : key),
      },
      workspaces: {
        list: {
          getSnapshot: () => ({
            items: [{ workspaceId: 'ws-demo', path: 'D:/workspace/demo', sessionIds: ['parent-1'] }],
            archivedSessionIds: [...archivedSessionIds],
            phase: 'ready',
          }),
          subscribe(listener) {
            workspaceListeners.add(listener);
            return () => workspaceListeners.delete(listener);
          },
        },
        async archiveSession(sessionId, options) {
          archiveCalls.push({ id: sessionId, options });
          if (!archivedSessionIds.includes(sessionId)) {
            archivedSessionIds.push(sessionId);
            notifyWorkspaces();
          }
        },
      },
      sessions: {
        list: {
          getSnapshot: () => ({
            byId: sessionSummaries,
          }),
        },
        async create(opts) {
          createCalls.push(opts);
          createdCount += 1;
          return `side-${createdCount}`;
        },
        retain(target, options) {
          const cur = retainState.get(target) ?? { referenceCount: 0, retainedBy: {} };
          cur.referenceCount += 1;
          cur.retainedBy[options.source] = (cur.retainedBy[options.source] ?? 0) + 1;
          retainState.set(target, cur);
          notifyRetain(target);
          return {
            sessionId: target,
            binding: { ctx: { scopeSessionId: target } },
            release() {
              cur.referenceCount = Math.max(0, cur.referenceCount - 1);
              cur.retainedBy[options.source] = Math.max(0, (cur.retainedBy[options.source] ?? 1) - 1);
              notifyRetain(target);
            },
          };
        },
        retainInfo(id) {
          return {
            getSnapshot: () => retainState.get(id) ?? { referenceCount: 0, retainedBy: {} },
            subscribe(listener) {
              let set = retainListeners.get(id);
              if (!set) {
                set = new Set();
                retainListeners.set(id, set);
              }
              set.add(listener);
              return () => set!.delete(listener);
            },
          };
        },
        scope(id) {
          return { scopeSessionId: id };
        },
      },
      conversation: {
        input: {
          for(actx) {
            return {
              insertQuote(text) {
                insertedQuotes.push({ scope: actx, text });
                return true;
              },
              focus() {
                focusCalls.push(actx);
              },
            };
          },
        },
      },
      connection: {
        rpc: {
          call: vi.fn(async (_path, _method, input) => {
            rpcCalls.push(input);
            return { ok: true, value: { attached: true, inheritedModel: false } };
          }),
        },
      },
      slots: {
        inject: (_name, register) => register(),
        register(def) {
          if (def.name === 'conversation.chat.selection-actions' && def.id === 'side-question.selection') {
            actionInject = def.inject as typeof actionInject;
          }
          return () => {};
        },
      },
      resources: { register: () => () => {} },
      sidebarRightTabs: { register: () => () => {} },
      sidebarRight: {
        openResource(address, options) {
          sidebarOpens.push({ address, options });
          const sessionId = decodeURIComponent(address.slice('dsh-resource://sidequestion/session/'.length));
          const cur = retainState.get(sessionId) ?? { referenceCount: 0, retainedBy: {} };
          cur.referenceCount += 1;
          cur.retainedBy.sideQuestionTab = 1;
          retainState.set(sessionId, cur);
          notifyRetain(sessionId);
        },
      },
      effect(fn) {
        fn();
      },
      inject(services, callback) {
        if (services.includes('workspaces')) callback(ctx);
      },
    };

    // The Cordis parent context rejects direct reads of undeclared services.
    apply(new Proxy(ctx, {
      get(target, property, receiver) {
        if (property === 'workspaces' || property === 'remote') {
          throw new Error(`cannot get property "${property}" without inject`);
        }
        return Reflect.get(target, property, receiver);
      },
    }));
    expect(PLUGIN_ID).toBe('dsh-side-question');
    expect(actionInject).toBeDefined();

    // 1. First side-question click attaches to parent's workspaceId (never creating Ungrouped)
    actionInject!('parent-1').onSideQuestion!('first quote', 'first excerpt');
    await new Promise((r) => setTimeout(r, 30));

    expect(createCalls).toEqual([{ workspaceId: 'ws-demo' }]);
    expect(sidebarOpens).toEqual([
      { address: 'dsh-resource://sidequestion/session/side-1', options: { kind: 'dshSideQuestion', preferNewPane: false } },
    ]);
    expect(insertedQuotes).toEqual([{ scope: { scopeSessionId: 'side-1' }, text: 'first quote' }]);
    expect(focusCalls.length).toBeGreaterThanOrEqual(1);
    expect(rpcCalls).toHaveLength(1);
    expect(retainState.get('side-1')?.retainedBy.sideQuestion).toBe(0);
    expect(retainState.get('side-1')?.retainedBy.sideQuestionTab).toBe(1);
    expect(archiveCalls).toHaveLength(0);

    // 2. Second click while sidebar tab is still open reuses side-1 and appends a second native quote chip
    actionInject!('parent-1').onSideQuestion!('second quote', 'second excerpt');
    await new Promise((r) => setTimeout(r, 30));

    expect(createCalls).toHaveLength(1);
    expect(insertedQuotes).toHaveLength(2);
    expect(insertedQuotes[1]).toEqual({ scope: { scopeSessionId: 'side-1' }, text: 'second quote' });

    // 3. Closing the non-blank sidebar tab triggers auto-archive with stopActivity: true
    retainState.set('side-1', { referenceCount: 0, retainedBy: { sideQuestionTab: 0, sideQuestion: 0 } });
    notifyRetain('side-1');
    await new Promise((r) => setTimeout(r, 40));

    expect(archiveCalls).toEqual([{ id: 'side-1', options: { stopActivity: true } }]);

    // 4. Next click creates a fresh side-2 session; closing it while still blank skips archiveSession
    actionInject!('parent-1').onSideQuestion!('fresh quote', 'fresh excerpt');
    await new Promise((r) => setTimeout(r, 30));

    expect(createCalls).toHaveLength(2);
    expect(sidebarOpens.at(-1)).toMatchObject({ address: 'dsh-resource://sidequestion/session/side-2' });
    expect(insertedQuotes.at(-1)).toEqual({ scope: { scopeSessionId: 'side-2' }, text: 'fresh quote' });

    retainState.set('side-2', { referenceCount: 0, retainedBy: { sideQuestionTab: 0, sideQuestion: 0 } });
    notifyRetain('side-2');
    await new Promise((r) => setTimeout(r, 40));

    expect(archiveCalls).toHaveLength(1);
  });
});
