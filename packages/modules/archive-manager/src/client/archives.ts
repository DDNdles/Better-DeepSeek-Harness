export interface Workspace {
  readonly workspaceId: string;
  readonly title: string;
  readonly path: string;
  readonly sessionIds: readonly string[];
}

export interface SessionSummary {
  readonly displayTitle: string;
  readonly cwd?: string;
  readonly updatedAt: number;
}

export interface ArchiveRow {
  readonly id: string;
  readonly title: string;
  readonly cwd?: string;
  readonly updatedAt?: number;
}

export interface ArchiveGroup {
  readonly project?: Workspace;
  readonly rows: readonly ArchiveRow[];
}

export type ArchiveOrder = 'newest' | 'oldest';

export function groupArchives(
  workspaces: readonly Workspace[],
  archivedIds: readonly string[],
  summaries: Readonly<Partial<Record<string, SessionSummary>>>,
  order: ArchiveOrder,
): ArchiveGroup[] {
  const owners = new Map<string, string>();
  for (const workspace of workspaces) {
    for (const id of workspace.sessionIds) owners.set(id, workspace.workspaceId);
  }

  // DSH appends archives in order and retains the original workspace membership.
  const ids = [...new Set(archivedIds)];
  if (order === 'newest') ids.reverse();
  const rowsByProject = new Map<string | undefined, ArchiveRow[]>();
  for (const id of ids) {
    const projectId = owners.get(id);
    const summary = Object.hasOwn(summaries, id) ? summaries[id] : undefined;
    const row = {
      id,
      title: summary?.displayTitle || id,
      cwd: summary?.cwd,
      updatedAt: summary?.updatedAt,
    };
    const rows = rowsByProject.get(projectId);
    if (rows) rows.push(row);
    else rowsByProject.set(projectId, [row]);
  }

  const groups: ArchiveGroup[] = [];
  for (const project of workspaces) {
    const rows = rowsByProject.get(project.workspaceId);
    if (rows) groups.push({ project, rows });
  }
  const ungrouped = rowsByProject.get(undefined);
  if (ungrouped) groups.push({ rows: ungrouped });
  return groups;
}

function normalize(text: string): string {
  return text.normalize('NFKC').toLowerCase();
}

export function filterArchives(groups: readonly ArchiveGroup[], query: string, ungrouped: string): ArchiveGroup[] {
  const terms = normalize(query).trim().split(/\s+/u).filter(Boolean);
  return groups.flatMap(({ project, rows }) => {
    const projectText = normalize(project ? `${project.title} ${project.path}` : ungrouped);
    const matching = rows.filter(row => {
      const text = normalize(`${row.title} ${row.id} ${row.cwd ?? ''}`);
      return terms.every(term => projectText.includes(term) || text.includes(term));
    });
    return matching.length ? [{ project, rows: matching }] : [];
  });
}

export function archiveGroupKey(group: Pick<ArchiveGroup, 'project'>): string {
  return group.project ? `project:${group.project.workspaceId}` : 'ungrouped';
}

export function updateSelection(
  current: ReadonlySet<string>,
  ids: readonly string[],
  selected: boolean,
): Set<string> {
  const next = new Set(current);
  for (const id of ids) {
    if (selected) next.add(id);
    else next.delete(id);
  }
  return next;
}

export async function restoreArchived(
  ids: readonly string[],
  isArchived: (id: string) => boolean,
  canRestore: (id: string) => boolean,
  unarchive: (id: string) => Promise<void>,
): Promise<{ restored: number; failed: number }> {
  let restored = 0;
  let failed = 0;
  for (const id of new Set(ids)) {
    if (!isArchived(id)) continue;
    if (!canRestore(id)) {
      failed += 1;
      continue;
    }
    try {
      await unarchive(id);
      restored += 1;
    } catch {
      // Each native mutation commits independently. Leave failed rows available to retry.
      failed += 1;
    }
  }
  return { restored, failed };
}
