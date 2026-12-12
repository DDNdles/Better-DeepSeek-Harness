import '../../modules/model-hub/src/host/virtual-magpie-plugins.js';
import '../../modules/model-hub/src/client/svg.js';
import type { Session } from '@deepseek-ai/dsh-session';
import '@deepseek-ai/dsh-compaction';
import type { resolveChildAgentOptions } from '@deepseek-ai/dsh-subagent';

declare module '@deepseek-ai/dsh-subagent' {
  export function resolveChildDepth(parent: Parameters<typeof resolveChildAgentOptions>[0]): number;
}

declare module '@deepseek-ai/dsh-compaction' {
  export function toolPairingBalancedBefore(session: Session, seq: number): boolean;
  export function toolPairingBalancedAfter(session: Session, seq: number): boolean;
}
