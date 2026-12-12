import { Remote, RemoteError, TypertRemoteService, type RemoteErrorCode } from '@deepseek-ai/dsh-typert-protocol';
import type { NotifySettingsPatch } from '../core/types.js';
import type { NotifyService } from './service.js';

declare module '@deepseek-ai/dsh-typert-protocol/types' {
  interface RemoteErrorDetailsMap {
    'notify/invalid': Record<string, unknown>;
    'notify/error': Record<string, unknown>;
    'notify/unauthorized': Record<string, unknown>;
  }
}

type Payload = Record<string, unknown>;

export class NotifyRpcService extends TypertRemoteService {
  constructor(
    ctx: any,
    private readonly service: NotifyService,
  ) {
    super(ctx, 'dshNotify');
  }

  private requireOwner(endpoint: string): void {
    const peer = this.ctx?.invocation?.peer;
    if (
      peer?.principal?.kind !== undefined &&
      (peer.principal.kind !== 'owner' ||
        (peer.interactions !== undefined && peer.interactions !== 'answer'))
    ) {
      throw new RemoteError(
        'notify/unauthorized' as RemoteErrorCode,
        'Only the session owner can manage notification settings.',
        { endpoint },
      );
    }
  }

  private async invoke(
    endpoint: string,
    payload: Payload = {},
    signal?: AbortSignal,
  ): Promise<unknown> {
    try {
      signal?.throwIfAborted();
      if (endpoint === 'updateSettings' || endpoint === 'test') {
        this.requireOwner(endpoint);
      }
      switch (endpoint) {
        case 'settings':
          return this.service.getSettings();
        case 'updateSettings': {
          const patch: NotifySettingsPatch = {};
          if ('enabled' in payload) patch.enabled = payload.enabled as boolean;
          if ('sound' in payload) patch.sound = payload.sound as boolean;
          return this.service.updateSettings(patch);
        }
        case 'test': {
          const locale = typeof payload.locale === 'string' ? payload.locale : undefined;
          return await this.service.sendTest(locale);
        }
        default:
          throw new RemoteError(
            'notify/invalid' as RemoteErrorCode,
            `Unknown dshNotify endpoint "${endpoint}".`,
            { endpoint },
          );
      }
    } catch (error) {
      if ((error as any)?.isDSHRemoteError) throw error;
      throw new RemoteError(
        'notify/error' as RemoteErrorCode,
        error instanceof Error ? error.message : String(error),
        { endpoint },
        { cause: error },
      );
    }
  }

  @Remote
  async call(endpoint: string, payload: Payload, signal: AbortSignal) {
    return this.invoke(endpoint, payload, signal);
  }

  @Remote
  async settings(payload: Payload, signal: AbortSignal) {
    return this.invoke('settings', payload, signal);
  }

  @Remote
  async updateSettings(payload: Payload, signal: AbortSignal) {
    return this.invoke('updateSettings', payload, signal);
  }

  @Remote
  async test(payload: Payload, signal: AbortSignal) {
    return this.invoke('test', payload, signal);
  }
}
