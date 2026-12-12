import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@deepseek-ai/dsh-client-ui-primitives';
import { MODULE_CATALOG, type ModuleId } from '@bdsh/shared';
import {
  buildFeedbackDraft,
  copyMarkdownToClipboard,
  FEEDBACK_KINDS,
  findOfficialFeedbackDialog,
  openGitHubIssue,
  readOfficialFeedbackDraft,
  type FeedbackKind,
} from './feedback.js';
import { fetchControlStatus, type ControlStatusResponse } from './rpc.js';

type Translator = (key: string, params?: Record<string, unknown>) => string;

interface OfficialFeedbackBridgeProps {
  readonly ctx: any;
  readonly t: Translator;
}

function GitHubGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

interface AttachedDialog {
  readonly dialog: HTMLElement;
  readonly host: HTMLDivElement;
}

/**
 * Seamlessly integrates a Better DSH GitHub Issue action into DSH's official
 * "Submit feedback" modal via a portal, reusing whatever category & text the
 * user already entered in the official dialog without touching official submission.
 */
export function OfficialFeedbackBridge({ ctx, t }: OfficialFeedbackBridgeProps) {
  const [attached, setAttached] = useState<AttachedDialog | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [kind, setKind] = useState<FeedbackKind>('bug');
  const [moduleId, setModuleId] = useState<ModuleId | 'all'>('all');
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [statusCache, setStatusCache] = useState<ControlStatusResponse | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [lastMarkdown, setLastMarkdown] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
      return;
    }

    let current: AttachedDialog | null = null;

    const detach = () => {
      if (current) {
        current.host.remove();
        current = null;
        setAttached(null);
        setExpanded(false);
        setFeedbackNotice(null);
        setLastMarkdown(null);
      }
    };

    const sync = () => {
      const dialog = findOfficialFeedbackDialog(document);
      if (dialog === current?.dialog) return;
      detach();
      if (!dialog) return;

      const existing = dialog.querySelector('[data-bdsh-feedback-portal="true"]');
      if (existing) existing.remove();

      const host = document.createElement('div');
      host.dataset.bdshFeedbackPortal = 'true';
      host.className = 'bdsh-official-portal';
      dialog.appendChild(host);
      current = { dialog, host };
      setAttached(current);
    };

    sync();
    const observer = new MutationObserver(() => sync());
    observer.observe(document.body, { childList: true });

    return () => {
      observer.disconnect();
      detach();
    };
  }, []);

  useEffect(() => {
    if (!attached) return;
    const controller = new AbortController();
    fetchControlStatus(ctx, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setStatusCache(res);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [attached, ctx]);

  if (!attached) return null;

  const buildCurrentDraft = async () => {
    const official = readOfficialFeedbackDraft(attached.dialog);
    let status = statusCache;
    if (!status && includeDiagnostics) {
      try {
        status = await fetchControlStatus(ctx);
        setStatusCache(status);
      } catch {
        // Proceed without live host snapshot if RPC is unavailable
      }
    }
    return buildFeedbackDraft({
      kind,
      moduleId,
      officialCategory: official.category,
      details: official.details,
      includeDiagnostics,
      status,
    });
  };

  const handleOpenIssue = async () => {
    const draft = await buildCurrentDraft();
    setLastMarkdown(draft.body);
    const opened = openGitHubIssue(draft.url);
    if (opened) {
      setFeedbackNotice(
        draft.truncated ? t('feedback.openedTruncated') : t('feedback.opened'),
      );
    } else {
      await copyMarkdownToClipboard(draft.body);
      setFeedbackNotice(t('feedback.popupBlocked'));
    }
  };

  const handleCopy = async () => {
    const draft = lastMarkdown ? { body: lastMarkdown } : await buildCurrentDraft();
    const ok = await copyMarkdownToClipboard(draft.body);
    setFeedbackNotice(ok ? t('feedback.copied') : t('feedback.copyFailed'));
  };

  return createPortal(
    <div className="bdsh-official-bridge">
      <div className="bdsh-official-divider">
        <span>{t('feedback.bridgeLabel')}</span>
        <button
          type="button"
          className="bdsh-link-btn"
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? t('feedback.hideOptions') : t('feedback.showOptions')}
        </button>
      </div>

      {expanded && (
        <div className="bdsh-official-options">
          <div className="bdsh-chip-row" role="group" aria-label={t('feedback.typeLabel')}>
            {FEEDBACK_KINDS.map((item) => (
              <button
                key={item}
                type="button"
                className={kind === item ? 'bdsh-chip bdsh-chip-active' : 'bdsh-chip'}
                aria-pressed={kind === item}
                onClick={() => setKind(item)}
              >
                {t(`feedback.types.${item}`)}
              </button>
            ))}
          </div>

          <div className="bdsh-field-row">
            <label className="bdsh-field-label" htmlFor="bdsh-bridge-module">
              {t('feedback.moduleLabel')}
            </label>
            <select
              id="bdsh-bridge-module"
              className="bdsh-select"
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value as ModuleId | 'all')}
            >
              <option value="all">{t('feedback.moduleAll')}</option>
              {MODULE_CATALOG.map((mod) => (
                <option key={mod.id} value={mod.id}>
                  {t(`settings.modules.${mod.id}.name`)} ({mod.id})
                </option>
              ))}
            </select>
          </div>

          <label className="bdsh-checkbox-row">
            <input
              type="checkbox"
              checked={includeDiagnostics}
              onChange={(e) => setIncludeDiagnostics(e.target.checked)}
            />
            <span>{t('feedback.includeDiagnostics')}</span>
          </label>
        </div>
      )}

      <Button
        variant="outline"
        className="bdsh-official-submit"
        onClick={() => void handleOpenIssue()}
      >
        <GitHubGlyph />
        <span>{t('feedback.submitToGitHub')}</span>
      </Button>

      {feedbackNotice && (
        <div className="bdsh-bridge-notice">
          <span>{feedbackNotice}</span>
          <button
            type="button"
            className="bdsh-link-btn"
            onClick={() => void handleCopy()}
          >
            {t('feedback.copyMarkdown')}
          </button>
        </div>
      )}
    </div>,
    attached.host,
  );
}
