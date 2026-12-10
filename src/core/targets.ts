import {
  ALL_WORKSPACE_CANDIDATES,
  DEFAULT_WORKSPACE_LOCAL_CANDIDATES,
  type CandidateTier,
  type WorkspaceCandidateName,
} from './types.js';

export const GLOBAL_DSH_TARGET_ID = 'global:dsh';
export const GLOBAL_AGENTS_TARGET_ID = 'global:agents';

const ALLOWED_WORKSPACE_CANDIDATE_SET: ReadonlySet<string> = new Set(ALL_WORKSPACE_CANDIDATES);
const LOCAL_CANDIDATE_SET: ReadonlySet<string> = new Set(DEFAULT_WORKSPACE_LOCAL_CANDIDATES);

export type ParsedTargetId =
  | { kind: 'global-dsh' }
  | { kind: 'global-agents' }
  | { kind: 'workspace'; workspaceId: string; fileName: WorkspaceCandidateName };

export function isAllowedWorkspaceCandidate(fileName: string): fileName is WorkspaceCandidateName {
  return ALLOWED_WORKSPACE_CANDIDATE_SET.has(fileName);
}

export function candidateTier(fileName: string): CandidateTier {
  return LOCAL_CANDIDATE_SET.has(fileName) ? 'local' : 'base';
}

export function makeWorkspaceTargetId(workspaceId: string, fileName: WorkspaceCandidateName): string {
  return `workspace:${workspaceId}:${fileName}`;
}

export function parseTargetId(raw: string): ParsedTargetId | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed === GLOBAL_DSH_TARGET_ID) return { kind: 'global-dsh' };
  if (trimmed === GLOBAL_AGENTS_TARGET_ID) return { kind: 'global-agents' };
  if (!trimmed.startsWith('workspace:')) return null;
  const rest = trimmed.slice('workspace:'.length);
  const sep = rest.lastIndexOf(':');
  if (sep <= 0 || sep >= rest.length - 1) return null;
  const workspaceId = rest.slice(0, sep);
  const fileName = rest.slice(sep + 1);
  if (!workspaceId || workspaceId.includes('/') || workspaceId.includes('\\') || workspaceId.includes('\0')) {
    return null;
  }
  if (!isAllowedWorkspaceCandidate(fileName)) return null;
  return { kind: 'workspace', workspaceId, fileName };
}
