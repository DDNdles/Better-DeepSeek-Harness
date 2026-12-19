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
import {
  PluginAutoUpdateSection,
  type PluginDetailSubject,
} from './PluginAutoUpdateSection.js';
import { WIRED_CLIENT_MODULES } from './registry.js';
import { fetchControlStatus, type ControlStatusResponse } from './rpc.js';

const NS = 'better-deepseek-harness';
const PLUGIN_ID = 'better-deepseek-harness';

function resolveRootContext(ctx: any): any {
  let fiber = ctx?.fiber;
  while (fiber?.parent?.fiber && fiber.parent.fiber !== fiber) {
    fiber = fiber.parent.fiber;
  }
  return typeof fiber?.ctx?.plugin === 'function' ? fiber.ctx : ctx;
}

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
.bdsh-detail-section { display: flex; flex-direction: column; gap: 12px; }
.bdsh-section-head { display: flex; align-items: center; gap: 10px; }
.bdsh-section-title { margin: 0; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary, inherit); }
.bdsh-section-spacer { flex: 1; }
.bdsh-auto-update-panel { display: flex; flex-direction: column; border-radius: var(--dsw-radius-lg, 12px); border: 0.5px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.22)); background: var(--dsw-alias-bg-layer-1, transparent); overflow: hidden; }
.bdsh-auto-update-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 16px; }
.bdsh-auto-update-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.bdsh-auto-update-label { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary, inherit); }
.bdsh-auto-update-desc { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary, #888); }
.bdsh-auto-update-status { display: flex; align-items: center; gap: 8px; padding: 10px 16px; border-top: 0.5px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.18)); font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary, #888); }
.bdsh-auto-update-status-text { min-width: 0; overflow-wrap: anywhere; }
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

    // Mount enabled modules on the root client context (still explicitly disposed by
    // this plugin's lifecycle effect) so DSH 0.3's Plugin Detail page does not mirror
    // our dedicated Settings sidebar sections into the bundle's description/component view.
    const moduleMountCtx = resolveRootContext(ctx);
    for (const reg of WIRED_CLIENT_MODULES) {
      if (!activeIds.has(reg.id)) continue;
      if (clientHandles.has(reg.id)) continue;
      const handle = mountIsolatedSubPlugin(moduleMountCtx, reg.id, reg.plugin, {}, () => {});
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

    const WrappedAutoUpdateSection = (props: {
      ctx: any;
      t: (key: string, params?: Record<string, unknown>) => string;
      subject?: PluginDetailSubject;
    }) => (
      <ModuleErrorBoundary label="Better DeepSeek Harness Auto-Update">
        <PluginAutoUpdateSection ctx={props.ctx} t={props.t} subject={props.subject} />
      </ModuleErrorBoundary>
    );

    ctx.effect(() =>
      ctx.slots.inject('plugins.detail.section', () =>
        ctx.slots.register(
          {
            name: 'plugins.detail.section',
            id: `${PLUGIN_ID}-auto-update`,
            locale: NS,
            inject: () => ({ ctx, t }),
          },
          WrappedAutoUpdateSection,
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
