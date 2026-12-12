import { useCallback, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  Button,
  Checkbox,
  IconChevronDownOutlineRegular,
  IconFolderCloseRegular,
  IconFolderOpenOutlineRegular,
  IconSearchOutlineRegular,
  IconTrashOutlineRegular,
  Input,
  Modal,
  SegmentedControl,
  Tag,
} from '@deepseek-ai/dsh-client-ui-primitives';
import {
  archiveGroupKey,
  filterArchives,
  groupArchives,
  restoreArchived,
  updateSelection,
  type ArchiveGroup,
  type ArchiveOrder,
  type ArchiveRow,
} from './archives.js';
import type { ArchiveServices, Source, Translator } from './dsh.js';
import { canDeleteArchived, deleteArchivedSessionsRpc } from './rpc.js';

const restoreEndpoint = 'workspace/unarchiveSession';
const MAX_DELETE_PREVIEW = 5;

type ActionFeedback =
  | { kind: 'restore'; restored: number; failed: number }
  | { kind: 'delete'; deleted: number; failed: number };

function useSource<T>(source: Source<T>): T {
  const subscribe = useCallback((listener: () => void) => source.subscribe(listener), [source]);
  const snapshot = useCallback(() => source.getSnapshot(), [source]);
  return useSyncExternalStore(subscribe, snapshot);
}

interface GroupProps {
  group: ArchiveGroup;
  ctx: ArchiveServices;
  t: Translator;
  dateFormat: Intl.DateTimeFormat;
  busy: boolean;
  filtered: boolean;
  collapsed: boolean;
  deleteEnabled: boolean;
  selectedIds: ReadonlySet<string>;
  onToggleCollapse: () => void;
  onToggleSelection: (ids: readonly string[], selected: boolean) => void;
  restore: (ids: readonly string[]) => void;
  requestDelete: (rows: readonly ArchiveRow[]) => void;
}

function ProjectGroup({
  group,
  ctx,
  t,
  dateFormat,
  busy,
  filtered,
  collapsed,
  deleteEnabled,
  selectedIds,
  onToggleCollapse,
  onToggleSelection,
  restore,
  requestDelete,
}: GroupProps) {
  const titleId = useId();
  const { project, rows } = group;
  const sources = useMemo(() => rows.map(row => ctx.remoteAccess.source('session', row.id, restoreEndpoint)),
    [ctx, rows]);
  const subscribe = useCallback((listener: () => void) => {
    const dispose = sources.map(source => source.subscribe(listener));
    return () => dispose.forEach(unsubscribe => unsubscribe());
  }, [sources]);
  const snapshot = useCallback(() => sources.map(source => source.getSnapshot() ? '1' : '0').join(''), [sources]);
  const access = useSyncExternalStore(subscribe, snapshot);
  const restorable = rows.filter((_, index) => access[index] === '1');
  const rowIds = useMemo(() => rows.map(row => row.id), [rows]);
  const selectedInGroup = rows.reduce((count, row) => count + (selectedIds.has(row.id) ? 1 : 0), 0);
  const allGroupSelected = rows.length > 0 && selectedInGroup === rows.length;

  return (
    <section className="dam-project" aria-labelledby={titleId}>
      <header className="dam-project-header">
        <Checkbox
          checked={allGroupSelected}
          disabled={busy}
          title={t('selectGroup')}
          onChange={checked => onToggleSelection(rowIds, checked)}
        />
        <button
          type="button"
          className="dam-project-toggle"
          aria-expanded={!collapsed}
          onClick={onToggleCollapse}
        >
          <IconChevronDownOutlineRegular
            size={15}
            className={collapsed ? 'dam-chevron dam-chevron-collapsed' : 'dam-chevron'}
            aria-hidden
          />
          {collapsed
            ? <IconFolderCloseRegular size={17} aria-hidden />
            : <IconFolderOpenOutlineRegular size={17} aria-hidden />}
          <div className="dam-heading">
            <div className="dam-project-title-row">
              <h3 id={titleId}>{project?.title ?? t('ungrouped')}</h3>
              <Tag tone="quiet">{rows.length}</Tag>
              {selectedInGroup > 0 && (
                <Tag tone="info">{t('selectedCount', { count: selectedInGroup })}</Tag>
              )}
            </div>
            {project && <div className="dam-muted dam-ellipsize" title={project.path}>{project.path}</div>}
          </div>
        </button>
        {restorable.length > 1 && (
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => restore(restorable.map(row => row.id))}>
            {t(filtered ? 'restoreShown' : 'restoreGroup')}
          </Button>
        )}
      </header>
      {!collapsed && (
        <ul className="dam-list">
          {rows.map((row, index) => {
            const isSelected = selectedIds.has(row.id);
            return (
              <li className={isSelected ? 'dam-row dam-row-selected' : 'dam-row'} key={row.id}>
                <Checkbox
                  checked={isSelected}
                  disabled={busy}
                  title={t('selectSession', { title: row.title })}
                  onChange={checked => onToggleSelection([row.id], checked)}
                />
                <div className="dam-heading">
                  <div className="dam-ellipsize" title={row.title}>{row.title}</div>
                  {row.updatedAt && Number.isFinite(row.updatedAt) ? (
                    <time className="dam-muted" dateTime={new Date(row.updatedAt).toISOString()}>
                      {t('updated', { date: dateFormat.format(row.updatedAt) })}
                    </time>
                  ) : row.cwd && <div className="dam-muted dam-ellipsize" title={row.cwd}>{row.cwd}</div>}
                </div>
                <div className="dam-row-actions">
                  {access[index] === '1' && (
                    <Button variant="outline" size="sm" disabled={busy}
                      aria-label={t('restoreSession', { title: row.title })} onClick={() => restore([row.id])}>
                      {t('restore')}
                    </Button>
                  )}
                  {deleteEnabled && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="dam-delete-btn"
                      disabled={busy}
                      title={t('delete')}
                      aria-label={t('deleteSession', { title: row.title })}
                      onClick={() => requestDelete([row])}
                    >
                      <IconTrashOutlineRegular size={15} aria-hidden />
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function ArchiveSettings({ ctx, t }: { ctx: ArchiveServices; t: Translator }) {
  const workspace = useSource(ctx.workspaces.list);
  const sessions = useSource(ctx.sessions.list);
  const { active } = useSource(ctx.locale);
  const dateFormat = useMemo(() => new Intl.DateTimeFormat(active, { dateStyle: 'medium', timeStyle: 'short' }), [active]);
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<ArchiveOrder>('newest');
  const [busyMode, setBusyMode] = useState<'restore' | 'delete' | null>(null);
  const [feedback, setFeedback] = useState<ActionFeedback>();
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string> | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [pendingDelete, setPendingDelete] = useState<readonly ArchiveRow[]>([]);
  const mutating = useRef(false);
  const sortId = useId();
  const busy = busyMode !== null;
  const deleteEnabled = useMemo(() => canDeleteArchived(ctx), [ctx]);

  const { items, archivedSessionIds } = workspace;
  const groups = useMemo(() => groupArchives(items, archivedSessionIds, sessions.byId, order),
    [items, archivedSessionIds, sessions.byId, order]);
  const filtered = query.trim().length > 0;
  const ungrouped = t('ungrouped');
  const visible = useMemo(() => filtered ? filterArchives(groups, query, ungrouped) : groups,
    [filtered, groups, query, ungrouped]);

  const visibleRows = useMemo(() => visible.flatMap(group => group.rows), [visible]);
  const visibleRowIds = useMemo(() => visibleRows.map(row => row.id), [visibleRows]);
  const selectedVisibleRows = useMemo(
    () => visibleRows.filter(row => selectedIds.has(row.id)),
    [visibleRows, selectedIds],
  );
  const selectedVisibleIds = useMemo(
    () => selectedVisibleRows.map(row => row.id),
    [selectedVisibleRows],
  );
  const allVisibleSelected = visibleRows.length > 0 && selectedVisibleRows.length === visibleRows.length;

  const visibleGroupKeys = useMemo(() => visible.map(archiveGroupKey), [visible]);
  const effectiveCollapsedGroups = collapsedGroups ?? new Set(visibleGroupKeys);
  const allVisibleCollapsed = visibleGroupKeys.length > 0
    && visibleGroupKeys.every(key => effectiveCollapsedGroups.has(key));

  const toggleGroupCollapse = useCallback((key: string) => {
    setCollapsedGroups(prev => {
      const next = new Set(prev ?? visibleGroupKeys);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, [visibleGroupKeys]);

  const toggleAllGroupsCollapse = useCallback(() => {
    setCollapsedGroups(prev => {
      const next = new Set(prev ?? visibleGroupKeys);
      if (allVisibleCollapsed) {
        for (const key of visibleGroupKeys) next.delete(key);
      } else {
        for (const key of visibleGroupKeys) next.add(key);
      }
      return next;
    });
  }, [allVisibleCollapsed, visibleGroupKeys]);

  const handleToggleSelection = useCallback((ids: readonly string[], selected: boolean) => {
    setSelectedIds(prev => updateSelection(prev, ids, selected));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  async function restore(ids: readonly string[]) {
    if (mutating.current || ids.length === 0) return;
    mutating.current = true;
    setBusyMode('restore');
    setFeedback(undefined);
    try {
      const result = await restoreArchived(ids,
        id => ctx.workspaces.list.getSnapshot().archivedSessionIds.includes(id),
        id => ctx.remoteAccess.source('session', id, restoreEndpoint).getSnapshot(),
        id => ctx.workspaces.unarchiveSession(id),
      );
      setFeedback({ kind: 'restore', ...result });
      const stillArchived = new Set(ctx.workspaces.list.getSnapshot().archivedSessionIds);
      setSelectedIds(prev => {
        const next = new Set<string>();
        for (const id of prev) {
          if (stillArchived.has(id)) next.add(id);
        }
        return next;
      });
    } finally {
      mutating.current = false;
      setBusyMode(null);
    }
  }

  async function confirmPermanentDelete() {
    if (mutating.current || pendingDelete.length === 0) return;
    const ids = pendingDelete.map(row => row.id);
    mutating.current = true;
    setBusyMode('delete');
    setFeedback(undefined);
    try {
      const result = await deleteArchivedSessionsRpc(ctx, ids);
      setFeedback({ kind: 'delete', deleted: result.deleted, failed: result.failed });
      if (result.deletedIds.length > 0) {
        setSelectedIds(prev => updateSelection(prev, result.deletedIds, false));
        try {
          await ctx.sessions.refresh?.();
        } catch {
          // Best-effort catalog refresh.
        }
      }
      setPendingDelete([]);
    } catch {
      setFeedback({ kind: 'delete', deleted: 0, failed: ids.length });
      setPendingDelete([]);
    } finally {
      mutating.current = false;
      setBusyMode(null);
    }
  }

  const previewRows = pendingDelete.slice(0, MAX_DELETE_PREVIEW);
  const extraDeleteCount = Math.max(0, pendingDelete.length - previewRows.length);

  return (
    <div className="dam">
      {workspace.state === 'error' && <p className="dam-error" role="alert">{t('loadError')}</p>}
      {workspace.phase === 'pending' && workspace.state !== 'error' && (
        <p className="dam-empty" role="status">{t('loading')}</p>
      )}
      {workspace.phase === 'ready' && (
        <>
          <div className="dam-toolbar">
            <Input type="search" className="dam-search" aria-label={t('search')} placeholder={t('searchPlaceholder')}
              icon={<IconSearchOutlineRegular size={17} aria-hidden />} value={query}
              onChange={event => setQuery(event.currentTarget.value)} />
            <SegmentedControl id={sortId} label={t('sort')} value={order} onChange={setOrder}
              options={[{ value: 'newest', label: t('newest') }, { value: 'oldest', label: t('oldest') }]} />
            {visible.length > 1 && (
              <Button variant="ghost" size="sm" onClick={toggleAllGroupsCollapse}>
                {t(allVisibleCollapsed ? 'expandAll' : 'collapseAll')}
              </Button>
            )}
          </div>
          {visibleRows.length > 0 && (
            <div className="dam-selection-bar">
              <Checkbox
                checked={allVisibleSelected}
                disabled={busy}
                label={selectedVisibleRows.length > 0
                  ? t('selectedSummary', { selected: selectedVisibleRows.length, total: visibleRows.length })
                  : t('selectAll', { total: visibleRows.length })}
                onChange={checked => handleToggleSelection(visibleRowIds, checked)}
              />
              {selectedVisibleRows.length > 0 && (
                <div className="dam-selection-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => void restore(selectedVisibleIds)}
                  >
                    {t('restoreSelected', { count: selectedVisibleRows.length })}
                  </Button>
                  {deleteEnabled && (
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={busy}
                      onClick={() => setPendingDelete(selectedVisibleRows)}
                    >
                      {t('deleteSelected', { count: selectedVisibleRows.length })}
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" disabled={busy} onClick={clearSelection}>
                    {t('clearSelection')}
                  </Button>
                </div>
              )}
            </div>
          )}
          <div aria-live="polite" aria-atomic="true">
            {busyMode === 'restore' && <p className="dam-feedback">{t('restoring')}</p>}
            {busyMode === 'delete' && <p className="dam-feedback">{t('deleting')}</p>}
            {feedback?.kind === 'restore' && feedback.restored > 0 && (
              <p className="dam-feedback">{t('restored', { count: feedback.restored })}</p>
            )}
            {feedback?.kind === 'restore' && feedback.failed > 0 && (
              <p className="dam-error">{t('restoreFailed', { count: feedback.failed })}</p>
            )}
            {feedback?.kind === 'delete' && feedback.deleted > 0 && (
              <p className="dam-feedback">{t('deleted', { count: feedback.deleted })}</p>
            )}
            {feedback?.kind === 'delete' && feedback.failed > 0 && (
              <p className="dam-error">{t('deleteFailed', { count: feedback.failed })}</p>
            )}
          </div>
          {visible.length === 0 && (
            <p className="dam-empty" role="status">{t(groups.length > 0 ? 'noResults' : 'empty')}</p>
          )}
          {visible.map(group => {
            const key = archiveGroupKey(group);
            return (
              <ProjectGroup
                key={key}
                group={group}
                ctx={ctx}
                t={t}
                dateFormat={dateFormat}
                busy={busy}
                filtered={filtered}
                collapsed={effectiveCollapsedGroups.has(key)}
                deleteEnabled={deleteEnabled}
                selectedIds={selectedIds}
                onToggleCollapse={() => toggleGroupCollapse(key)}
                onToggleSelection={handleToggleSelection}
                restore={ids => void restore(ids)}
                requestDelete={rows => setPendingDelete(rows)}
              />
            );
          })}
          <Modal
            open={pendingDelete.length > 0}
            onClose={() => { if (!busy) setPendingDelete([]); }}
            tone="danger"
            title={pendingDelete.length === 1
              ? t('deleteConfirmTitleSingle')
              : t('deleteConfirmTitleBatch', { count: pendingDelete.length })}
            description={t('deleteConfirmWarning')}
            closeLabel={t('cancel')}
            footer={(
              <div className="dam-modal-footer">
                <Button variant="outline" size="sm" disabled={busy} onClick={() => setPendingDelete([])}>
                  {t('cancel')}
                </Button>
                <Button variant="danger" size="sm" disabled={busy} onClick={() => void confirmPermanentDelete()}>
                  {busyMode === 'delete' ? t('deleting') : t('confirmDelete')}
                </Button>
              </div>
            )}
          >
            <ul className="dam-delete-preview">
              {previewRows.map(row => (
                <li key={row.id} title={row.title}>{row.title}</li>
              ))}
            </ul>
            {extraDeleteCount > 0 && (
              <p className="dam-delete-more">{t('deleteConfirmMore', { count: extraDeleteCount })}</p>
            )}
          </Modal>
        </>
      )}
    </div>
  );
}
