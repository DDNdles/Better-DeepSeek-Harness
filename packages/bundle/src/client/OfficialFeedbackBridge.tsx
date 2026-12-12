import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Button,
  Checkbox,
  IconChevronDownOutlineRegular,
  Input,
  Menu,
  SegmentedControl,
  type MenuEntry,
} from '@deepseek-ai/dsh-client-ui-primitives';
import { MODULE_CATEGORIES, MODULE_CATALOG, type ModuleId } from '@bdsh/shared';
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
  const [moduleMenuOpen, setModuleMenuOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [officialCategory, setOfficialCategory] = useState('');
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [statusCache, setStatusCache] = useState<ControlStatusResponse | null>(null);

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
      setModuleMenuOpen(false);
      setTitle('');
      setDetails('');
      setOfficialCategory('');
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
      setModuleMenuOpen(false);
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

  const moduleMenuItems = useMemo<readonly MenuEntry[]>(() => {
    const entries: MenuEntry[] = [
      { id: 'all', label: t('feedback.moduleAll') },
    ];
    for (const cat of MODULE_CATEGORIES) {
      const items = MODULE_CATALOG.filter((m) => m.category === cat);
      if (items.length === 0) continue;
      entries.push({ type: 'separator', id: `sep-${cat}` });
      entries.push({ type: 'label', id: `lbl-${cat}`, text: t(`settings.categories.${cat}`) });
      for (const mod of items) {
        entries.push({
          id: mod.id,
          label: `${t(`settings.modules.${mod.id}.name`)} (${mod.id})`,
        });
      }
    }
    return entries;
  }, [t]);

  if (!attached) return null;

  const selectedModuleLabel =
    moduleId === 'all'
      ? t('feedback.moduleAll')
      : `${t(`settings.modules.${moduleId}.name`)} (${moduleId})`;

  const handleTargetChange = (next: FeedbackTarget) => {
    if (next === 'bdsh' && target === 'official') {
      const official = readOfficialFeedbackDraft(attached.parts.body);
      if (official.category) setOfficialCategory(official.category);
      if (!details.trim() && official.details.trim()) {
        setDetails(official.details);
      }
    }
    setTarget(next);
  };

  const handleSubmit = async () => {
    let status = statusCache;
    if (!status && includeDiagnostics) {
      try {
        status = await fetchControlStatus(ctx);
        setStatusCache(status);
      } catch {
        // Proceed without live host snapshot if RPC is unavailable
      }
    }
    const draft = buildFeedbackDraft({
      kind,
      moduleId,
      officialCategory,
      title,
      details,
      includeDiagnostics,
      status,
    });
    const opened = openGitHubIssue(draft.url);
    if (!opened) {
      await copyMarkdownToClipboard(draft.body);
    }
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
              <span className="bdsh-field-label">{t('feedback.moduleLabel')}</span>
              <Menu
                open={moduleMenuOpen}
                onClose={() => setModuleMenuOpen(false)}
                items={moduleMenuItems}
                selectedId={moduleId}
                onSelect={(id) => {
                  setModuleId(id as ModuleId | 'all');
                  setModuleMenuOpen(false);
                }}
                portal
                dense
                minWidthFromAnchor
                className="bdsh-module-menu-anchor"
                listClassName="bdsh-module-menu-list"
                anchor={
                  <button
                    type="button"
                    className="bdsh-menu-trigger"
                    aria-haspopup="menu"
                    aria-expanded={moduleMenuOpen}
                    onClick={() => setModuleMenuOpen((prev) => !prev)}
                  >
                    <span className="bdsh-menu-trigger-label">{selectedModuleLabel}</span>
                    <IconChevronDownOutlineRegular size={14} aria-hidden="true" />
                  </button>
                }
              />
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

            <Checkbox
              checked={includeDiagnostics}
              onChange={setIncludeDiagnostics}
              label={t('feedback.includeDiagnostics')}
              className="bdsh-diagnostics-check"
            />

            <Button
              variant="primary"
              className="bdsh-modal-submit"
              onClick={() => void handleSubmit()}
            >
              {t('feedback.submitToGitHub')}
            </Button>
          </div>,
          attached.panelHost,
        )}
    </>
  );
}
