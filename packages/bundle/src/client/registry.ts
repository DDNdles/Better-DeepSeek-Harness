import type { CordisPluginLike, ModuleId } from '@bdsh/shared';
import activeTopClient from 'virtual:legacy-client/active-top';
import grillMeClient from 'virtual:legacy-client/grill-me';
import officeAnnotateClient from 'virtual:legacy-client/office-annotate';
import sidebarChatClient from 'virtual:legacy-client/sidebar-chat';
import turnRailClient from 'virtual:legacy-client/turn-rail';
import * as agentMdClient from '../../../modules/agent-md/src/client/index.js';
import * as archiveManagerClient from '../../../modules/archive-manager/src/client/index.js';
import * as cleanClient from '../../../modules/clean/src/client/index.js';
import * as followupsClient from '../../../modules/followups/src/client/index.js';
import * as modelHubClient from '../../../modules/model-hub/src/client/index.js';
import * as orchestratorClient from '../../../modules/orchestrator/src/client/index.js';
import * as outputStyleClient from '../../../modules/output-style/src/client/index.js';
import * as sessionImportClient from '../../../modules/session-import/src/client/index.js';
import * as shareClient from '../../../modules/share/src/client/index.js';
import * as sideQuestionClient from '../../../modules/side-question/src/client/index.js';
import * as skillManagerClient from '../../../modules/skill-manager/src/client/index.js';
import * as toolsearchClient from '../../../modules/toolsearch/src/client/index.js';
import * as usageClient from '../../../modules/usage/src/client/index.js';
import * as workflowClient from '../../../modules/workflow/src/client/index.js';

export interface ClientModuleRegistration {
  readonly id: ModuleId;
  readonly plugin: CordisPluginLike;
}

/**
 * Ordered list of wired client modules. Providers (`sidebar-chat`) are
 * mounted before their consumers (`side-question`).
 */
export const WIRED_CLIENT_MODULES: readonly ClientModuleRegistration[] = [
  { id: 'model-hub', plugin: modelHubClient },
  { id: 'orchestrator', plugin: orchestratorClient },
  { id: 'workflow', plugin: workflowClient },
  { id: 'toolsearch', plugin: toolsearchClient },
  { id: 'sidebar-chat', plugin: sidebarChatClient },
  { id: 'side-question', plugin: sideQuestionClient },
  { id: 'turn-rail', plugin: turnRailClient },
  { id: 'followups', plugin: followupsClient },
  { id: 'output-style', plugin: outputStyleClient },
  { id: 'grill-me', plugin: grillMeClient },
  { id: 'office-annotate', plugin: officeAnnotateClient },
  { id: 'active-top', plugin: activeTopClient },
  { id: 'archive-manager', plugin: archiveManagerClient },
  { id: 'session-import', plugin: sessionImportClient },
  { id: 'share', plugin: shareClient },
  { id: 'skill-manager', plugin: skillManagerClient },
  { id: 'agent-md', plugin: agentMdClient },
  { id: 'usage', plugin: usageClient },
  { id: 'clean', plugin: cleanClient },
];
