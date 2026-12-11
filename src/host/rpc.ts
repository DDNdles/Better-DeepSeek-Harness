import { Remote, RemoteError, TypertRemoteService, type RemoteErrorCode } from '@deepseek-ai/dsh-typert-protocol';
import type { OutputStyleSettingsPatch } from '../core/types.js';
import type { OutputStyleService } from './index.js';

declare module '@deepseek-ai/dsh-typert-protocol/types' {
  interface RemoteErrorDetailsMap {
    'outputStyle/unauthorized': Record<string, unknown>;
    'outputStyle/invalid': Record<string, unknown>;
    'outputStyle/error': Record<string, unknown>;
  }
}

const MUTATING = new Set(['updateSettings']);

function assertAuthorized(endpoint: string, peer: any): void {
  if (!MUTATING.has(endpoint) || !peer) return;
  const kind = peer?.principal?.kind;
  const interactions = peer?.interactions;
  if ((kind !== undefined && kind !== 'owner') || (interactions !== undefined && interactions !== 'answer')) {
    throw new RemoteError('outputStyle/unauthorized' as RemoteErrorCode, 'Only the owner may change the output style.', {
      endpoint,
    });
  }
}

export class OutputStyleRpcService extends TypertRemoteService {
  constructor(
    ctx: any,
    private readonly service: OutputStyleService,
  ) {
    super(ctx, 'dshOutputStyle');
  }

  private invoke(endpoint: string, payload: Record<string, unknown> = {}): unknown {
    assertAuthorized(endpoint, (this.ctx as any)?.invocation?.peer);
    try {
      switch (endpoint) {
        case 'settings':
          return this.service.getSettings();
        case 'updateSettings':
          return this.service.updateSettings(payload as OutputStyleSettingsPatch);
        case 'preview':
          return this.service.preview(payload as OutputStyleSettingsPatch);
        default:
          throw new RemoteError('outputStyle/invalid' as RemoteErrorCode, `Unknown dshOutputStyle endpoint "${endpoint}".`, {
            endpoint,
          });
      }
    } catch (error) {
      if ((error as any)?.isDSHRemoteError) throw error;
      throw new RemoteError(
        'outputStyle/error' as RemoteErrorCode,
        error instanceof Error ? error.message : String(error),
        { endpoint },
        { cause: error },
      );
    }
  }

  @Remote
  async call(endpoint: string, payload: Record<string, unknown>, _signal: AbortSignal) {
    return this.invoke(endpoint, payload ?? {});
  }
}
