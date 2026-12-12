import type { ModuleId, ModuleStatusSnapshot, ModuleToggleMap } from '@bdsh/shared';

export interface ControlStatusResponse {
  readonly modules: readonly ModuleStatusSnapshot[];
  readonly enabledMap: ModuleToggleMap;
  readonly legacyConflicts: readonly string[];
}

export async function callControlRpc<T = unknown>(
  ctx: any,
  endpoint: string,
  payload: Record<string, unknown> = {},
  signal?: AbortSignal,
): Promise<T> {
  const rpc = ctx?.connection?.rpc;
  if (typeof rpc?.call !== 'function') {
    throw new Error('DSH connection RPC service is unavailable');
  }
  return (await rpc.call('/api', 'bdshControl/call', { args: { endpoint, payload } }, signal)) as T;
}

export function fetchControlStatus(ctx: any, signal?: AbortSignal): Promise<ControlStatusResponse> {
  return callControlRpc<ControlStatusResponse>(ctx, 'status', {}, signal);
}

export function toggleModuleRpc(
  ctx: any,
  id: ModuleId,
  enabled: boolean,
): Promise<ControlStatusResponse> {
  return callControlRpc<ControlStatusResponse>(ctx, 'toggleModule', { id, enabled });
}

export function resetDefaultsRpc(ctx: any): Promise<ControlStatusResponse> {
  return callControlRpc<ControlStatusResponse>(ctx, 'resetDefaults', {});
}
