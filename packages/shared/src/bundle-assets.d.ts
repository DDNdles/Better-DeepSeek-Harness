import '../../modules/model-hub/src/host/virtual-magpie-plugins.js';
import '../../modules/model-hub/src/client/svg.js';
import type { Session } from '@deepseek-ai/dsh-session';
import '@deepseek-ai/dsh-compaction';

declare module '@deepseek-ai/dsh-compaction' {
  export function toolPairingBalancedBefore(session: Session, seq: number): boolean;
  export function toolPairingBalancedAfter(session: Session, seq: number): boolean;
}
