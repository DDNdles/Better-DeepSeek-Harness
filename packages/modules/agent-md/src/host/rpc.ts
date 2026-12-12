import { Remote, RemoteError, TypertRemoteService, type RemoteErrorCode } from '@deepseek-ai/dsh-typert-protocol';
import { AgentMdError, type AgentMdService } from './service.js';

declare module '@deepseek-ai/dsh-typert-protocol/types' {
  interface RemoteErrorDetailsMap {
    'agentMd/unauthorized': Record<string, unknown>;
    'agentMd/invalid': Record<string, unknown>;
    'agentMd/not-found': Record<string, unknown>;
    'agentMd/conflict': Record<string, unknown>;
    'agentMd/too-large': Record<string, unknown>;
    'agentMd/io': Record<string, unknown>;
    'agentMd/error': Record<string, unknown>;
  }
}

type Payload = Record<string, unknown>;

const MUTATING_ENDPOINTS = new Set(['save', 'delete']);

function assertAuthorized(endpoint: string, peer: any): void {
  if (!MUTATING_ENDPOINTS.has(endpoint)) return;
  if (!peer) return;
  const principalKind = peer?.principal?.kind;
  const interactions = peer?.interactions;
  if (principalKind !== undefined && principalKind !== 'owner') {
    throw new RemoteError(
      'agentMd/unauthorized' as RemoteErrorCode,
      'Only the session owner may modify AGENTS.md instruction files.',
      { endpoint },
    );
  }
  if (interactions !== undefined && interactions !== 'answer') {
    throw new RemoteError(
      'agentMd/unauthorized' as RemoteErrorCode,
      'This connection does not have permission to modify AGENTS.md instruction files.',
      { endpoint },
    );
  }
}

export class AgentMdRpcService extends TypertRemoteService {
  constructor(
    ctx: any,
    private readonly service: AgentMdService,
  ) {
    super(ctx, 'dshAgentMd');
  }

  private async invoke(endpoint: string, payload: Payload = {}): Promise<unknown> {
    assertAuthorized(endpoint, (this.ctx as any)?.invocation?.peer);
    try {
      switch (endpoint) {
        case 'overview':
          return await this.service.getOverview();
        case 'read':
          return await this.service.readDocument(typeof payload.targetId === 'string' ? payload.targetId : '');
        case 'save':
          return await this.service.saveDocument({
            targetId: typeof payload.targetId === 'string' ? payload.targetId : '',
            content: typeof payload.content === 'string' ? payload.content : '',
            expectedHash:
              payload.expectedHash === null || typeof payload.expectedHash === 'string'
                ? payload.expectedHash
                : undefined,
            force: payload.force === true,
          });
        case 'delete':
          return await this.service.deleteDocument({
            targetId: typeof payload.targetId === 'string' ? payload.targetId : '',
            expectedHash:
              payload.expectedHash === null || typeof payload.expectedHash === 'string'
                ? payload.expectedHash
                : undefined,
            force: payload.force === true,
          });
        default:
          throw new RemoteError('agentMd/invalid' as RemoteErrorCode, `Unknown dshAgentMd endpoint "${endpoint}".`, {
            endpoint,
          });
      }
    } catch (error) {
      if ((error as any)?.isDSHRemoteError) throw error;
      if (error instanceof AgentMdError) {
        throw new RemoteError(error.code as RemoteErrorCode, error.message, {
          endpoint,
          ...error.details,
        });
      }
      throw new RemoteError(
        'agentMd/error' as RemoteErrorCode,
        error instanceof Error ? error.message : String(error),
        { endpoint },
        { cause: error },
      );
    }
  }

  @Remote
  async call(endpoint: string, payload: Payload, _signal: AbortSignal) {
    return this.invoke(endpoint, payload);
  }

  @Remote
  async overview(payload: Payload, _signal: AbortSignal) {
    return this.invoke('overview', payload);
  }

  @Remote
  async read(payload: Payload, _signal: AbortSignal) {
    return this.invoke('read', payload);
  }

  @Remote
  async save(payload: Payload, _signal: AbortSignal) {
    return this.invoke('save', payload);
  }

  @Remote
  async delete(payload: Payload, _signal: AbortSignal) {
    return this.invoke('delete', payload);
  }
}
