const ADDRESS_PREFIX = 'dsh-resource://sidequestion/session/';
const TAB_KIND = 'dshSideQuestion';
const CONVERSATION_SLOT = 'side-question.conversation';

function ChatView({ renderSlot }: any) {
  return <>{renderSlot('conversation.session', { view: 'chat' })}</>;
}

export function sideQuestionAddress(sessionId: string): string {
  return `${ADDRESS_PREFIX}${encodeURIComponent(sessionId)}`;
}

function parseSideQuestionAddress(address: string): string | undefined {
  if (!address.startsWith(ADDRESS_PREFIX)) return undefined;
  try {
    const sessionId = decodeURIComponent(address.slice(ADDRESS_PREFIX.length));
    return sessionId && !/[/?#]/u.test(sessionId) ? sessionId : undefined;
  } catch {
    return undefined;
  }
}

export function registerSideQuestionResources(ctx: any, t: (key: string) => string): () => void {
  const disposeProvider = ctx.resources.register({
    protocol: 'sidequestion',
    async *open(address: string, { signal }: { signal: AbortSignal }) {
      const sessionId = parseSideQuestionAddress(address);
      if (!sessionId) {
        yield { ok: false, error: new Error('Invalid side-question resource address') };
        return;
      }
      if (signal.aborted) return;
      const reference = ctx.sessions.retain(sessionId, {
        source: 'sideQuestionTab',
        facets: { conversation: true },
        signal,
      });
      try {
        yield { ok: true, value: reference };
        await new Promise<void>((resolve) => {
          if (signal.aborted) resolve();
          else signal.addEventListener('abort', () => resolve(), { once: true });
        });
      } finally {
        reference.release();
      }
    },
  });
  const disposeTab = ctx.sidebarRightTabs.register({
    id: 'dsh-side-question',
    kind: TAB_KIND,
    patterns: [`${ADDRESS_PREFIX}**`],
    canOpen: (address: string) => parseSideQuestionAddress(address) !== undefined,
    title: () => t('tab.title'),
  });
  const disposeBody = ctx.slots.inject('sidebar.right.pane.tab', () =>
    ctx.slots.register(
      {
        name: 'sidebar.right.pane.tab',
        key: 'dsh-side-question',
        locale: 'dsh-side-question',
        children: { [CONVERSATION_SLOT]: { kind: 'single', scope: 'session' } },
      },
      SideQuestionTab,
    ),
  );
  const disposeConversation = ctx.slots.inject(CONVERSATION_SLOT, () =>
    ctx.slots.register({ name: CONVERSATION_SLOT }, SideQuestionConversation),
  );
  return () => {
    disposeConversation();
    disposeBody();
    disposeTab();
    disposeProvider();
  };
}

export function SideQuestionTab({
  useResource, useTabInfo, SessionProvider, renderSlot, t,
}: any) {
  const { tab } = useTabInfo();
  const resource = useResource(tab.contentId);
  if (resource.value === undefined) {
    return <div role={resource.status === 'failed' ? 'alert' : 'status'}>{t(resource.status === 'failed' ? 'state.error' : 'state.loading')}</div>;
  }
  return <SessionProvider session={resource.value}>{renderSlot(CONVERSATION_SLOT, {})}</SessionProvider>;
}

const ignoreWorkspacePick = () => Promise.resolve();

export function SideQuestionConversation({ renderFactorySlot }: any) {
  return renderFactorySlot('conversation.content', {
    variant: 'embedded',
    phase: 'active',
    hero: false,
    onWorkspaceSelected: ignoreWorkspacePick,
  }, { slots: { views: ChatView } });
}
