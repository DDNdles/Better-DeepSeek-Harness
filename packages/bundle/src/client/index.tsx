import React from 'react';
import {
  flattenDictionary,
  mountIsolatedSubPlugin,
  type DisposableHandle,
  type ModuleId,
} from '@bdsh/shared';
import de from '../../locale/de.json' with { type: 'json' };
import en from '../../locale/en.json' with { type: 'json' };
import es from '../../locale/es.json' with { type: 'json' };
import fr from '../../locale/fr.json' with { type: 'json' };
import ja from '../../locale/ja.json' with { type: 'json' };
import pt from '../../locale/pt.json' with { type: 'json' };
import ru from '../../locale/ru.json' with { type: 'json' };
import zh from '../../locale/zh.json' with { type: 'json' };
import { ModuleErrorBoundary } from './ErrorBoundary.js';
import { OfficialFeedbackBridge } from './OfficialFeedbackBridge.js';
import { WIRED_CLIENT_MODULES } from './registry.js';
import { fetchControlStatus, type ControlStatusResponse } from './rpc.js';

const NS = 'better-deepseek-harness';
const PLUGIN_ID = 'better-deepseek-harness';
const SETTINGS_ROW_IDS = [
  'bdsh-model-hub',
  'bdsh-workflow',
  'bdsh-toolsearch',
  'bdsh-output-style',
  'bdsh-archive-manager',
  'bdsh-session-import',
  'bdsh-skill-manager',
] as const;

export const inject = ['connection', 'locale', 'slots'] as const;

const BUNDLE_CSS = `
.bdsh-error-box { display: flex; flex-direction: column; gap: 4px; padding: 12px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-danger, #dc2626); font-size: 13px; }
.bdsh-official-switcher-host { padding: 0 24px 6px; }
.bdsh-official-switcher { display: flex; align-items: center; }
.bdsh-official-panel-host:empty { display: none; }
.bdsh-official-panel-host { padding: 10px 24px 0; }
.bdsh-feedback-form { display: flex; flex-direction: column; gap: 12px; }
.bdsh-chip-row { display: flex; flex-wrap: wrap; gap: 8px; }
.bdsh-chip { border: 0.5px solid var(--dsw-alias-border-l4, rgba(128,128,128,0.3)); border-radius: var(--dsw-radius-sm, 6px); height: 28px; padding: 0 12px; font: inherit; font-size: 13px; line-height: 18px; color: var(--dsw-alias-label-primary, inherit); background: transparent; cursor: pointer; transition: background-color 0.12s, border-color 0.12s, color 0.12s; }
.bdsh-chip:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,0.1)); }
.bdsh-chip-active { border-color: var(--dsw-alias-button-primary-fill, #111); background: var(--dsw-alias-button-primary-fill, #111); color: var(--dsw-alias-label-primary-foreground, #fff); }
.bdsh-chip-active:hover { border-color: var(--dsw-alias-button-primary-fill, #111); background: var(--dsw-alias-button-primary-fill, #111); color: var(--dsw-alias-label-primary-foreground, #fff); }
.bdsh-field-row { display: flex; align-items: center; gap: 10px; }
.bdsh-field-label { font-size: 12px; color: var(--dsw-alias-label-secondary, #888); white-space: nowrap; }
.bdsh-module-menu-anchor { flex: 1; min-width: 0; display: flex; }
.bdsh-menu-trigger { box-sizing: border-box; flex: 1; min-width: 0; width: 100%; height: 34px; padding: 0 10px 0 12px; display: inline-flex; align-items: center; justify-content: space-between; gap: 8px; border-radius: var(--dsw-radius-sm, 6px); border: 0.5px solid var(--dsw-alias-border-l4, rgba(128,128,128,0.3)); background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary, inherit); font: inherit; font-size: 13px; cursor: pointer; transition: background-color 0.12s, border-color 0.12s; }
.bdsh-menu-trigger:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,0.08)); border-color: var(--dsw-alias-border-l3, rgba(128,128,128,0.45)); }
.bdsh-menu-trigger:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #3b82f6)); outline-offset: 1px; }
.bdsh-menu-trigger-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
.bdsh-module-menu-list { max-height: min(300px, 50vh); }
.bdsh-textarea { box-sizing: border-box; width: 100%; min-height: 116px; max-height: 240px; padding: 12px 14px; border-radius: var(--dsw-radius-lg, 10px); border: 0.5px solid var(--dsw-alias-border-l4, rgba(128,128,128,0.3)); background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary, inherit); font: inherit; font-size: 14px; line-height: 22px; resize: vertical; }
.bdsh-textarea::placeholder { color: var(--dsw-alias-label-caption, #999); }
.bdsh-textarea:focus { outline: none; border-color: var(--dsw-alias-border-l3, #666); box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary, #3b82f6); }
.bdsh-diagnostics-check { font-size: 12px; color: var(--dsw-alias-label-secondary, #888); }
.bdsh-modal-submit { width: 100%; height: 44px; border-radius: var(--dsw-radius-lg, 10px); font-size: 14px; font-weight: 500; margin-top: 4px; }
`;

export function apply(ctx: any): void {
  if (typeof ctx?.locale?.register === 'function') {
    const english = flattenDictionary(en);
    const dictionaries = Object.fromEntries(
      Object.entries({ de, en, es, fr, ja, pt, ru, zh }).map(([locale, dictionary]) =>
        [locale, { ...english, ...flattenDictionary(dictionary) }]),
    );
    ctx.effect(() => ctx.locale.register(NS, dictionaries));
  }
  const t = typeof ctx?.locale?.bind === 'function' ? ctx.locale.bind(NS) : (k: string) => k;

  if (typeof ctx?.slots?.inject === 'function') {
    ctx.effect(() =>
      ctx.slots.inject('plugins.row.config', () => {
        const disposers = SETTINGS_ROW_IDS.map((rowId) =>
          ctx.slots.register(
            {
              name: 'plugins.row.config',
              key: `${PLUGIN_ID}#${rowId}`,
              locale: NS,
            },
            ({ view }: { view: string }) =>
              view === 'summary' ? null : <p>{t('pluginSettings.inSettings')}</p>,
          ),
        );
        return () => disposers.forEach((dispose: () => void) => dispose());
      }),
    );
  }

  if (typeof document !== 'undefined') {
    ctx.effect(() => {
      const style = document.createElement('style');
      style.dataset.plugin = PLUGIN_ID;
      style.textContent = BUNDLE_CSS;
      document.head.append(style);
      return () => style.remove();
    }, 'better-deepseek-harness: styles');
  }

  const clientHandles = new Map<ModuleId, DisposableHandle>();
  let disposed = false;

  const reconcileClientModules = async (status?: ControlStatusResponse) => {
    if (disposed) return;
    const activeIds = new Set<ModuleId>(
      status
        ? status.modules
            .filter((item) => item.status === 'active' && item.enabled)
            .map((item) => item.id)
        : WIRED_CLIENT_MODULES.map((item) => item.id),
    );

    // Unmount disabled modules in reverse order
    for (const reg of [...WIRED_CLIENT_MODULES].reverse()) {
      if (activeIds.has(reg.id)) continue;
      const existing = clientHandles.get(reg.id);
      if (existing) {
        clientHandles.delete(reg.id);
        await existing.dispose();
      }
    }

    // Mount enabled modules in dependency order
    for (const reg of WIRED_CLIENT_MODULES) {
      if (!activeIds.has(reg.id)) continue;
      if (clientHandles.has(reg.id)) continue;
      const handle = mountIsolatedSubPlugin(ctx, reg.id, reg.plugin, {}, () => {});
      clientHandles.set(reg.id, handle);
    }
  };

  ctx.effect(() => () => {
    disposed = true;
    const entries = [...clientHandles.entries()].reverse();
    clientHandles.clear();
    for (const [, handle] of entries) {
      void handle.dispose();
    }
  }, 'better-deepseek-harness: client module lifecycle');

  // Register Official / Better DSH feedback switcher overlay
  if (typeof ctx?.slots?.inject === 'function') {
    const WrappedFeedbackBridge = (props: { ctx: any; t: (key: string, params?: Record<string, unknown>) => string }) => (
      <ModuleErrorBoundary label="Better DeepSeek Harness Feedback">
        <OfficialFeedbackBridge ctx={props.ctx} t={props.t} />
      </ModuleErrorBoundary>
    );

    ctx.effect(() =>
      ctx.slots.inject('shell.overlay', () =>
        ctx.slots.register(
          {
            name: 'shell.overlay',
            id: `${PLUGIN_ID}-feedback`,
            locale: NS,
            inject: () => ({ ctx, t }),
          },
          WrappedFeedbackBridge,
        ),
      ),
    );
  }

  // Initial sync + lightweight watch so toggles made in DSH's native Plugins page
  // immediately reconcile client modules without requiring a manual page reload.
  let lastActiveSignature = '';
  const syncFromHost = async (signal?: AbortSignal) => {
    try {
      const status = await fetchControlStatus(ctx, signal);
      const signature = status.modules
        .filter((item) => item.status === 'active' && item.enabled)
        .map((item) => item.id)
        .sort()
        .join(',');
      if (signature !== lastActiveSignature) {
        lastActiveSignature = signature;
        await reconcileClientModules(status);
      }
    } catch {
      if (lastActiveSignature === '') {
        lastActiveSignature = '__fallback__';
        await reconcileClientModules(undefined);
      }
    }
  };

  const controller = new AbortController();
  ctx.effect(() => {
    const onFocus = () => {
      if (!disposed) void syncFromHost(controller.signal);
    };
    const timer =
      typeof setInterval === 'function'
        ? setInterval(() => {
            if (disposed) return;
            if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
            void syncFromHost(controller.signal);
          }, 3000)
        : undefined;
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('focus', onFocus);
    }
    return () => {
      controller.abort();
      if (timer !== undefined) clearInterval(timer);
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('focus', onFocus);
      }
    };
  }, 'better-deepseek-harness: host status sync');

  void syncFromHost(controller.signal);
}
