export type ModuleCategory =
  | 'models-orchestration'
  | 'chat-sidebar'
  | 'workspace-sessions'
  | 'config-notifications'
  | 'analytics-maintenance';

export type ModuleStage = 'active' | 'planned';
export type ModuleBuildKind = 'ts-esbuild' | 'legacy-js';

export type ModuleId =
  | 'model-hub'
  | 'orchestrator'
  | 'workflow'
  | 'autocompact'
  | 'toolsearch'
  | 'side-question'
  | 'turn-rail'
  | 'followups'
  | 'output-style'
  | 'style-memory'
  | 'grill-me'
  | 'office-annotate'
  | 'active-top'
  | 'archive-manager'
  | 'session-import'
  | 'share'
  | 'skill-manager'
  | 'agent-md'
  | 'notify'
  | 'usage'
  | 'clean';

export interface ModuleDescriptor {
  readonly id: ModuleId;
  readonly legacyPackageName: string;
  readonly category: ModuleCategory;
  readonly stage: ModuleStage;
  readonly kind: ModuleBuildKind;
  readonly hasHost: boolean;
  readonly hasClient: boolean;
  readonly defaultEnabled: boolean;
  readonly dependsOn?: readonly ModuleId[];
  readonly rpcNamespace?: string;
  readonly dataDirName?: string;
  readonly hasSkills?: boolean;
}

export const MODULE_CATEGORIES: readonly ModuleCategory[] = [
  'models-orchestration',
  'chat-sidebar',
  'workspace-sessions',
  'config-notifications',
  'analytics-maintenance',
] as const;

export const MODULE_CATALOG: readonly ModuleDescriptor[] = [
  // Models & Orchestration
  {
    id: 'model-hub',
    legacyPackageName: 'dsh-model-hub',
    category: 'models-orchestration',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshModelHub',
    dataDirName: 'dsh-model-hub',
  },
  {
    id: 'orchestrator',
    legacyPackageName: 'dsh-orchestrator',
    category: 'models-orchestration',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshOrchestrator',
    dataDirName: 'dsh-orchestrator',
  },
  {
    id: 'workflow',
    legacyPackageName: 'dsh-workflow',
    category: 'models-orchestration',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshWorkflow',
    dataDirName: 'dsh-workflow',
    hasSkills: true,
  },
  {
    id: 'autocompact',
    legacyPackageName: 'dsh-autocompact',
    category: 'models-orchestration',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: false,
    defaultEnabled: true,
    dataDirName: 'dsh-autocompact',
  },
  {
    id: 'toolsearch',
    legacyPackageName: 'dsh-toolsearch',
    category: 'models-orchestration',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshToolsearch',
    dataDirName: 'dsh-toolsearch',
  },

  // Chat & Sidebar
  {
    id: 'side-question',
    legacyPackageName: 'dsh-side-question',
    category: 'chat-sidebar',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshSideQuestion',
  },
  {
    id: 'turn-rail',
    legacyPackageName: 'dsh-turn-rail',
    category: 'chat-sidebar',
    stage: 'active',
    kind: 'legacy-js',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
  },
  {
    id: 'followups',
    legacyPackageName: 'dsh-followups',
    category: 'chat-sidebar',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshFollowups',
  },
  {
    id: 'output-style',
    legacyPackageName: 'dsh-output-style',
    category: 'chat-sidebar',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshOutputStyle',
    dataDirName: 'dsh-output-style',
  },
  {
    id: 'style-memory',
    legacyPackageName: 'dsh-style-memory',
    category: 'chat-sidebar',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshStyleMemory',
    dataDirName: 'dsh-style-memory',
  },
  {
    id: 'grill-me',
    legacyPackageName: 'dsh-grill-me',
    category: 'chat-sidebar',
    stage: 'active',
    kind: 'legacy-js',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    hasSkills: true,
  },
  {
    id: 'office-annotate',
    legacyPackageName: 'dsh-office-annotate',
    category: 'chat-sidebar',
    stage: 'active',
    kind: 'legacy-js',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
  },

  // Workspace & Sessions
  {
    id: 'active-top',
    legacyPackageName: 'dsh-active-top',
    category: 'workspace-sessions',
    stage: 'active',
    kind: 'legacy-js',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
  },
  {
    id: 'archive-manager',
    legacyPackageName: 'dsh-archive-manager',
    category: 'workspace-sessions',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshArchiveManager',
  },
  {
    id: 'session-import',
    legacyPackageName: 'dsh-session-import',
    category: 'workspace-sessions',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshSessionImport',
  },
  {
    id: 'share',
    legacyPackageName: 'dsh-share',
    category: 'workspace-sessions',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshShare',
  },

  // Config & Notifications
  {
    id: 'skill-manager',
    legacyPackageName: 'dsh-skill-manager',
    category: 'config-notifications',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshSkillManager',
    dataDirName: 'dsh-skill-manager',
  },
  {
    id: 'agent-md',
    legacyPackageName: 'dsh-agent-md',
    category: 'config-notifications',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshAgentMd',
  },
  {
    id: 'notify',
    legacyPackageName: 'dsh-notify',
    category: 'config-notifications',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: false,
    defaultEnabled: true,
    rpcNamespace: 'dshNotify',
    dataDirName: 'dsh-notify',
  },

  // Analytics & Maintenance
  {
    id: 'usage',
    legacyPackageName: 'dsh-usage',
    category: 'analytics-maintenance',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshUsage',
    dataDirName: 'dsh-usage',
  },
  {
    id: 'clean',
    legacyPackageName: 'dsh-clean',
    category: 'analytics-maintenance',
    stage: 'active',
    kind: 'ts-esbuild',
    hasHost: true,
    hasClient: true,
    defaultEnabled: true,
    rpcNamespace: 'dshClean',
  },
] as const;

export const MODULE_BY_ID: Readonly<Record<ModuleId, ModuleDescriptor>> = Object.fromEntries(
  MODULE_CATALOG.map((item) => [item.id, item]),
) as Readonly<Record<ModuleId, ModuleDescriptor>>;

export const ACTIVE_MODULES: readonly ModuleDescriptor[] = MODULE_CATALOG.filter(
  (item) => item.stage === 'active',
);

export type ModuleToggleMap = Record<ModuleId, boolean>;

export function createDefaultToggleMap(): ModuleToggleMap {
  return Object.fromEntries(
    MODULE_CATALOG.map((item) => [item.id, item.defaultEnabled]),
  ) as ModuleToggleMap;
}
