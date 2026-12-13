import path from 'node:path';
import type { CordisPluginLike, ModuleId } from '@bdsh/shared';
import * as activeTopHost from '../../../modules/active-top/index.js';
import * as agentMdHost from '../../../modules/agent-md/src/host/index.js';
import * as archiveManagerHost from '../../../modules/archive-manager/src/host/index.js';
import * as autocompactHost from '../../../modules/autocompact/src/host/index.js';
import * as cleanHost from '../../../modules/clean/src/host/index.js';
import * as followupsHost from '../../../modules/followups/src/host/index.js';
import * as grillMeHost from '../../../modules/grill-me/index.js';
import * as modelHubHost from '../../../modules/model-hub/src/host/index.js';
import * as notifyHost from '../../../modules/notify/src/host/index.js';
import * as officeAnnotateHost from '../../../modules/office-annotate/index.js';
import * as orchestratorHost from '../../../modules/orchestrator/src/host/index.js';
import * as outputStyleHost from '../../../modules/output-style/src/host/index.js';
import * as sidebarChatHost from '../../../modules/sidebar-chat/index.js';
import * as sideQuestionHost from '../../../modules/side-question/src/host/index.js';
import * as skillManagerHost from '../../../modules/skill-manager/src/host/index.js';
import * as toolsearchHost from '../../../modules/toolsearch/src/host/index.js';
import * as turnRailHost from '../../../modules/turn-rail/index.js';
import * as usageHost from '../../../modules/usage/src/host/index.js';
import * as workflowHost from './workflow-lazy.js';

type HostModuleSource = { readonly plugin: CordisPluginLike } | {
  readonly load: () => Promise<CordisPluginLike>;
};

export type HostModuleRegistration = HostModuleSource & {
  readonly id: ModuleId;
  readonly buildConfig?: (rootConfig: { dshHome: string }) => Record<string, unknown>;
};

const withHome = ({ dshHome }: { dshHome: string }) => ({ dshHome });
const withDataDir = (plugin: { name: string }) =>
  ({ dshHome }: { dshHome: string }) => ({ dataDir: path.join(dshHome, plugin.name) });

/**
 * Ordered list of wired host modules. Dependencies (e.g. `sidebar-chat`)
 * appear before their consumers (e.g. `side-question`).
 */
export const WIRED_HOST_MODULES: readonly HostModuleRegistration[] = [
  { id: 'model-hub', plugin: modelHubHost, buildConfig: withDataDir(modelHubHost) },
  { id: 'orchestrator', plugin: orchestratorHost, buildConfig: withDataDir(orchestratorHost) },
  { id: 'workflow', plugin: workflowHost, buildConfig: ({ dshHome }) => ({ dataDir: dshHome }) },
  { id: 'autocompact', plugin: autocompactHost },
  { id: 'toolsearch', plugin: toolsearchHost, buildConfig: withDataDir(toolsearchHost) },
  { id: 'sidebar-chat', plugin: sidebarChatHost },
  { id: 'side-question', plugin: sideQuestionHost },
  { id: 'turn-rail', plugin: turnRailHost },
  { id: 'followups', plugin: followupsHost, buildConfig: withDataDir(followupsHost) },
  { id: 'output-style', plugin: outputStyleHost, buildConfig: withDataDir(outputStyleHost) },
  { id: 'grill-me', plugin: grillMeHost },
  { id: 'office-annotate', plugin: officeAnnotateHost },
  { id: 'active-top', plugin: activeTopHost },
  { id: 'archive-manager', plugin: archiveManagerHost },
  {
    id: 'session-import',
    load: () => import('./session-import.js'),
    buildConfig: withDataDir({ name: 'dsh-session-import' }),
  },
  {
    id: 'share',
    load: () => import('./share.js'),
    buildConfig: withDataDir({ name: 'dsh-share' }),
  },
  { id: 'skill-manager', plugin: skillManagerHost, buildConfig: withHome },
  { id: 'agent-md', plugin: agentMdHost, buildConfig: withHome },
  { id: 'notify', plugin: notifyHost, buildConfig: withHome },
  { id: 'usage', plugin: usageHost, buildConfig: withHome },
  { id: 'clean', plugin: cleanHost, buildConfig: withHome },
];
