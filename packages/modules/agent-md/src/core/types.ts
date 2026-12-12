export type InstructionScopeKind = 'global-dsh' | 'global-agents' | 'workspace';

export type CandidateTier = 'base' | 'local';

export const DEFAULT_CHAIN_BUDGET_BYTES = 65_536;
export const DEFAULT_MAX_SOURCE_BYTES = 1_048_576;

export const USER_GLOBAL_FILE = 'AGENTS.md';
export const DEFAULT_WORKSPACE_BASE_CANDIDATES = ['AGENTS.md', 'CLAUDE.md'] as const;
export const DEFAULT_WORKSPACE_LOCAL_CANDIDATES = ['AGENTS.local.md', 'CLAUDE.local.md'] as const;
export const ALL_WORKSPACE_CANDIDATES = [
  ...DEFAULT_WORKSPACE_BASE_CANDIDATES,
  ...DEFAULT_WORKSPACE_LOCAL_CANDIDATES,
] as const;

export type WorkspaceCandidateName = (typeof ALL_WORKSPACE_CANDIDATES)[number];

export interface InstructionTargetSummary {
  /** Stable structured target identifier (`global:dsh`, `global:agents`, or `workspace:<id>:<file>`). */
  id: string;
  scope: InstructionScopeKind;
  tier: CandidateTier;
  fileName: string;
  /** Model-facing symbolic path matching `@deepseek-ai/dsh-agent-instructions`. */
  displayPath: string;
  /** Absolute filesystem path on the Host. */
  absolutePath: string;
  /** Optional workspace id and title when `scope === 'workspace'`. */
  workspaceId?: string;
  workspaceTitle?: string;
  /** Whether the file currently exists on disk. */
  exists: boolean;
  /** File size in UTF-8 bytes when it exists. */
  bytes: number;
  /** Line count when it exists. */
  lines: number;
  /** Last modified timestamp in ms since epoch, when it exists. */
  mtimeMs: number | null;
  /** SHA-256 content hash for optimistic concurrency control, null when absent. */
  hash: string | null;
  /** Whether DSH collapses this target as a trimmed-content duplicate of an earlier candidate in its group. */
  dedupedByDisplayPath: string | null;
  /** Whether the file exceeds DSH's per-file `maxSourceBytes` limit and will be skipped. */
  exceedsSourceLimit: boolean;
}

export interface WorkspaceSummary {
  id: string;
  title: string;
  path: string;
  existingFiles: string[];
}

export interface BudgetSummary {
  chainMaxBytes: number;
  maxSourceBytes: number;
  globalBytes: number;
  globalPercent: number;
  globalOverBudget: boolean;
}

export interface InstructionOverview {
  dshHome: string;
  dshHomeDisplay: string;
  agentsHome: string;
  agentsHomeDisplay: string;
  targets: InstructionTargetSummary[];
  workspaces: WorkspaceSummary[];
  budget: BudgetSummary;
  activeCount: number;
  existingGlobalCount: number;
  existingWorkspaceCount: number;
}

export interface InstructionDocument {
  target: InstructionTargetSummary;
  content: string;
  /** Total UTF-8 bytes of all active files in this target's chain (global or same workspace). */
  chainBytes: number;
  chainMaxBytes: number;
  maxSourceBytes: number;
}

export interface SaveDocumentRequest {
  targetId: string;
  content: string;
  expectedHash?: string | null;
  force?: boolean;
}

export interface SaveDocumentResult {
  document: InstructionDocument;
  created: boolean;
}

export interface DeleteDocumentRequest {
  targetId: string;
  expectedHash?: string | null;
  force?: boolean;
}

export interface DeleteDocumentResult {
  deleted: boolean;
  target: InstructionTargetSummary;
}
