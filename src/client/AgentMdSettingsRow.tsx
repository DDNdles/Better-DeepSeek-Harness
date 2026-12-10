import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  IconCheckOutlineRegular,
  IconChevronDownOutlineRegular,
  IconCopyOutlineRegular,
  IconEditOutlineRegular,
  IconFolderOpenOutlineRegular,
  IconGlobeOutlineRegular,
  IconRefreshOutlineRegular,
  IconSaveOutlineRegular,
  IconSparkleRegular,
  IconTrashOutlineRegular,
  IconWarningOutlineRegular,
  MarkdownText,
  Menu,
  Modal,
  PathLabel,
  Pill,
  RiskConfirmation,
  SegmentedControl,
  Tag,
  Toast,
  Tooltip,
  writeClipboard,
  type MenuEntry,
  type SegmentedControlOption,
  type TagTone,
} from '@deepseek-ai/dsh-client-ui-primitives';
import { getStarterTemplate } from '../core/templates.js';
import {
  ALL_WORKSPACE_CANDIDATES,
  DEFAULT_CHAIN_BUDGET_BYTES,
  DEFAULT_MAX_SOURCE_BYTES,
  type DeleteDocumentResult,
  type InstructionDocument,
  type InstructionOverview,
  type InstructionTargetSummary,
  type SaveDocumentResult,
  type WorkspaceCandidateName,
} from '../core/types.js';
import { GLOBAL_AGENTS_TARGET_ID, GLOBAL_DSH_TARGET_ID, makeWorkspaceTargetId } from '../core/targets.js';
import { RemoteCallError, rpc } from './rpc.js';

type Translator = (key: string, params?: Record<string, string | number>) => string;
type ViewMode = 'edit' | 'split' | 'preview';

interface ToastNotice {
  seq: number;
  text: string;
  tone?: 'default' | 'success' | 'warning' | 'error';
}

const textEncoder = new TextEncoder();

function measureUtf8Bytes(text: string): number {
  return textEncoder.encode(text).length;
}

function measureLines(text: string): number {
  if (text.length === 0) return 0;
  let count = 1;
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) count += 1;
  }
  return count;
}

function formatByteSize(bytes: number): string {
  const value = Math.max(0, bytes);
  if (value < 1024) return `${value} B`;
  const kb = value / 1024;
  if (kb < 1024) return `${kb >= 10 ? kb.toFixed(0) : kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function activeLocaleCode(ctx: any): string {
  try {
    const snap = ctx?.locale?.getSnapshot?.();
    if (typeof snap?.active === 'string' && snap.active) return snap.active;
  } catch {
    // Fallback below.
  }
  return typeof navigator !== 'undefined' ? navigator.language || 'en' : 'en';
}

export function AgentMdSettingsRow({ ctx, t }: { ctx: any; t: Translator }) {
  const [overview, setOverview] = useState<InstructionOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [targetMenuOpen, setTargetMenuOpen] = useState(false);
  const [activeTargetId, setActiveTargetId] = useState<string>(GLOBAL_DSH_TARGET_ID);
  const [doc, setDoc] = useState<InstructionDocument | null>(null);
  const [draft, setDraft] = useState('');
  const [docLoading, setDocLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editorError, setEditorError] = useState('');
  const [conflictActive, setConflictActive] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('split');

  const [pendingTargetId, setPendingTargetId] = useState<string | null>(null);
  const [confirmDiscardClose, setConfirmDiscardClose] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteAcknowledged, setDeleteAcknowledged] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const toastSeq = useRef(0);

  const pushToast = useCallback((text: string, tone: ToastNotice['tone'] = 'default') => {
    toastSeq.current += 1;
    setToast({ seq: toastSeq.current, text, tone });
  }, []);

  const loadOverview = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const data = await rpc<InstructionOverview>(ctx, 'overview', {}, signal);
        if (signal?.aborted) return;
        setOverview(data);
        setOverviewError('');
      } catch (cause) {
        if (signal?.aborted) return;
        setOverviewError(cause instanceof Error ? cause.message : t('errors.loadOverview'));
      } finally {
        if (!signal?.aborted) setOverviewLoading(false);
      }
    },
    [ctx, t],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadOverview(controller.signal);
    return () => controller.abort();
  }, [loadOverview]);

  const loadDocument = useCallback(
    async (targetId: string, signal?: AbortSignal) => {
      setDocLoading(true);
      setEditorError('');
      setConflictActive(false);
      try {
        const loaded = await rpc<InstructionDocument>(ctx, 'read', { targetId }, signal);
        if (signal?.aborted) return;
        setActiveTargetId(targetId);
        setDoc(loaded);
        setDraft(loaded.content);
      } catch (cause) {
        if (signal?.aborted) return;
        setEditorError(cause instanceof Error ? cause.message : t('errors.loadDocument'));
      } finally {
        if (!signal?.aborted) setDocLoading(false);
      }
    },
    [ctx, t],
  );

  const isDirty = useMemo(() => {
    if (!doc) return false;
    return draft !== doc.content;
  }, [doc, draft]);

  const openEditor = useCallback(
    (initialTargetId?: string) => {
      const targetId = initialTargetId ?? activeTargetId ?? GLOBAL_DSH_TARGET_ID;
      setModalOpen(true);
      setConfirmDiscardClose(false);
      setPendingTargetId(null);
      setConflictActive(false);
      void loadOverview();
      void loadDocument(targetId);
    },
    [activeTargetId, loadDocument, loadOverview],
  );

  const requestCloseModal = useCallback(() => {
    if (saving) return;
    if (isDirty) {
      setConfirmDiscardClose(true);
      return;
    }
    setModalOpen(false);
    setConfirmDiscardClose(false);
    setPendingTargetId(null);
    setConflictActive(false);
  }, [isDirty, saving]);

  const requestSwitchTarget = useCallback(
    (nextTargetId: string) => {
      setTargetMenuOpen(false);
      if (nextTargetId === activeTargetId) return;
      if (isDirty) {
        setPendingTargetId(nextTargetId);
        return;
      }
      void loadDocument(nextTargetId);
    },
    [activeTargetId, isDirty, loadDocument],
  );

  const confirmPendingAction = useCallback(() => {
    if (confirmDiscardClose) {
      setConfirmDiscardClose(false);
      setModalOpen(false);
      setConflictActive(false);
      if (doc) setDraft(doc.content);
      return;
    }
    if (pendingTargetId) {
      const next = pendingTargetId;
      setPendingTargetId(null);
      void loadDocument(next);
    }
  }, [confirmDiscardClose, doc, loadDocument, pendingTargetId]);

  const handleSave = useCallback(
    async (force = false) => {
      if (!doc || saving) return;
      setSaving(true);
      setEditorError('');
      try {
        const result = await rpc<SaveDocumentResult>(ctx, 'save', {
          targetId: doc.target.id,
          content: draft,
          expectedHash: doc.target.hash,
          force,
        });
        setDoc(result.document);
        setDraft(result.document.content);
        setConflictActive(false);
        await loadOverview();
        pushToast(result.created ? t('toast.created') : t('toast.saved'), 'success');
      } catch (cause) {
        if (cause instanceof RemoteCallError && cause.code === 'agentMd/conflict') {
          setConflictActive(true);
          setEditorError(t('errors.conflict'));
        } else {
          setEditorError(cause instanceof Error ? cause.message : t('errors.save'));
        }
      } finally {
        setSaving(false);
      }
    },
    [ctx, doc, draft, loadOverview, pushToast, saving, t],
  );

  const handleDelete = useCallback(async () => {
    if (!doc || saving) return;
    setSaving(true);
    setEditorError('');
    try {
      const result = await rpc<DeleteDocumentResult>(ctx, 'delete', {
        targetId: doc.target.id,
        expectedHash: doc.target.hash,
        force: false,
      });
      setConfirmDeleteOpen(false);
      setDeleteAcknowledged(false);
      if (result.deleted) {
        pushToast(t('toast.deleted'), 'success');
      }
      await loadOverview();
      await loadDocument(doc.target.id);
    } catch (cause) {
      setConfirmDeleteOpen(false);
      if (cause instanceof RemoteCallError && cause.code === 'agentMd/conflict') {
        setConflictActive(true);
        setEditorError(t('errors.conflict'));
      } else {
        setEditorError(cause instanceof Error ? cause.message : t('errors.delete'));
      }
    } finally {
      setSaving(false);
    }
  }, [ctx, doc, loadDocument, loadOverview, pushToast, saving, t]);

  const handleInsertTemplate = useCallback(() => {
    if (!doc) return;
    const template = getStarterTemplate(doc.target.scope, activeLocaleCode(ctx));
    setDraft((current) => (current.trim().length === 0 ? template : `${current.trimEnd()}\n\n${template}`));
    textareaRef.current?.focus();
  }, [ctx, doc]);

  const handleCopyPath = useCallback(async () => {
    if (!doc) return;
    try {
      await writeClipboard(doc.target.absolutePath);
      pushToast(t('toast.pathCopied'), 'default');
    } catch {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(doc.target.absolutePath).catch(() => undefined);
        pushToast(t('toast.pathCopied'), 'default');
      }
    }
  }, [doc, pushToast, t]);

  const handleModalKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        event.stopPropagation();
        if (doc && (isDirty || !doc.target.exists)) {
          void handleSave(false);
        }
      }
    },
    [doc, handleSave, isDirty],
  );

  const handleTextareaKeyDown = useCallback((event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Tab') return;
    event.preventDefault();
    const el = event.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    setDraft((current) => `${current.slice(0, start)}  ${current.slice(end)}`);
    requestAnimationFrame(() => {
      el.selectionStart = start + 2;
      el.selectionEnd = start + 2;
    });
  }, []);

  const primaryGlobal = useMemo<InstructionTargetSummary | undefined>(
    () => overview?.targets.find((item) => item.id === GLOBAL_DSH_TARGET_ID),
    [overview],
  );

  const activeWorkspace = useMemo(() => {
    if (!overview || !doc?.target.workspaceId) return undefined;
    return overview.workspaces.find((ws) => ws.id === doc.target.workspaceId);
  }, [doc?.target.workspaceId, overview]);

  const menuEntries = useMemo<MenuEntry[]>(() => {
    const entries: MenuEntry[] = [];
    const globalTargets = (overview?.targets ?? []).filter(
      (item) => item.scope === 'global-dsh' || item.scope === 'global-agents',
    );
    entries.push({ type: 'label', id: 'group-global', text: t('targets.globalGroup') });
    for (const item of globalTargets) {
      entries.push({
        id: item.id,
        icon: <IconGlobeOutlineRegular size={14} />,
        label: (
          <span className="dam-menu-option">
            <span className="dam-menu-option-head">
              <span className="dam-menu-option-title">
                {item.id === GLOBAL_DSH_TARGET_ID ? t('targets.primaryGlobal') : t('targets.sharedGlobal')}
              </span>
              {item.exists ? (
                <Tag tone="outline">{formatByteSize(item.bytes)}</Tag>
              ) : (
                <Tag tone="quiet">{t('status.notCreated')}</Tag>
              )}
            </span>
            <span className="dam-menu-option-desc">{item.displayPath}</span>
          </span>
        ),
      });
    }

    const workspaces = overview?.workspaces ?? [];
    if (workspaces.length > 0) {
      entries.push({ type: 'separator', id: 'sep-workspaces' });
      entries.push({ type: 'label', id: 'group-workspaces', text: t('targets.workspaceGroup') });
      for (const ws of workspaces) {
        const defaultTargetId = makeWorkspaceTargetId(ws.id, 'AGENTS.md');
        const hasAny = ws.existingFiles.length > 0;
        entries.push({
          id: defaultTargetId,
          icon: <IconFolderOpenOutlineRegular size={14} />,
          label: (
            <span className="dam-menu-option">
              <span className="dam-menu-option-head">
                <span className="dam-menu-option-title">{ws.title}</span>
                {hasAny ? (
                  <Tag tone="outline">{ws.existingFiles.join(' · ')}</Tag>
                ) : (
                  <Tag tone="quiet">{t('status.notCreated')}</Tag>
                )}
              </span>
              <span className="dam-menu-option-desc">{ws.path}</span>
            </span>
          ),
        });
      }
    }
    return entries;
  }, [overview, t]);

  const viewOptions = useMemo<readonly SegmentedControlOption<ViewMode>[]>(
    () => [
      { value: 'edit', label: t('editor.mode.edit') },
      { value: 'split', label: t('editor.mode.split') },
      { value: 'preview', label: t('editor.mode.preview') },
    ],
    [t],
  );

  const liveDraftBytes = useMemo(() => measureUtf8Bytes(draft), [draft]);
  const liveDraftLines = useMemo(() => measureLines(draft), [draft]);
  const chainMaxBytes = doc?.chainMaxBytes ?? overview?.budget.chainMaxBytes ?? DEFAULT_CHAIN_BUDGET_BYTES;
  const maxSourceBytes = doc?.maxSourceBytes ?? overview?.budget.maxSourceBytes ?? DEFAULT_MAX_SOURCE_BYTES;
  const liveBudgetPercent = Math.round((liveDraftBytes / Math.max(1, chainMaxBytes)) * 100);
  const budgetTone: TagTone =
    liveDraftBytes > chainMaxBytes || liveDraftBytes > maxSourceBytes
      ? 'danger'
      : liveBudgetPercent >= 80
        ? 'warning'
        : 'outline';

  const currentSelectorLabel = useMemo(() => {
    if (!doc) return t('targets.primaryGlobal');
    if (doc.target.id === GLOBAL_DSH_TARGET_ID) return `${t('targets.primaryGlobal')} · ${doc.target.displayPath}`;
    if (doc.target.id === GLOBAL_AGENTS_TARGET_ID) return `${t('targets.sharedGlobal')} · ${doc.target.displayPath}`;
    return `${doc.target.workspaceTitle ?? doc.target.workspaceId} · ${doc.target.fileName}`;
  }, [doc, t]);

  const rowSummaryTag = useMemo(() => {
    if (overviewLoading) return <Tag tone="quiet">{t('status.loading')}</Tag>;
    if (!overview) return null;
    if (primaryGlobal?.exists) {
      return (
        <Tag tone={overview.budget.globalOverBudget ? 'danger' : 'outline'}>
          {primaryGlobal.displayPath} · {formatByteSize(primaryGlobal.bytes)}
        </Tag>
      );
    }
    return <Tag tone="quiet">{t('row.globalNotCreated', { path: `${overview.dshHomeDisplay}/AGENTS.md` })}</Tag>;
  }, [overview, overviewLoading, primaryGlobal, t]);

  return (
    <>
      <div className="dam-row" data-testid="dsh-agent-md-general-row">
        <div className="dam-row-text">
          <div className="dam-row-title-line">
            <span className="dam-row-title">{t('row.title')}</span>
          </div>
          <p className="dam-row-desc">{t('row.description')}</p>
          <div className="dam-row-meta">
            {rowSummaryTag}
            {overview && overview.existingWorkspaceCount > 0 ? (
              <Tag tone="quiet">
                {t('row.workspaceCount', { count: overview.existingWorkspaceCount })}
              </Tag>
            ) : null}
            {overviewError ? <Tag tone="danger">{overviewError}</Tag> : null}
          </div>
        </div>

        <div className="dam-row-actions">
          <Button
            variant="outline"
            size="md"
            icon={<IconEditOutlineRegular size={16} />}
            onClick={() => openEditor(GLOBAL_DSH_TARGET_ID)}
          >
            {t('row.editButton')}
          </Button>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={requestCloseModal}
        title={t('modal.title')}
        description={t('modal.description')}
        closeLabel={t('actions.close')}
        className="dam-modal"
        contentClassName="dam-modal-content"
        onKeyDownCapture={handleModalKeyDown}
        footer={
          <div className="dam-footer">
            <div className="dam-footer-meta">
              {isDirty ? (
                <Tag tone="warning">{t('status.unsaved')}</Tag>
              ) : doc?.target.exists ? (
                <Tag tone="success">
                  <IconCheckOutlineRegular size={12} aria-hidden="true" /> {t('status.synced')}
                </Tag>
              ) : (
                <Tag tone="quiet">{t('status.newFile')}</Tag>
              )}
              <span>
                {t('editor.stats', {
                  bytes: formatByteSize(liveDraftBytes),
                  lines: liveDraftLines,
                })}
              </span>
              <Tag tone={budgetTone}>
                {formatByteSize(liveDraftBytes)} / {formatByteSize(chainMaxBytes)}
              </Tag>
            </div>

            <div className="dam-footer-actions">
              {isDirty ? (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={saving}
                  onClick={() => {
                    if (doc) setDraft(doc.content);
                    setConflictActive(false);
                    setEditorError('');
                  }}
                >
                  {t('actions.discard')}
                </Button>
              ) : null}
              <Button variant="outline" size="md" disabled={saving} onClick={requestCloseModal}>
                {t('actions.close')}
              </Button>
              <Button
                variant="primary"
                size="md"
                icon={<IconSaveOutlineRegular size={16} />}
                disabled={saving || docLoading || !doc || (!isDirty && doc.target.exists)}
                onClick={() => void handleSave(false)}
              >
                {saving ? t('actions.saving') : doc?.target.exists ? t('actions.save') : t('actions.createAndSave')}
              </Button>
            </div>
          </div>
        }
      >
        <div className="dam-toolbar">
          <div className="dam-toolbar-left">
            <Menu
              open={targetMenuOpen}
              onClose={() => setTargetMenuOpen(false)}
              portal
              align="start"
              selectedId={activeWorkspace ? makeWorkspaceTargetId(activeWorkspace.id, 'AGENTS.md') : activeTargetId}
              listClassName="dam-target-menu"
              items={menuEntries}
              onSelect={(id) => requestSwitchTarget(id)}
              anchor={
                <button
                  type="button"
                  className="dam-selector"
                  aria-label={t('targets.selectLabel')}
                  aria-haspopup="menu"
                  aria-expanded={targetMenuOpen}
                  disabled={docLoading || saving}
                  onClick={() => setTargetMenuOpen((open) => !open)}
                >
                  <span className="dam-selector-icon" aria-hidden="true">
                    {doc?.target.scope === 'workspace' ? (
                      <IconFolderOpenOutlineRegular size={14} />
                    ) : (
                      <IconGlobeOutlineRegular size={14} />
                    )}
                  </span>
                  <span className="dam-selector-label">{currentSelectorLabel}</span>
                  <IconChevronDownOutlineRegular size={14} aria-hidden="true" />
                </button>
              }
            />

            <SegmentedControl<ViewMode>
              id="dam-view-mode"
              className="dam-view-control"
              label={t('editor.mode.label')}
              value={viewMode}
              options={viewOptions}
              onChange={setViewMode}
            />
          </div>

          <div className="dam-toolbar-right">
            <Tooltip label={t('actions.insertTemplate')} side="top" portal>
              <Button
                variant="ghost"
                size="sm"
                icon={<IconSparkleRegular size={14} />}
                disabled={docLoading || saving || !doc}
                onClick={handleInsertTemplate}
              >
                {t('actions.template')}
              </Button>
            </Tooltip>
            <Tooltip label={t('actions.copyPath')} side="top" portal>
              <Button
                variant="ghost"
                size="sm"
                aria-label={t('actions.copyPath')}
                icon={<IconCopyOutlineRegular size={14} />}
                disabled={!doc}
                onClick={() => void handleCopyPath()}
              />
            </Tooltip>
            <Tooltip label={t('actions.reload')} side="top" portal>
              <Button
                variant="ghost"
                size="sm"
                aria-label={t('actions.reload')}
                icon={<IconRefreshOutlineRegular size={14} />}
                disabled={docLoading || saving || !doc}
                onClick={() => {
                  if (doc) void loadDocument(doc.target.id);
                }}
              />
            </Tooltip>
            {doc?.target.exists ? (
              <Tooltip label={t('actions.delete')} side="top" portal>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t('actions.delete')}
                  icon={<IconTrashOutlineRegular size={14} />}
                  disabled={docLoading || saving}
                  onClick={() => {
                    setDeleteAcknowledged(false);
                    setConfirmDeleteOpen(true);
                  }}
                />
              </Tooltip>
            ) : null}
          </div>
        </div>

        {activeWorkspace ? (
          <div className="dam-candidate-bar">
            <div className="dam-pill-row" role="group" aria-label={t('targets.candidateLabel')}>
              {ALL_WORKSPACE_CANDIDATES.map((candidate: WorkspaceCandidateName) => {
                const candidateId = makeWorkspaceTargetId(activeWorkspace.id, candidate);
                const exists = activeWorkspace.existingFiles.includes(candidate);
                const active = activeTargetId === candidateId;
                return (
                  <Pill
                    key={candidate}
                    active={active}
                    aria-pressed={active}
                    onClick={() => requestSwitchTarget(candidateId)}
                  >
                    {exists ? <span className="dam-pill-dot" aria-hidden="true" /> : null}
                    {candidate}
                  </Pill>
                );
              })}
            </div>
          </div>
        ) : null}

        {doc ? (
          <div className="dam-meta-strip">
            <div className="dam-path-group">
              <PathLabel path={doc.target.absolutePath} className="dam-path-label" title={doc.target.absolutePath} />
            </div>
            <div className="dam-tag-group">
              <Tag tone="quiet">
                {doc.target.scope === 'global-dsh'
                  ? t('targets.primaryGlobal')
                  : doc.target.scope === 'global-agents'
                    ? t('targets.sharedGlobal')
                    : doc.target.tier === 'local'
                      ? t('targets.localOverlay')
                      : t('targets.projectBase')}
              </Tag>
              {doc.target.dedupedByDisplayPath ? (
                <Tag tone="warning">
                  {t('status.deduped', { winner: doc.target.dedupedByDisplayPath })}
                </Tag>
              ) : null}
            </div>
          </div>
        ) : null}

        {editorError ? (
          <div className={`dam-banner ${conflictActive ? 'is-warning' : 'is-error'}`} role="alert">
            <span className="dam-banner-main">
              <IconWarningOutlineRegular size={14} aria-hidden="true" />
              <span>{editorError}</span>
            </span>
            {conflictActive && doc ? (
              <span className="dam-banner-actions">
                <Button variant="outline" size="sm" disabled={saving} onClick={() => void loadDocument(doc.target.id)}>
                  {t('actions.reloadDisk')}
                </Button>
                <Button variant="primary" size="sm" disabled={saving} onClick={() => void handleSave(true)}>
                  {t('actions.forceSave')}
                </Button>
              </span>
            ) : null}
          </div>
        ) : null}

        {liveDraftBytes > chainMaxBytes ? (
          <div className="dam-banner is-warning">
            <span className="dam-banner-main">
              <IconWarningOutlineRegular size={14} aria-hidden="true" />
              <span>{t('warnings.overBudget', { limit: formatByteSize(chainMaxBytes) })}</span>
            </span>
          </div>
        ) : null}

        <div className={`dam-workspace ${viewMode === 'split' ? 'is-split' : ''}`}>
          {viewMode !== 'preview' ? (
            <div className="dam-editor-pane">
              <textarea
                ref={textareaRef}
                className="dam-textarea"
                spellCheck={false}
                disabled={docLoading || saving}
                value={draft}
                placeholder={docLoading ? t('status.loading') : t('editor.placeholder')}
                aria-label={t('editor.ariaLabel')}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
              />
            </div>
          ) : null}

          {viewMode !== 'edit' ? (
            <div className="dam-preview-pane">
              <div className="dam-preview-scroll">
                {draft.trim().length > 0 ? (
                  <MarkdownText text={draft} variant="body" />
                ) : (
                  <div className="dam-preview-empty">{t('editor.emptyPreview')}</div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={confirmDiscardClose || pendingTargetId !== null}
        onClose={() => {
          setConfirmDiscardClose(false);
          setPendingTargetId(null);
        }}
        title={t('confirm.unsavedTitle')}
        description={t('confirm.unsavedDesc')}
        closeLabel={t('actions.cancel')}
        tone="warning"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setConfirmDiscardClose(false);
                setPendingTargetId(null);
              }}
            >
              {t('actions.cancel')}
            </Button>
            <Button variant="primary" onClick={confirmPendingAction}>
              {t('confirm.discardConfirm')}
            </Button>
          </>
        }
      />

      <RiskConfirmation
        open={confirmDeleteOpen}
        title={t('confirm.deleteTitle')}
        description={t('confirm.deleteDesc', { path: doc?.target.displayPath ?? '' })}
        acknowledgeLabel={t('confirm.deleteAcknowledge')}
        acknowledged={deleteAcknowledged}
        onAcknowledgedChange={setDeleteAcknowledged}
        cancelLabel={t('actions.cancel')}
        closeLabel={t('actions.cancel')}
        confirmLabel={t('actions.delete')}
        disabled={saving}
        onCancel={() => {
          setConfirmDeleteOpen(false);
          setDeleteAcknowledged(false);
        }}
        onConfirm={() => void handleDelete()}
      />

      {toast ? (
        <Toast
          key={toast.seq}
          text={toast.text}
          tone={toast.tone}
          onDone={() => setToast((current) => (current?.seq === toast.seq ? null : current))}
        />
      ) : null}
    </>
  );
}
