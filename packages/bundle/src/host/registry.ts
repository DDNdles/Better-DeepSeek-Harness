import type { CordisPluginLike, ModuleId } from '@bdsh/shared';
import * as notifyHost from '../../../modules/notify/src/host/index.js';
import * as sidebarChatHost from '../../../modules/sidebar-chat/index.js';
import * as sideQuestionHost from '../../../modules/side-question/src/host/index.js';

export interface HostModuleRegistration {
  readonly id: ModuleId;
  readonly plugin: CordisPluginLike;
  readonly buildConfig?: (rootConfig: { dshHome: string }) => Record<string, unknown>;
}

/**
 * Ordered list of wired host modules. Dependencies (e.g. `sidebar-chat`)
 * appear before their consumers (e.g. `side-question`).
 */
export const WIRED_HOST_MODULES: readonly HostModuleRegistration[] = [
  {
    id: 'notify',
    plugin: notifyHost as unknown as CordisPluginLike,
    buildConfig: ({ dshHome }) => ({ dshHome }),
  },
  {
    id: 'sidebar-chat',
    plugin: sidebarChatHost as unknown as CordisPluginLike,
  },
  {
    id: 'side-question',
    plugin: sideQuestionHost as unknown as CordisPluginLike,
  },
];
