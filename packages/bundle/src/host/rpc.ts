import { Remote, RemoteError, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import type {} from '@deepseek-ai/dsh-typert-protocol/types';
import { MODULE_BY_ID, type ModuleId } from '@bdsh/shared';
import type { BundleControlService } from './control-service.js';

declare module '@deepseek-ai/dsh-typert-protocol/types' {
  interface RemoteErrorDetailsMap {
    'bdsh/invalid': Record<string, unknown>;
    'bdsh/unauthorized': Record<string, unknown>;
    'bdsh/error': Record<string, unknown>;
  }
}

type Payload = Record<string, unknown>;

export class BundleControlRpcService extends TypertRemoteService {
  constructor(
    ctx: any,
    private readonly service: BundleControlService,
  ) {
    super(ctx, 'bdshControl');
  }

  private requireOwner(endpoint: string): void {
    const peer = this.ctx?.invocation?.peer;
    if (
      peer?.principal?.kind !== undefined &&
      (peer.principal.kind !== 'owner' ||
        (peer.interactions !== undefined && peer.interactions === 'none'))
    ) {
      throw new RemoteError('bdsh/unauthorized', `Endpoint "${endpoint}" requires owner access`, {
        endpoint,
      });
    }
  }

  @Remote
  async call(endpoint: string, payload: Payload, signal?: AbortSignal): Promise<unknown> {
    signal?.throwIfAborted();
    const body = payload && typeof payload === 'object' ? payload : {};
    switch (endpoint) {
      case 'status':
        await this.service.ready();
        return this.service.getStatus();

      case 'toggleModule': {
        this.requireOwner(endpoint);
        const id = typeof body.id === 'string' ? body.id : '';
        const enabled = typeof body.enabled === 'boolean' ? body.enabled : undefined;
        if (!(id in MODULE_BY_ID) || enabled === undefined) {
          throw new RemoteError('bdsh/invalid', 'Expected { id: ModuleId, enabled: boolean }', {
            endpoint,
          });
        }
        return await this.service.setModuleEnabled(id as ModuleId, enabled);
      }

      case 'resetDefaults': {
        this.requireOwner(endpoint);
        return await this.service.resetDefaults();
      }

      default:
        throw new RemoteError('bdsh/invalid', `Unknown endpoint: ${endpoint}`, { endpoint });
    }
  }
}
