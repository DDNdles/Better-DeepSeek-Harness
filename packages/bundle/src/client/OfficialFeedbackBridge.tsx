import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Input, SegmentedControl } from '@deepseek-ai/dsh-client-ui-primitives';
import { MODULE_CATALOG, type ModuleId } from '@bdsh/shared';
import {
  buildFeedbackDraft,
  copyMarkdownToClipboard,
  FEEDBACK_KINDS,
  findOfficialFeedbackDialog,
  locateOfficialDialogParts,
  openGitHubIssue,
  readOfficialFeedbackDraft,
  type FeedbackKind,
  type OfficialDialogParts,
} from './feedback.js';
import { fetchControlStatus, type ControlStatusResponse } from './rpc.js';

type Translator = (key: string, params?: Record<string, unknown>) => string;
type FeedbackTarget = 'official' | 'bdsh';

interface OfficialFeedbackBridgeProps {
  readonly ctx: any;
  readonly t: Translator;
}

interface AttachedDialog {
  readonly parts: OfficialDialogParts;
  readonly switcherHost: HTMLDivElement;
  readonly panelHost: HTMLDivElement;
  readonly origBodyDisplay: string;
  readonly origFooterDisplay: string;
}

/**
 * Integrates an "Official / Better DSH" mode switcher directly inside DSH's
 * built-in "Submit feedback" modal. Official mode leaves DSH's native form
 * completely untouched; switching to Better DSH replaces the body/footer with
 * a matching GitHub Issue prefill form (reusing any text already typed).
 */
export function OfficialFeedbackBridge({ ctx, t }: OfficialFeedbackBridgeProps) {
  const [attached, setAttached] = useState<AttachedDialog | null>(null);
  const [target, setTarget] = useState<FeedbackTarget>('official');
  const [kind, setKind] = useState<FeedbackKind>('bug');
  const [moduleId, setModuleId] = useState<ModuleId | 'all'>('all');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [officialCategory, setOfficialCategory] = useState('');
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [statusCache, setStatusCache] = useState<ControlStatusResponse | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
      return;
    }

    let current: AttachedDialog | null = null;

    const detach = () => {
      if (!current) return;
      current.parts.body.style.display = current.origBodyDisplay;
      if (current.parts.footer) {
        current.parts.footer.style.display = current.origFooterDisplay;
      }
      current.switcherHost.remove();
      current.panelHost.remove();
      current = null;
      setAttached(null);
      setTarget('official');
      setTitle('');
      setDetails('');
      setOfficialCategory('');
      setNotice(null);
    };

    const sync = () => {
      const dialog = findOfficialFeedbackDialog(document);
      if (dialog === current?.parts.dialog) return;
      detach();
      if (!dialog) return;

      const parts = locateOfficialDialogParts(dialog);
      if (!parts) return;

      for (const stale of dialog.querySelectorAll('[data-bdsh-feedback-portal]')) {
        stale.remove();
      }

      const switcherHost = document.createElement('div');
      switcherHost.dataset.bdshFeedbackPortal = 'switcher';
      switcherHost.className = 'bdsh-official-switcher-host';

      const panelHost = document.createElement('div');
      panelHost.dataset.bdshFeedbackPortal = 'panel';
      panelHost.className = 'bdsh-official-panel-host';

      parts.content.insertBefore(switcherHost, parts.body);
      parts.content.insertBefore(panelHost, parts.body);

      current = {
        parts,
        switcherHost,
        panelHost,
        origBodyDisplay: parts.body.style.display,
        origFooterDisplay: parts.footer ? parts.footer.style.display : '',
      };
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

  // Toggle visibility of official body/footer when switching between Official and Better DSH
  useEffect(() => {
    if (!attached) return;
    if (target === 'bdsh') {
      attached.parts.body.style.display = 'none';
      if (attached.parts.footer) {
        attached.parts.footer.style.display = 'none';
      }
    } else {
      attached.parts.body.style.display = attached.origBodyDisplay;
      if (attached.parts.footer) {
        attached.parts.footer.style.display = attached.origFooterDisplay;
      }
    }
  }, [attached, target]);

  // Pre-fetch Better DSH diagnostics while the modal is open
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

  const handleTargetChange = (next: FeedbackTarget) => {
    if (next === 'bdsh' && target === 'official') {
      const official = readOfficialFeedbackDraft(attached.parts.body);
      if (official.category) setOfficialCategory(official.category);
      if (!details.trim() && official.details.trim()) {
        setDetails(official.details);
      }
    }
    setNotice(null);
    setTarget(next);
  };

  const buildCurrentDraft = async () => {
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
      officialCategory,
      title,
      details,
      includeDiagnostics,
      status,
    });
  };

  const handleSubmit = async () => {
    const draft = await buildCurrentDraft();
    const opened = openGitHubIssue(draft.url);
    if (opened) {
      setNotice(draft.truncated ? t('feedback.openedTruncated') : t('feedback.opened'));
    } else {
      await copyMarkdownToClipboard(draft.body);
      setNotice(t('feedback.popupBlocked'));
    }
  };

  const handleCopy = async () => {
    const draft = await buildCurrentDraft();
    const ok = await copyMarkdownToClipboard(draft.body);
    setNotice(ok ? t('feedback.copied') : t('feedback.copyFailed'));
  };

  const targetOptions = [
    { value: 'official' as const, label: t('feedback.tabOfficial') },
    { value: 'bdsh' as const, label: t('feedback.tabBdsh') },
  ];

  return (
    <>
      {createPortal(
        <div className="bdsh-official-switcher">
          <SegmentedControl
            id="bdsh-feedback-target"
            value={target}
            options={targetOptions}
            onChange={handleTargetChange}
            label={t('feedback.targetLabel')}
          />
        </div>,
        attached.switcherHost,
      )}
      {target === 'bdsh' &&
        createPortal(
          <div className="bdsh-feedback-form">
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
              <label className="bdsh-field-label" htmlFor="bdsh-official-module">
                {t('feedback.moduleLabel')}
              </label>
              <select
                id="bdsh-official-module"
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

            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('feedback.titlePlaceholder')}
            />

            <textarea
              className="bdsh-textarea"
              aria-label={t('feedback.detailsLabel')}
              placeholder={t('feedback.detailsPlaceholder')}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />

            <label className="bdsh-checkbox-row">
              <input
                type="checkbox"
                checked={includeDiagnostics}
                onChange={(e) => setIncludeDiagnostics(e.target.checked)}
              />
              <span>{t('feedback.includeDiagnostics')}</span>
            </label>

            <Button
              variant="primary"
              className="bdsh-modal-submit"
              onClick={() => void handleSubmit()}
            >
              {t('feedback.submitToGitHub')}
            </Button>

            <div className="bdsh-modal-footer-meta">
              <span className="bdsh-modal-hint">{notice ?? t('feedback.prefillHint')}</span>
              <button type="button" className="bdsh-link-btn" onClick={() => void handleCopy()}>
                {t('feedback.copyMarkdown')}
              </button>
            </div>
          </div>,
          attached.panelHost,
        )}
    </>
  );
}
