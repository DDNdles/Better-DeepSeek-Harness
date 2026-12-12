import { Remote, RemoteError, TypertRemoteService, type RemoteErrorCode } from '@deepseek-ai/dsh-typert-protocol';
import {
  deleteArchivedSessions,
  type SessionPersistenceLike,
  type SessionProjectionCacheLike,
  type WorkspaceRegistryLike,
} from './delete.js';

type Payload = Record<string, unknown>;

const MAX_DELETE_BATCH = 500;

interface HostContextLike {
  readonly invocation?: {
    readonly peer?: {
      readonly principal?: { readonly kind?: string };
      readonly interactions?: string;
    };
  };
  get?(name: string): unknown;
  emit?(event: string, ...args: unknown[]): void;
  waterfall?<T>(event: string, payload: unknown, fallback: () => Promise<T>): Promise<T>;
  readonly workspaceRegistry?: WorkspaceRegistryLike;
  readonly sessionPersistence?: SessionPersistenceLike;
  readonly sessionProjectionCache?: SessionProjectionCacheLike;
}

function assertAuthorized(endpoint: string, peer: NonNullable<HostContextLike['invocation']>['peer']): void {
  if (!peer) return;
  if (peer.principal?.kind !== undefined && peer.principal.kind !== 'owner') {
    throw new RemoteError(
      'archive-manager/unauthorized' as RemoteErrorCode,
      'Only the session owner may permanently delete archived conversations.',
      { endpoint },
    );
  }
  if (peer.interactions !== undefined && peer.interactions !== 'answer') {
    throw new RemoteError(
      'archive-manager/unauthorized' as RemoteErrorCode,
      'This connection does not have permission to permanently delete archived conversations.',
      { endpoint },
    );
  }
}

function getService<T>(ctx: HostContextLike, key: string): T | undefined {
  try {
    const fromGetter = ctx.get?.(key);
    if (fromGetter !== undefined) return fromGetter as T;
  } catch {
    // Fall back to direct property lookup.
  }
  return (ctx as Record<string, unknown>)[key] as T | undefined;
}

export class ArchiveManagerRpcService extends TypertRemoteService {
  constructor(private readonly hostCtx: HostContextLike) {
    super(hostCtx, 'dshArchiveManager');
  }

  private async invoke(endpoint: string, payload: Payload = {}): Promise<unknown> {
    const invocationCtx = (this.ctx as HostContextLike | undefined) ?? this.hostCtx;
    assertAuthorized(endpoint, invocationCtx?.invocation?.peer);

    try {
      switch (endpoint) {
        case 'deleteSessions': {
          const rawIds = payload['ids'];
          if (
            !Array.isArray(rawIds)
            || rawIds.length === 0
            || rawIds.length > MAX_DELETE_BATCH
            || !rawIds.every((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 512 && !id.includes('\0'))
          ) {
            throw new RemoteError(
              'archive-manager/invalid' as RemoteErrorCode,
              `ids must contain 1 to ${MAX_DELETE_BATCH} valid session identifiers.`,
              { endpoint },
            );
          }

          const workspaceRegistry = getService<WorkspaceRegistryLike>(this.hostCtx, 'workspaceRegistry');
          if (!workspaceRegistry) {
            throw new RemoteError(
              'archive-manager/unavailable' as RemoteErrorCode,
              'Workspace registry service is not available on this host.',
              { endpoint },
            );
          }

          const sessionPersistence = getService<SessionPersistenceLike>(this.hostCtx, 'sessionPersistence');
          const sessionProjectionCache = getService<SessionProjectionCacheLike>(this.hostCtx, 'sessionProjectionCache');

          return await deleteArchivedSessions(rawIds, {
            workspaceRegistry,
            sessionPersistence,
            sessionProjectionCache,
            checkActivity: typeof this.hostCtx.waterfall === 'function'
              ? (sessionId) => this.hostCtx.waterfall!('workspace/session-activity', { sessionId }, () => Promise.resolve([]))
              : undefined,
            emitRemoved: typeof this.hostCtx.emit === 'function'
              ? (sessionId) => this.hostCtx.emit!('api-session/removed', sessionId)
              : undefined,
          });
        }
        default:
          throw new RemoteError(
            'archive-manager/invalid' as RemoteErrorCode,
            `Unknown dshArchiveManager endpoint "${endpoint}".`,
            { endpoint },
          );
      }
    } catch (error) {
      if ((error as { isDSHRemoteError?: boolean })?.isDSHRemoteError) throw error;
      throw new RemoteError(
        'archive-manager/error' as RemoteErrorCode,
        error instanceof Error ? error.message : String(error),
        { endpoint },
        { cause: error },
      );
    }
  }

  @Remote
  async call(endpoint: string, payload: Payload) {
    return this.invoke(endpoint, payload);
  }

  @Remote
  async deleteSessions(payload: Payload) {
    return this.invoke('deleteSessions', payload);
  }
}
