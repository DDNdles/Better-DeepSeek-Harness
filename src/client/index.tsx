import { useEffect, useId, useState } from 'react';
import { Button, IconChevronRightOutlineRegular, MenuItemButton, Modal, Switch } from '@deepseek-ai/dsh-client-ui-primitives';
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
  description: 'One conversation, two roles. Plan read-only, then hand off to the execution model.',
  planner: 'Planner', executor: 'Executor', model: 'Select a model', effort: 'Reasoning',
  defaultEffort: 'Provider default', missing: 'Unavailable', unavailable: 'Some providers could not load.',
  loading: 'Loading models…', empty: 'No models found. Add a provider in DSH Models first.',
  retry: 'Retry', save: 'Save model pair', saved: 'Model pair saved.', close: 'Close',
  enable: 'Enable in this conversation', nextTurn: 'Changes take effect on the next new turn.',
  notSaved: 'Save both models before enabling this mode.',
  same: 'Identical models and reasoning settings run as one model.',
  plan: 'Planning', execute: 'Executing', replan: 'Replanning', single: 'Single model',
  on: 'On', off: 'Off',
};
const zh: typeof en = {
  title: '模型编排',
  description: '一个会话，两种角色。规划模型只读调研，再交给执行模型落实。',
  planner: '规划模型', executor: '执行模型', model: '选择模型', effort: '推理强度',
  defaultEffort: '提供方默认', missing: '不可用', unavailable: '部分提供方的模型未能加载。',
  loading: '正在加载模型…', empty: '没有找到模型，请先到 DSH「模型」中配置提供方。',
  retry: '重试', save: '保存模型组合', saved: '已保存模型组合。', close: '关闭',
  enable: '在此会话中启用', nextTurn: '更改从下一个新回合开始生效。',
  notSaved: '请先保存两个模型，再启用编排。',
  same: '模型和推理强度完全相同时，将按单模型运行。',
  plan: '规划中', execute: '执行中', replan: '重新规划中', single: '单模型',
  on: '已开启', off: '已关闭',
};

type Translate = (key: keyof typeof en) => string;
type Wire<T> = { ok: true; value: T } | { ok: false; error: { message: string } };
interface Model { id: string; name: string; reasoning?: { efforts: { id: string; name: string }[] } }
interface Catalog { groups: { id: string; name: string; models: Model[] }[]; failures: unknown[] }
interface ClientContext {
  connection: { rpc: { call<T>(path: string, method: string, body: unknown, signal?: AbortSignal): Promise<Wire<T>> } };
}
interface Props {
  ctx: ClientContext;
  t: Translate;
  sessionId: string;
}
interface DialogSeat {
  open: (sessionId: string) => void;
  register: (sessionId: string, open: () => void) => () => void;
}
const blank: Snapshot = { pair: null, enabled: false, phase: null };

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

export function OrchestratorIcon() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="7" cy="7" r="3.6" />
    <rect x="13.4" y="13.4" width="7.2" height="7.2" rx="2.2" />
    <path d="M13.5 5a5.5 5.5 0 0 1 5.5 5.5m-2-2 2 2 2-2" />
    <path d="M10.5 19A5.5 5.5 0 0 1 5 13.5m-2 2 2-2 2 2" />
  </svg>;
}

const modelKey = (route: Route) => JSON.stringify([route.provider, route.model]);

function RoleField({ label, route, catalog, change, t, disabled }: {
  label: string; route: Route | null; catalog: Catalog; change: (value: Route | null) => void;
  t: Translate; disabled: boolean;
}) {
  const selectId = useId();
  const group = catalog.groups.find(option => option.id === route?.provider);
  const model = group?.models.find(option => option.id === route?.model);
  const efforts = model?.reasoning?.efforts ?? [];
  const selectedEffort = route?.reasoningEffort ?? '';
  const missingEffort = !!selectedEffort && !efforts.some(effort => effort.id === selectedEffort);
  return <div className="dsho-role">
    <label htmlFor={selectId}>{label}</label>
    <select id={selectId} value={route ? modelKey(route) : ''} disabled={disabled}
      onChange={event => {
        for (const provider of catalog.groups) {
          const match = provider.models.find(entry => modelKey({ provider: provider.id, model: entry.id }) === event.target.value);
          if (match) return change({ provider: provider.id, model: match.id });
        }
        change(null);
      }}>
      <option value="">{t('model')}</option>
      {route && !model && <option value={modelKey(route)} disabled>{route.model} · {t('missing')}</option>}
      {catalog.groups.map(provider => <optgroup key={provider.id} label={provider.name}>
        {provider.models.map(entry => <option key={entry.id} value={modelKey({ provider: provider.id, model: entry.id })}>
          {entry.name}
        </option>)}
      </optgroup>)}
    </select>
    {route && (efforts.length > 0 || missingEffort) && <label className="dsho-effort">
      <span>{t('effort')}</span>
      <select aria-label={`${label} · ${t('effort')}`} value={selectedEffort} disabled={disabled} onChange={event => change({
        provider: route.provider, model: route.model,
        ...(event.target.value ? { reasoningEffort: event.target.value } : {}),
      })}>
        <option value="">{t('defaultEffort')}</option>
        {missingEffort && <option value={selectedEffort} disabled>{selectedEffort} · {t('missing')}</option>}
        {efforts.map(effort => <option key={effort.id} value={effort.id}>{effort.name}</option>)}
      </select>
    </label>}
  </div>;
}

function Panel({ ctx, t, sessionId }: Props) {
  const [snapshot, setSnapshot] = useState(blank);
  const [planner, setPlanner] = useState<Route | null>(null);
  const [executor, setExecutor] = useState<Route | null>(null);
  const [catalog, setCatalog] = useState<Catalog>();
  const [catalogError, setCatalogError] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    setError('');
    void action(ctx, 'status', { sessionId }, abort.signal).then(current => {
      if (abort.signal.aborted) return;
      setSnapshot(current);
      setPlanner(current.pair?.planner ?? null);
      setExecutor(current.pair?.executor ?? null);
    }).catch(error => { if (!abort.signal.aborted) setError(String(error.message ?? error)); });
    return () => abort.abort();
  }, [ctx, sessionId]);
  useEffect(() => {
    const abort = new AbortController();
    setCatalogError('');
    void request<Catalog>(ctx, 'session/modelCatalog', {}, abort.signal).then(models => {
      if (abort.signal.aborted) return;
      setCatalog(models);
    }).catch(error => { if (!abort.signal.aborted) setCatalogError(String(error.message ?? error)); });
    return () => abort.abort();
  }, [ctx, attempt]);

  async function update(endpoint: 'toggle' | 'save', fields: { pair?: Pair; enabled?: boolean }) {
    setPending(true);
    setError('');
    setSaved(false);
    try {
      const current = await action(ctx, endpoint, { sessionId, ...fields });
      setSnapshot(current);
      setSaved(endpoint === 'save');
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    } finally {
      setPending(false);
    }
  }

  const dirty = !sameRoute(planner ?? undefined, snapshot.pair?.planner)
    || !sameRoute(executor ?? undefined, snapshot.pair?.executor);
  return <div className="dsho-panel">
    <div className="dsho-toggle">
      <div><strong>{t('enable')}</strong><small>{t('nextTurn')}</small></div>
      <Switch checked={snapshot.enabled} disabled={pending || !snapshot.pair}
        label={t('enable')} onChange={enabled => void update('toggle', { enabled })} />
    </div>
    {catalog ? <>
      <div className="dsho-roles">
        <RoleField label={t('planner')} route={planner} change={setPlanner} catalog={catalog} t={t} disabled={pending} />
        <RoleField label={t('executor')} route={executor} change={setExecutor} catalog={catalog} t={t} disabled={pending} />
      </div>
      {!catalog.groups.some(group => group.models.length) && <small>{t('empty')}</small>}
      {!!catalog.failures.length && <small>{t('unavailable')}</small>}
      {sameRoute(planner ?? undefined, executor ?? undefined) && <small>{t('same')}</small>}
      <div className="dsho-actions">
        <Button variant="primary" size="sm" disabled={pending || !planner || !executor || !dirty}
          onClick={() => { if (planner && executor) void update('save', { pair: { planner, executor } }); }}>
          {t('save')}
        </Button>
        {saved && !dirty && <small role="status">{t('saved')}</small>}
        {!snapshot.pair && <small>{t('notSaved')}</small>}
      </div>
    </> : !catalogError && <span role="status">{t('loading')}</span>}
    {error && <small role="alert">{error}</small>}
    {catalogError && <div className="dsho-actions">
      <small role="alert">{catalogError}</small>
      <Button size="sm" variant="outline" onClick={() => setAttempt(value => value + 1)}>{t('retry')}</Button>
    </div>}
  </div>;
}

function ModelMenuEntry({ ctx, t, sessionId, dialog, locked, dismiss }: Props & {
  dialog: DialogSeat; locked: boolean; dismiss: () => void;
}) {
  const [snapshot, setSnapshot] = useState<Snapshot>();
  useEffect(() => {
    const abort = new AbortController();
    void action(ctx, 'status', { sessionId }, abort.signal).then(current => {
      if (!abort.signal.aborted) setSnapshot(current);
    }).catch(() => undefined);
    return () => abort.abort();
  }, [ctx, sessionId]);
  return <MenuItemButton disabled={locked} icon={<OrchestratorIcon />} onSelect={() => {
    dismiss();
    dialog.open(sessionId);
  }}>
    <span className="dsho-menu-copy">
      <span>{t('title')}</span>
      {snapshot && <span className={snapshot.enabled || snapshot.phase ? 'dsho-menu-active' : 'dsho-menu-status'}>
        {t(snapshot.phase ?? (snapshot.enabled ? 'on' : 'off'))}
      </span>}
      <IconChevronRightOutlineRegular size={14} aria-hidden="true" />
    </span>
  </MenuItemButton>;
}

function ModelDialog({ ctx, t, sessionId, dialog }: Props & { dialog: DialogSeat }) {
  const [open, setOpen] = useState(false);
  useEffect(() => dialog.register(sessionId, () => setOpen(true)), [dialog, sessionId]);
  return open ? <Modal open title={t('title')} closeLabel={t('close')} description={t('description')} className="dsho-dialog"
    onClose={() => setOpen(false)}>
    <Panel ctx={ctx} t={t} sessionId={sessionId} />
  </Modal> : null;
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
  const slot = (name: string, options: object, component: unknown) => ctx.slots.inject(name, () =>
    ctx.slots.register({ name, id: NAME, locale: NAME, ...options }, component));
  const dialogs = new Map<string, () => void>();
  const dialog: DialogSeat = {
    open: sessionId => dialogs.get(sessionId)?.(),
    register(sessionId, open) {
      dialogs.set(sessionId, open);
      return () => { if (dialogs.get(sessionId) === open) dialogs.delete(sessionId); };
    },
  };
  const injectSession = (sessionId: string) => ({
    ctx, t, sessionId, dialog, available: ctx.sessions.subagentAddress(sessionId) === undefined,
  });
  ctx.effect(() => slot('conversation.input.model.options', { order: 30, inject: injectSession },
    ({ available, ...props }: Parameters<typeof ModelMenuEntry>[0] & { available: boolean }) =>
      available ? <ModelMenuEntry key={props.sessionId} {...props} /> : null));
  ctx.effect(() => slot('conversation.input.overlay', { inject: injectSession },
    ({ available, ...props }: Parameters<typeof ModelDialog>[0] & { available: boolean }) =>
      available ? <ModelDialog key={props.sessionId} {...props} /> : null));
}
