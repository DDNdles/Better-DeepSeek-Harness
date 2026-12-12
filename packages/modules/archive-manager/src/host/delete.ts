import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export interface WorkspaceEntityLike {
  readonly id: string;
  readonly sessionIds: readonly string[];
  detachSession(sessionId: string): Promise<void>;
}

export interface WorkspaceRegistryLike {
  readonly archivedSessionIds: readonly string[];
  readonly pinnedSessionIds?: readonly string[];
  list(): readonly WorkspaceEntityLike[];
  unarchiveSession(sessionId: string): Promise<void>;
  unpinSession?(sessionId: string): Promise<void>;
}

export interface SessionPersistenceLike {
  readonly root?: string;
  readonly coldLogMemo?: { delete(id: string): unknown };
}

export interface SessionProjectionCacheLike {
  requireTable?(): { delete?(id: string): Promise<unknown> };
}

export interface DeleteSessionDeps {
  readonly workspaceRegistry: WorkspaceRegistryLike;
  readonly sessionPersistence?: SessionPersistenceLike;
  readonly sessionProjectionCache?: SessionProjectionCacheLike;
  readonly sessionsRoot?: string;
  readonly storagesRoot?: string;
  readonly checkActivity?: (sessionId: string) => Promise<readonly unknown[]>;
  readonly emitRemoved?: (sessionId: string) => void;
}

export interface DeleteArchivedResult {
  readonly deleted: number;
  readonly failed: number;
  readonly skipped: number;
  readonly deletedIds: string[];
  readonly failedIds: string[];
}

/**
 * Mirror `@deepseek-ai/dsh-session-persistence-jsonl`'s `encodeSegment` so we locate
 * the exact per-session artifact directory safely without arbitrary path traversal.
 */
export function encodeSessionSegment(raw: string): string {
  if (raw.length === 0) throw new Error('cannot encode an empty path segment');
  if (raw === '.') return '~002E';
  if (raw === '..') return '~002E~002E';
  let out = '';
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);
    const ch = String.fromCharCode(code);
    if (ch !== '~' && /^[A-Za-z0-9._-]$/.test(ch)) out += ch;
    else out += `~${code.toString(16).toUpperCase().padStart(4, '0')}`;
  }
  return out;
}

function isStrictlyInside(target: string, root: string, platform: NodeJS.Platform = process.platform): boolean {
  const resolvedRoot = path.resolve(root);
  const resolvedTarget = path.resolve(target);
  const rel = platform === 'win32'
    ? path.relative(resolvedRoot.toLowerCase(), resolvedTarget.toLowerCase())
    : path.relative(resolvedRoot, resolvedTarget);
  return rel.length > 0 && !rel.startsWith('..') && !path.isAbsolute(rel);
}

async function resolveRealpathSafe(target: string): Promise<string> {
  try {
    return await fs.realpath(target);
  } catch {
    return path.resolve(target);
  }
}

async function removeSessionDirectories(sessionsRoot: string, encodedId: string): Promise<void> {
  let projectEntries;
  try {
    projectEntries = await fs.readdir(sessionsRoot, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') return;
    throw error;
  }

  const rootReal = await resolveRealpathSafe(sessionsRoot);
  for (const entry of projectEntries) {
    if (!entry.isDirectory()) continue;
    const projectDir = path.join(sessionsRoot, entry.name);
    if (!isStrictlyInside(projectDir, sessionsRoot)) continue;
    const projectReal = await resolveRealpathSafe(projectDir);
    if (!isStrictlyInside(projectReal, rootReal)) continue;

    const candidate = path.join(projectDir, encodedId);
    if (!isStrictlyInside(candidate, projectDir)) continue;

    let stats;
    try {
      stats = await fs.lstat(candidate);
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') continue;
      throw error;
    }
    if (stats.isSymbolicLink()) continue;

    const candidateReal = await resolveRealpathSafe(candidate);
    if (!isStrictlyInside(candidateReal, rootReal)) continue;

    await fs.rm(candidate, { recursive: true, force: true });
  }
}

async function removeProjectionCacheFile(storagesRoot: string, encodedId: string): Promise<void> {
  const projDir = path.join(storagesRoot, 'session_projcache', 'sessions');
  const candidate = path.join(projDir, `${encodedId}.json`);
  if (!isStrictlyInside(candidate, projDir)) return;
  try {
    await fs.rm(candidate, { force: true });
  } catch {
    // Cache cleanup is best-effort; stale cache entries are ignored once the session log is gone.
  }
}

export function resolveDefaultDshHome(): string {
  const fromEnv = process.env['DSH_HOME']?.trim();
  if (fromEnv) return path.resolve(fromEnv);
  return path.join(os.homedir(), '.dsh');
}

export async function deleteArchivedSessions(
  ids: readonly string[],
  deps: DeleteSessionDeps,
): Promise<DeleteArchivedResult> {
  const dshHome = resolveDefaultDshHome();
  const sessionsRoot = deps.sessionsRoot ?? deps.sessionPersistence?.root ?? path.join(dshHome, 'sessions');
  const storagesRoot = deps.storagesRoot ?? path.join(dshHome, 'storages');

  const uniqueIds = [...new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0 && !id.includes('\0')))];
  const deletedIds: string[] = [];
  const failedIds: string[] = [];
  let skipped = 0;

  for (const sessionId of uniqueIds) {
    if (!deps.workspaceRegistry.archivedSessionIds.includes(sessionId)) {
      skipped += 1;
      continue;
    }

    try {
      if (deps.checkActivity) {
        const active = await deps.checkActivity(sessionId);
        if (active.length > 0) {
          failedIds.push(sessionId);
          continue;
        }
      }

      const encodedId = encodeSessionSegment(sessionId);

      // 1. Delete persisted JSONL log directory first so a disk/lock error keeps the archive visible to retry.
      await removeSessionDirectories(sessionsRoot, encodedId);
      deps.sessionPersistence?.coldLogMemo?.delete(sessionId);

      // 2. Clean up per-session projection cache (best-effort).
      try {
        await deps.sessionProjectionCache?.requireTable?.()?.delete?.(sessionId);
      } catch {
        // Ignore if table is unavailable; remove file directly below.
      }
      await removeProjectionCacheFile(storagesRoot, encodedId);

      // 3. Detach from workspace accounting and drop from archived/pinned sets so clients update immediately.
      for (const workspace of deps.workspaceRegistry.list()) {
        if (workspace.sessionIds.includes(sessionId)) {
          await workspace.detachSession(sessionId);
        }
      }
      if (deps.workspaceRegistry.pinnedSessionIds?.includes(sessionId)) {
        await deps.workspaceRegistry.unpinSession?.(sessionId);
      }
      await deps.workspaceRegistry.unarchiveSession(sessionId);

      // 4. Notify live session-list subscribers.
      try {
        deps.emitRemoved?.(sessionId);
      } catch {
        // Non-fatal: client also refreshes session catalog.
      }

      deletedIds.push(sessionId);
    } catch {
      failedIds.push(sessionId);
    }
  }

  return {
    deleted: deletedIds.length,
    failed: failedIds.length,
    skipped,
    deletedIds,
    failedIds,
  };
}
