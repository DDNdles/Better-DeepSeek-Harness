import { Remote, RemoteError, TypertRemoteService, type RemoteErrorCode } from '@deepseek-ai/dsh-typert-protocol';
import type { AdHocNoteAction, StyleMemorySettingsPatch } from '../core/types.js';
import { RPC_SERVICE_NAME } from '../core/types.js';
import type { StyleMemoryService } from './pipeline.js';

declare module '@deepseek-ai/dsh-typert-protocol/types' {
  interface RemoteErrorDetailsMap {
    'styleMemory/unauthorized': Record<string, unknown>;
    'styleMemory/invalid': Record<string, unknown>;
    'styleMemory/error': Record<string, unknown>;
  }
}

const MUTATING = new Set([
  'updateSettings',
  'consolidate',
  'analyzeSample',
  'addNote',
  'removeNote',
  'deleteRollout',
  'reset',
]);

function assertAuthorized(endpoint: string, peer: any): void {
  if (!MUTATING.has(endpoint) || !peer) return;
  const kind = peer?.principal?.kind;
  const interactions = peer?.interactions;
  if ((kind !== undefined && kind !== 'owner') || (interactions !== undefined && interactions !== 'answer')) {
    throw new RemoteError(
      'styleMemory/unauthorized' as RemoteErrorCode,
      'Only the owner may modify style memory.',
      { endpoint },
    );
  }
}

export class StyleMemoryRpcService extends TypertRemoteService {
  constructor(
    ctx: any,
    private readonly service: StyleMemoryService,
  ) {
    super(ctx, 'dshStyleMemory');
  }

  private async invoke(
    endpoint: string,
    payload: Record<string, unknown> = {},
    signal?: AbortSignal,
  ): Promise<unknown> {
    assertAuthorized(endpoint, (this.ctx as any)?.invocation?.peer);
    try {
      switch (endpoint) {
        case 'snapshot':
          return this.service.getSnapshot();
        case 'settings':
          return this.service.getSettings();
        case 'updateSettings':
          return this.service.updateSettings(payload as StyleMemorySettingsPatch);
        case 'consolidate':
          return await this.service.consolidateNow(signal);
        case 'analyzeSample':
          return await this.service.analyzeSample(
            {
              label: typeof payload.label === 'string' ? payload.label : undefined,
              text: typeof payload.text === 'string' ? payload.text : '',
            },
            signal,
          );
        case 'addNote':
          return (
            await this.service.addNote({
              action: (payload.action as AdHocNoteAction) ?? 'add',
              quote: typeof payload.quote === 'string' ? payload.quote : undefined,
              text: typeof payload.text === 'string' ? payload.text : '',
            })
          ).snapshot;
        case 'removeNote':
          return await this.service.removeNote(typeof payload.id === 'string' ? payload.id : '');
        case 'deleteRollout':
          return await this.service.deleteRollout(
            typeof payload.sessionId === 'string' ? payload.sessionId : '',
          );
        case 'lookup':
          return this.service.lookup(
            typeof payload.query === 'string' ? payload.query : '',
            typeof payload.limit === 'number' ? payload.limit : 5,
          );
        case 'exportSkill':
          return this.service.exportSkill();
        case 'reset':
          return await this.service.resetAll();
        default:
          throw new RemoteError(
            'styleMemory/invalid' as RemoteErrorCode,
            `Unknown ${RPC_SERVICE_NAME} endpoint "${endpoint}".`,
            { endpoint },
          );
      }
    } catch (error) {
      if ((error as any)?.isDSHRemoteError) throw error;
      throw new RemoteError(
        'styleMemory/error' as RemoteErrorCode,
        error instanceof Error ? error.message : String(error),
        { endpoint },
        { cause: error },
      );
    }
  }

  @Remote
  async call(endpoint: string, payload: Record<string, unknown>, signal: AbortSignal) {
    return this.invoke(endpoint, payload ?? {}, signal);
  }
}
