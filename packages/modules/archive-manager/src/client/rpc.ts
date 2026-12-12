import type { ArchiveServices } from './dsh.js';

export interface DeleteSessionsResponse {
  readonly deleted: number;
  readonly failed: number;
  readonly skipped: number;
  readonly deletedIds: readonly string[];
  readonly failedIds: readonly string[];
}

export class RemoteCallError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'RemoteCallError';
  }
}

function unwrapRemote<T>(result: unknown): T {
  if (result && typeof result === 'object' && 'ok' in result) {
    const envelope = result as {
      ok: boolean;
      value?: unknown;
      error?: { code?: string; message?: string; details?: Record<string, unknown> };
    };
    if (envelope.ok) return envelope.value as T;
    const error = envelope.error ?? {};
    throw new RemoteCallError(
      error.code ?? 'archive-manager/error',
      error.message ?? 'Archive Manager request failed',
      error.details,
    );
  }
  return result as T;
}

function getRemoteNamespace(ctx: ArchiveServices): ArchiveServices['remote'] extends infer R
  ? R extends { dshArchiveManager?: infer NS } ? NS : undefined
  : undefined {
  try {
    const remote = (typeof ctx.get === 'function' ? ctx.get('remote') : undefined) as ArchiveServices['remote'] | undefined;
    return (remote ?? ctx.remote)?.dshArchiveManager as never;
  } catch {
    return ctx.remote?.dshArchiveManager as never;
  }
}

export function canDeleteArchived(ctx: ArchiveServices): boolean {
  const ns = getRemoteNamespace(ctx);
  if (typeof ns?.deleteSessions === 'function') return true;
  return typeof ctx.connection?.rpc?.call === 'function';
}

export async function deleteArchivedSessionsRpc(
  ctx: ArchiveServices,
  ids: readonly string[],
  signal?: AbortSignal,
): Promise<DeleteSessionsResponse> {
  const payload = { ids: [...new Set(ids)] };
  const ns = getRemoteNamespace(ctx);
  if (typeof ns?.deleteSessions === 'function') {
    return unwrapRemote<DeleteSessionsResponse>(await ns.deleteSessions(payload, signal));
  }
  if (typeof ctx.connection?.rpc?.call !== 'function') {
    throw new RemoteCallError(
      'archive-manager/unavailable',
      'Host connection is unavailable for permanent deletion.',
    );
  }
  const response = await ctx.connection.rpc.call(
    '/api',
    'dshArchiveManager/call',
    { args: { endpoint: 'deleteSessions', payload } },
    signal,
  );
  return unwrapRemote<DeleteSessionsResponse>(response);
}
