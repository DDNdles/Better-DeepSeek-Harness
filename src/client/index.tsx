import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import {
  IconCheckOutlineRegular, IconChevronLeftOutlineRegular, IconChevronRightOutlineRegular,
  Input, MenuGroup, MenuItemButton, Switch, Tag, observeStickyMenuGroups,
} from '@deepseek-ai/dsh-client-ui-primitives';
import { TextSearchIndex } from '@deepseek-ai/dsh-util-text-search';
import deMeta from '../../locale/de.json' with { type: 'json' };
import enMeta from '../../locale/en.json' with { type: 'json' };
import esMeta from '../../locale/es.json' with { type: 'json' };
import frMeta from '../../locale/fr.json' with { type: 'json' };
import jaMeta from '../../locale/ja.json' with { type: 'json' };
import ptMeta from '../../locale/pt.json' with { type: 'json' };
import ruMeta from '../../locale/ru.json' with { type: 'json' };
import zhMeta from '../../locale/zh.json' with { type: 'json' };
import { NAME, sameRoute, type Pair, type Route, type Snapshot } from '../core/settings.js';
import { css } from './styles.js';

function flattenDictionary(value: Record<string, unknown>, prefix = ''): Record<string, string> {
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, entry]) => {
      const name = prefix ? `${prefix}.${key}` : key;
      return typeof entry === 'string'
        ? [[name, entry]]
        : Object.entries(flattenDictionary(entry as Record<string, unknown>, name));
    }),
  );
}

const en = {
  title: 'Orchestrator',
  planner: 'Planner', executor: 'Executor', model: 'Select a model', effort: 'Reasoning',
  search: 'Search models', noMatch: 'No matching models.',
  defaultEffort: 'Provider default', missing: 'Unavailable', unavailable: 'Some providers could not load.',
  loading: 'Loading models…', empty: 'No models found. Add a provider in DSH Models first.',
  retry: 'Retry', save: 'Save model pair', saved: 'Model pair saved.', back: 'Back',
  enable: 'Enable in this conversation',
  same: 'Identical models and reasoning settings run as one model.',
  plan: 'Planning', execute: 'Executing', replan: 'Replanning', single: 'Single model',
  on: 'On', off: 'Off',
};
const zh: typeof en = {
  title: '模型编排',
  planner: '规划模型', executor: '执行模型', model: '选择模型', effort: '推理强度',
  search: '搜索模型', noMatch: '没有匹配的模型。',
  defaultEffort: '提供方默认', missing: '不可用', unavailable: '部分提供方的模型未能加载。',
  loading: '正在加载模型…', empty: '没有找到模型，请先到 DSH「模型」中配置提供方。',
  retry: '重试', save: '保存模型组合', saved: '已保存模型组合。', back: '返回',
  enable: '在此会话中启用',
  same: '模型和推理强度完全相同时，将按单模型运行。',
  plan: '规划中', execute: '执行中', replan: '重新规划中', single: '单模型',
  on: '已开启', off: '已关闭',
};

type Translate = (key: keyof typeof en) => string;
type Wire<T> = { ok: true; value: T } | { ok: false; error: { message: string } };
interface ModelBadge { tone?: any; text: unknown }
interface Model { id: string; name: string; badge?: ModelBadge; reasoning?: { efforts: { id: string; name: string }[] } }
interface Catalog { groups: { id: string; name: string; models: Model[] }[]; failures: unknown[] }
interface ClientContext {
  connection: { rpc: { call<T>(path: string, method: string, body: unknown, signal?: AbortSignal): Promise<Wire<T>> } };
}
interface SessionStateStore {
  get(sessionId: string): Snapshot | undefined;
  set(sessionId: string, snapshot: Snapshot): void;
  subscribe(sessionId: string, listener: () => void): () => void;
  refresh(sessionId: string, signal?: AbortSignal): Promise<Snapshot>;
  clear(): void;
}
interface Props {
  ctx: ClientContext;
  t: Translate;
  sessionId: string;
  store: SessionStateStore;
}
interface LabelProps {
  sessionId: string;
  available: boolean;
  store: SessionStateStore;
  resolveText: (text: unknown) => string;
  model: Model;
  placement: 'trigger' | 'menu' | 'option';
}
type Role = keyof Pair;
type Pane = { kind: 'root' | 'settings' } | { kind: 'model' | 'effort'; role: Role };
const roles = ['planner', 'executor'] as const;
const TRIGGER_LABEL = 'Orchestrator';

function unwrap<T>(response: Wire<T>): T {
  if (!response.ok) throw new Error(response.error.message);
  return response.value;
}

async function request<T>(ctx: ClientContext, method: string, args: object, signal?: AbortSignal): Promise<T> {
  return unwrap(await ctx.connection.rpc.call<T>('/api', method, { args }, signal));
}

function action(ctx: ClientContext, endpoint: string, payload: object, signal?: AbortSignal) {
  return request<Snapshot>(ctx, 'dshOrchestrator/call', { endpoint, payload }, signal);
}

function createSessionStateStore(ctx: ClientContext): SessionStateStore {
  const snapshots = new Map<string, Snapshot>();
  const latest = new Map<string, number>();
  const listeners = new Map<string, Set<() => void>>();
  let seq = 0;
  const notify = (sessionId: string) => {
    for (const listener of listeners.get(sessionId) ?? []) listener();
  };
  return {
    get: sessionId => snapshots.get(sessionId),
    set(sessionId, snapshot) {
      latest.set(sessionId, ++seq);
      snapshots.set(sessionId, snapshot);
      notify(sessionId);
    },
    subscribe(sessionId, listener) {
      let set = listeners.get(sessionId);
      if (!set) {
        set = new Set();
        listeners.set(sessionId, set);
      }
      set.add(listener);
      return () => {
        set.delete(listener);
        if (set.size === 0) listeners.delete(sessionId);
      };
    },
    async refresh(sessionId, signal) {
      const ticket = ++seq;
      const current = await action(ctx, 'status', { sessionId }, signal);
      if (!signal?.aborted && ticket >= (latest.get(sessionId) ?? 0)) {
        latest.set(sessionId, ticket);
        snapshots.set(sessionId, current);
        notify(sessionId);
      }
      return current;
    },
    clear() {
      snapshots.clear();
      latest.clear();
      listeners.clear();
    },
  };
}

function ModelLabel({ sessionId, available, store, resolveText, model, placement }: LabelProps) {
  const snapshot = useSyncExternalStore(
    listener => store.subscribe(sessionId, listener),
    () => store.get(sessionId),
    () => store.get(sessionId),
  );
  useEffect(() => {
    if (!available || placement !== 'trigger') return;
    const abort = new AbortController();
    void store.refresh(sessionId, abort.signal).catch(() => {});
    return () => abort.abort();
  }, [available, placement, sessionId, store]);

  if (available && placement === 'trigger' && (snapshot?.enabled || snapshot?.phase != null)) {
    return <span className="dsho-trigger-label">{TRIGGER_LABEL}</span>;
  }
  if (!model.badge) return <>{model.name}</>;
  const badge = <Tag className="dsho-model-badge" tone={model.badge.tone}>{resolveText(model.badge.text)}</Tag>;
  return <span className="dsho-badged-name">
    {placement === 'trigger' ? <>{badge}{' '}</> : null}
    <span className="dsho-badged-name-text">{model.name}</span>
    {placement === 'trigger' ? null : <>{' '}{badge}</>}
  </span>;
}

export function OrchestratorIcon() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="7" cy="7" r="3.6" />
    <rect x="13.4" y="13.4" width="7.2" height="7.2" rx="2.2" />
    <path d="M13.5 5a5.5 5.5 0 0 1 5.5 5.5m-2-2 2 2 2-2" />
    <path d="M10.5 19A5.5 5.5 0 0 1 5 13.5m-2 2 2-2 2 2" />
  </svg>;
}

function Value({ label, value }: { label: string; value: string }) {
  return <span className="dsho-menu-copy">
    <span className="dsho-value-label">{label}</span><span className="dsho-menu-status" title={value}>{value}</span>
    <IconChevronRightOutlineRegular size={14} aria-hidden="true" />
  </span>;
}

function Choice({ label, selected, choose }: { label: string; selected: boolean; choose: () => void }) {
  return <MenuItemButton current={selected} onSelect={choose}>
    <span className="dsho-menu-copy">
      <span title={label}>{label}</span>
      {selected && <IconCheckOutlineRegular size={14} aria-hidden="true" />}
    </span>
  </MenuItemButton>;
}

function ModelMenu({ ctx, t, sessionId, store, locked }: Props & { locked: boolean }) {
  const [pane, setPane] = useState<Pane>({ kind: 'root' });
  const [snapshot, setSnapshot] = useState<Snapshot | undefined>(() => store.get(sessionId));
  const [draft, setDraft] = useState<Partial<Pair>>(() => store.get(sessionId)?.pair ?? {});
  const [catalog, setCatalog] = useState<Catalog>();
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [statusAttempt, setStatusAttempt] = useState(0);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [loadCatalog, setLoadCatalog] = useState(false);
  const seat = useRef<HTMLDivElement>(null);
  const modelOptions = useRef<HTMLDivElement>(null);
  const returnTo = useRef('');
  const initial = useRef(true);
  const writing = useRef(false);
  const filtered = useMemo(() => (catalog?.groups ?? []).map(group => {
    const index = new TextSearchIndex(group.models, model => ({ fuzzy: [model.name, model.id] }));
    return { ...group, models: index.search(query.trim()) };
  }).filter(group => group.models.length), [catalog, query]);

  useEffect(() => {
    if (pane.kind === 'model' && modelOptions.current) return observeStickyMenuGroups(modelOptions.current);
  }, [filtered, pane.kind]);

  useEffect(() => {
    const abort = new AbortController();
    setLoadError('');
    void store.refresh(sessionId, abort.signal).then(current => {
      if (abort.signal.aborted) return;
      setSnapshot(current);
      setDraft(current.pair ?? {});
    }).catch(error => { if (!abort.signal.aborted) setLoadError(String(error.message ?? error)); });
    return () => abort.abort();
  }, [ctx, sessionId, statusAttempt, store]);
  useEffect(() => {
    if (!loadCatalog) return;
    const abort = new AbortController();
    setError('');
    void request<Catalog>(ctx, 'models/catalog', {}, abort.signal).then(models => {
      if (abort.signal.aborted) return;
      setCatalog(models);
    }).catch(error => { if (!abort.signal.aborted) setError(String(error.message ?? error)); });
    return () => abort.abort();
  }, [ctx, loadCatalog, catalogAttempt]);

  useLayoutEffect(() => {
    if (initial.current) { initial.current = false; return; }
    const target = seat.current?.querySelector<HTMLElement>(
      pane.kind === 'root' ? '.dsho-entry button'
        : pane.kind === 'settings' && returnTo.current
          ? `[data-dsho-row="${returnTo.current}"] button:not(:disabled)`
          : '[role="searchbox"], .dsho-options [role="menuitem"][aria-current]',
    ) ?? seat.current?.querySelector<HTMLElement>('.dsho-back button');
    target?.focus({ preventScroll: true });
    if (target?.closest('.dsho-options')) target.scrollIntoView({ block: 'nearest' });
  }, [pane]);

  async function update(endpoint: 'toggle' | 'save', fields: { pair?: Pair; enabled?: boolean }) {
    if (writing.current || locked) return;
    writing.current = true;
    seat.current?.querySelector<HTMLButtonElement>('.dsho-back button')?.focus({ preventScroll: true });
    setPending(true);
    setError('');
    setSaved(false);
    try {
      const current = await action(ctx, endpoint, { sessionId, ...fields });
      store.set(sessionId, current);
      setSnapshot(current);
      setSaved(endpoint === 'save');
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    } finally {
      writing.current = false;
      setPending(false);
    }
  }

  function back() {
    if (pane.kind === 'settings') {
      setPane({ kind: 'root' });
    } else if ('role' in pane) {
      returnTo.current = `${pane.kind}-${pane.role}`;
      setPane({ kind: 'settings' });
    }
  }

  function drill(kind: 'model' | 'effort', role: Role) {
    setQuery('');
    setPane({ kind, role });
  }

  function pick(role: Role, route: Route) {
    if (pending || locked) return;
    setSaved(false);
    setDraft(current => ({ ...current, [role]: route }));
    back();
  }

  function onKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight' && event.target instanceof HTMLButtonElement
      && event.target.closest('.dsho-entry, [data-dsho-row]')) {
      event.preventDefault();
      event.stopPropagation();
      event.target.click();
      return;
    }
    if (pane.kind === 'root') return;
    const search = event.target instanceof HTMLInputElement;
    if (event.key === 'Escape' || (!search && event.key === 'ArrowLeft') || (event.key === 'Tab' && event.shiftKey)) {
      event.preventDefault();
      event.stopPropagation();
      back();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Tab') {
      event.preventDefault();
      event.stopPropagation();
      const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('.dsho-pane button:not(:disabled)'));
      const active = buttons.findIndex(button => button === event.target);
      if (event.key === 'Tab' && active !== -1) buttons[active].click();
      else if (buttons.length) {
        const step = event.key === 'ArrowUp' ? -1 : 1;
        const next = active === -1
          ? (step > 0 ? buttons.find(button => button.closest('.dsho-options')) ?? buttons[0] : buttons.at(-1))
          : buttons[(active + step + buttons.length) % buttons.length];
        next?.focus();
      }
    } else if (event.key === 'Enter' && search) {
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.querySelector<HTMLButtonElement>('.dsho-options [role="menuitem"]')?.click();
    }
  }

  const modelFor = (route?: Route) => catalog?.groups.find(group => group.id === route?.provider)
    ?.models.find(model => model.id === route?.model);
  const dirty = roles.some(role => !sameRoute(draft[role], snapshot?.pair?.[role]));
  const disabled = pending || locked;
  const role = 'role' in pane ? pane.role : undefined;
  const selected = role ? draft[role] : undefined;
  const efforts = modelFor(selected)?.reasoning?.efforts ?? [];
  const title = role ? `${t(role)}${pane.kind === 'effort' ? ` · ${t('effort')}` : ''}` : t('title');

  return <div ref={seat} className="dsho-seat" onKeyDown={onKeys}>
    <div className="dsho-entry" hidden={pane.kind !== 'root'}>
      <MenuItemButton disabled={locked} icon={<OrchestratorIcon />} onSelect={() => {
        returnTo.current = '';
        setPane({ kind: 'settings' });
        setLoadCatalog(true);
      }}>
        <span className="dsho-menu-copy">
          <span>{t('title')}</span>
          {snapshot && <span className={snapshot.enabled || snapshot.phase ? 'dsho-menu-active' : 'dsho-menu-status'}>
            {t(snapshot.phase ?? (snapshot.enabled ? 'on' : 'off'))}
          </span>}
          <IconChevronRightOutlineRegular size={14} aria-hidden="true" />
        </span>
      </MenuItemButton>
    </div>
    {pane.kind !== 'root' && <div className="dsho-pane" role="group" aria-label={title}>
      <div className="dsho-back">
        <MenuItemButton icon={<IconChevronLeftOutlineRegular />} onSelect={back}>
          {pane.kind === 'settings' ? t('back') : `${t('back')} · ${title}`}
        </MenuItemButton>
      </div>
      {pane.kind === 'settings' && <>
        <div className="dsho-toggle">
          <span>{t('enable')}</span>
          <Switch checked={snapshot?.enabled ?? false} disabled={disabled || !snapshot?.pair}
            label={t('enable')} onChange={enabled => void update('toggle', { enabled })} />
        </div>
        {roles.map(role => {
          const route = draft[role];
          const model = modelFor(route);
          const levels = model?.reasoning?.efforts ?? [];
          const effort = route?.reasoningEffort;
          return <div key={role}>
            <div data-dsho-row={`model-${role}`}>
              <MenuItemButton disabled={disabled || !snapshot || !catalog} onSelect={() => drill('model', role)}>
                <Value label={t(role)} value={model?.name ?? route?.model ?? t('model')} />
              </MenuItemButton>
            </div>
            {(levels.length > 0 || effort) && <div data-dsho-row={`effort-${role}`}>
              <MenuItemButton disabled={disabled || !snapshot || !catalog} onSelect={() => drill('effort', role)}>
                <Value label={`${t(role)} · ${t('effort')}`}
                  value={effort ? levels.find(level => level.id === effort)?.name ?? `${effort} · ${t('missing')}` : t('defaultEffort')} />
              </MenuItemButton>
            </div>}
          </div>;
        })}
        <MenuItemButton separatorBefore disabled={disabled || !draft.planner || !draft.executor || !dirty} onSelect={() => {
          if (draft.planner && draft.executor) void update('save', { pair: { planner: draft.planner, executor: draft.executor } });
        }}>{t('save')}</MenuItemButton>
        {saved && !dirty && <small role="status">{t('saved')}</small>}
        {draft.planner && sameRoute(draft.planner, draft.executor) && <small>{t('same')}</small>}
        {catalog?.failures.length ? <small>{t('unavailable')}</small> : null}
        {!catalog && !error && <small role="status">{t('loading')}</small>}
        {loadError && <>
          <small role="alert">{loadError}</small>
          <MenuItemButton onSelect={() => setStatusAttempt(attempt => attempt + 1)}>{t('retry')}</MenuItemButton>
        </>}
        {error && <>
          <small role="alert">{error}</small>
          {!catalog && <MenuItemButton onSelect={() => setCatalogAttempt(attempt => attempt + 1)}>{t('retry')}</MenuItemButton>}
        </>}
      </>}
      {pane.kind === 'model' && <>
        {(catalog?.groups.reduce((count, group) => count + group.models.length, 0) ?? 0) > 4 &&
          <Input role="searchbox" aria-label={t('search')} placeholder={t('search')} value={query}
            onChange={event => setQuery(event.target.value)} />}
        <div ref={modelOptions} className="dsho-options scrollable">
          {filtered.map(group => <MenuGroup key={group.id} label={group.name}>
            {group.models.map(model => {
              const chosen = selected?.provider === group.id && selected.model === model.id;
              return <Choice key={model.id} label={model.name} selected={chosen}
                choose={() => pick(pane.role, chosen ? selected : { provider: group.id, model: model.id })} />;
            })}
          </MenuGroup>)}
          {filtered.length === 0 && <small role="status">{query.trim() ? t('noMatch') : t('empty')}</small>}
        </div>
      </>}
      {pane.kind === 'effort' && selected && <div className="dsho-options scrollable">
        <Choice label={t('defaultEffort')} selected={!selected.reasoningEffort}
          choose={() => pick(pane.role, { provider: selected.provider, model: selected.model })} />
        {efforts.map(effort => <Choice key={effort.id} label={effort.name} selected={effort.id === selected.reasoningEffort}
          choose={() => pick(pane.role, { provider: selected.provider, model: selected.model, reasoningEffort: effort.id })} />)}
      </div>}
    </div>}
  </div>;
}

export const inject = ['connection', 'locale', 'slots', 'sessions'];

export function apply(ctx: any) {
  ctx.effect(() => {
    const withMeta = (ui: Record<string, string>, meta: Record<string, unknown>) => ({
      ...ui,
      ...flattenDictionary(meta),
    });
    return ctx.locale.register(NAME, {
      de: withMeta(en, deMeta),
      en: withMeta(en, enMeta),
      es: withMeta(en, esMeta),
      fr: withMeta(en, frMeta),
      ja: withMeta(en, jaMeta),
      pt: withMeta(en, ptMeta),
      ru: withMeta(en, ruMeta),
      zh: withMeta(zh, zhMeta),
    });
  });
  const t: Translate = ctx.locale.bind(NAME);
  ctx.effect(() => {
    const sheet = document.createElement('style');
    sheet.dataset.plugin = NAME;
    sheet.textContent = css;
    document.head.append(sheet);
    return () => sheet.remove();
  });
  const store = createSessionStateStore(ctx);
  ctx.effect(() => () => store.clear());
  const optionsSlot = 'conversation.input.model.options';
  ctx.effect(() => ctx.slots.inject(optionsSlot, () => ctx.slots.register({
    name: optionsSlot, id: NAME, locale: NAME, order: 30,
    inject: (sessionId: string) => ({ ctx, t, sessionId, store, available: ctx.sessions.subagentAddress(sessionId) === undefined }),
  }, ({ available, ...props }: Parameters<typeof ModelMenu>[0] & { available: boolean }) =>
    available ? <ModelMenu key={props.sessionId} {...props} /> : null)));
  const labelSlot = 'conversation.input.model.label';
  ctx.effect(() => ctx.slots.inject(labelSlot, () => ctx.slots.register({
    name: labelSlot, locale: NAME,
    inject: (sessionId: string) => ({
      sessionId,
      store,
      available: ctx.sessions.subagentAddress(sessionId) === undefined,
      resolveText: (text: unknown) => typeof ctx.locale.resolveText === 'function' ? ctx.locale.resolveText(text) : String(text ?? ''),
    }),
  }, (props: LabelProps) => <ModelLabel {...props} />)));
}
