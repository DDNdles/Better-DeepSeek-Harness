import { ArchiveManagerRpcService } from './rpc.js';

export const name = 'dsh-archive-manager';
export const inject = ['typertGateway'];

export function apply(ctx: unknown) {
  new ArchiveManagerRpcService(ctx as never);
}
