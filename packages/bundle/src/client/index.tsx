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
import { ControlCenterSection } from './ControlCenterSection.js';
import { ModuleErrorBoundary } from './ErrorBoundary.js';
import { OfficialFeedbackBridge } from './OfficialFeedbackBridge.js';
import { WIRED_CLIENT_MODULES } from './registry.js';
import { fetchControlStatus, type ControlStatusResponse } from './rpc.js';

const NS = 'better-deepseek-harness';
const SECTION_ID = 'better-deepseek-harness';

export const inject = ['connection', 'locale', 'slots'] as const;

const CONTROL_CENTER_CSS = `
.bdsh-settings { display: flex; flex-direction: column; gap: 16px; }
.bdsh-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
.bdsh-title { margin: 0; font-size: 16px; font-weight: 600; color: var(--dsw-alias-label-primary, inherit); }
.bdsh-subtitle { margin: 4px 0 0; font-size: 13px; color: var(--dsw-alias-label-secondary, #888); }
.bdsh-header-actions { display: flex; align-items: center; gap: 8px; }
.bdsh-toolbar { display: flex; flex-direction: column; gap: 10px; }
.bdsh-search { max-width: 320px; }
.bdsh-banner { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 8px; font-size: 13px; }
.bdsh-banner-warn { background: var(--dsw-alias-bg-warning-subtle, rgba(245,158,11,0.12)); color: var(--dsw-alias-label-warning, #b45309); }
.bdsh-group { border: 1px solid var(--dsw-alias-border-subtle, rgba(128,128,128,0.2)); border-radius: 10px; overflow: hidden; }
.bdsh-group-header { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: var(--dsw-alias-bg-secondary, rgba(128,128,128,0.06)); }
.bdsh-group-header h3 { margin: 0; font-size: 13px; font-weight: 600; }
.bdsh-group-count { font-size: 12px; color: var(--dsw-alias-label-secondary, #888); }
.bdsh-list { display: flex; flex-direction: column; }
.bdsh-row { display: flex; justify-content: space-between; align-items: center; gap: 14px; padding: 12px 14px; border-top: 1px solid var(--dsw-alias-border-subtle, rgba(128,128,128,0.14)); }
.bdsh-row-info { min-width: 0; flex: 1; }
.bdsh-row-title-line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.bdsh-row-name { font-size: 13px; font-weight: 500; }
.bdsh-row-pkg { font-size: 11px; color: var(--dsw-alias-label-tertiary, #888); }
.bdsh-row-desc { margin: 4px 0 0; font-size: 12px; color: var(--dsw-alias-label-secondary, #888); }
.bdsh-row-msg { margin: 4px 0 0; font-size: 12px; color: var(--dsw-alias-label-warning, #b45309); }
.bdsh-footer { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--dsw-alias-label-secondary, #888); }
.bdsh-notice-ok { color: var(--dsw-alias-label-success, #16a34a); }
.bdsh-notice-error { color: var(--dsw-alias-label-danger, #dc2626); }
.bdsh-error-box { display: flex; flex-direction: column; gap: 4px; padding: 12px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-danger, #dc2626); font-size: 13px; }
.bdsh-official-portal { padding: 0 24px; margin-top: -24px; }
.bdsh-official-bridge { display: flex; flex-direction: column; gap: 10px; padding-top: 12px; border-top: 0.5px solid var(--dsw-alias-border-l4, rgba(128,128,128,0.2)); }
.bdsh-official-divider { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--dsw-alias-label-secondary, #888); }
.bdsh-official-options { display: flex; flex-direction: column; gap: 10px; padding: 10px 12px; border-radius: var(--dsw-radius-lg, 10px); background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,0.05)); border: 0.5px solid var(--dsw-alias-border-l4, rgba(128,128,128,0.2)); }
.bdsh-official-submit { width: 100%; height: 40px; border-radius: var(--dsw-radius-lg, 10px); font-size: 13px; font-weight: 500; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
.bdsh-bridge-notice { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--dsw-alias-label-secondary, #888); }
.bdsh-link-btn { border: none; background: transparent; padding: 0; font: inherit; font-size: 12px; color: var(--dsw-alias-state-business-primary, #3b82f6); cursor: pointer; }
.bdsh-link-btn:hover { text-decoration: underline; }
.bdsh-feedback-modal { width: min(488px, 100%); }
.bdsh-feedback-form { display: flex; flex-direction: column; gap: 12px; }
.bdsh-chip-row { display: flex; flex-wrap: wrap; gap: 8px; }
.bdsh-chip { border: 0.5px solid var(--dsw-alias-border-l4, rgba(128,128,128,0.3)); border-radius: var(--dsw-radius-sm, 6px); height: 28px; padding: 0 12px; font: inherit; font-size: 13px; line-height: 18px; color: var(--dsw-alias-label-primary, inherit); background: transparent; cursor: pointer; transition: background-color 0.12s, border-color 0.12s, color 0.12s; }
.bdsh-chip:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,0.1)); }
.bdsh-chip-active { border-color: var(--dsw-alias-button-primary-fill, #111); background: var(--dsw-alias-button-primary-fill, #111); color: var(--dsw-alias-label-primary-foreground, #fff); }
.bdsh-chip-active:hover { border-color: var(--dsw-alias-button-primary-fill, #111); background: var(--dsw-alias-button-primary-fill, #111); color: var(--dsw-alias-label-primary-foreground, #fff); }
.bdsh-field-row { display: flex; align-items: center; gap: 10px; }
.bdsh-field-label { font-size: 12px; color: var(--dsw-alias-label-secondary, #888); white-space: nowrap; }
.bdsh-select { flex: 1; min-width: 0; height: 32px; padding: 0 10px; border-radius: var(--dsw-radius-sm, 6px); border: 0.5px solid var(--dsw-alias-border-l4, rgba(128,128,128,0.3)); background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary, inherit); font: inherit; font-size: 13px; }
.bdsh-textarea { box-sizing: border-box; width: 100%; min-height: 112px; max-height: 240px; padding: 12px 14px; border-radius: var(--dsw-radius-lg, 10px); border: 0.5px solid var(--dsw-alias-border-l4, rgba(128,128,128,0.3)); background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary, inherit); font: inherit; font-size: 14px; line-height: 22px; resize: vertical; }
.bdsh-textarea::placeholder { color: var(--dsw-alias-label-caption, #999); }
.bdsh-textarea:focus { outline: none; border-color: var(--dsw-alias-border-l3, #666); box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary, #3b82f6); }
.bdsh-checkbox-row { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; color: var(--dsw-alias-label-secondary, #888); cursor: pointer; user-select: none; }
.bdsh-modal-footer { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.bdsh-modal-submit { width: 100%; height: 42px; border-radius: var(--dsw-radius-lg, 10px); font-size: 14px; font-weight: 500; }
.bdsh-modal-footer-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--dsw-alias-label-secondary, #888); }
.bdsh-modal-hint { min-width: 0; }
`;

function BundleNavIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" />
      <rect x="13" y="3" width="8" height="8" rx="2" fill="currentColor" opacity="0.55" />
      <rect x="3" y="13" width="8" height="8" rx="2" fill="currentColor" opacity="0.55" />
      <rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor" />
    </svg>
  );
}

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
      style.dataset.plugin = SECTION_ID;
      style.textContent = CONTROL_CENTER_CSS;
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

  // Register Control Center settings section
  if (typeof ctx?.slots?.inject === 'function') {
    const WrappedSection = (props: { ctx: any; t: (key: string, params?: Record<string, unknown>) => string }) => (
      <ModuleErrorBoundary label="Better DeepSeek Harness">
        <ControlCenterSection
          ctx={props.ctx}
          t={props.t}
          onStatusUpdated={(next) => {
            void reconcileClientModules(next);
          }}
        />
      </ModuleErrorBoundary>
    );

    ctx.effect(() =>
      ctx.slots.inject('settings.section', () =>
        ctx.slots.register(
          {
            name: 'settings.section',
            id: SECTION_ID,
            order: 15,
            label: () => t('settings.nav'),
            locale: NS,
            inject: () => ({ ctx, t }),
          },
          WrappedSection,
        ),
      ),
    );

    ctx.effect(() =>
      ctx.slots.inject('settings.section.icon', () =>
        ctx.slots.register({ name: 'settings.section.icon', id: SECTION_ID, locale: NS }, BundleNavIcon),
      ),
    );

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
            id: `${SECTION_ID}-feedback`,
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
