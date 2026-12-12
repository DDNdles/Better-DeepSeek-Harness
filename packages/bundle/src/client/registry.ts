import type { CordisPluginLike, ModuleId } from '@bdsh/shared';
import sidebarChatClient from 'virtual:legacy-client/sidebar-chat';
import * as sideQuestionClient from '../../../modules/side-question/src/client/index.js';

export interface ClientModuleRegistration {
  readonly id: ModuleId;
  readonly plugin: CordisPluginLike;
}

/**
 * Ordered list of wired client modules. Providers (`sidebar-chat`) are
 * mounted before their consumers (`side-question`).
 */
export const WIRED_CLIENT_MODULES: readonly ClientModuleRegistration[] = [
  {
    id: 'sidebar-chat',
    plugin: sidebarChatClient,
  },
  {
    id: 'side-question',
    plugin: sideQuestionClient as unknown as CordisPluginLike,
  },
];
