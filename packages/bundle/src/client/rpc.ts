import type { ModuleStatusSnapshot, ModuleToggleMap } from '@bdsh/shared';

export interface BundleDiagnostics {
  readonly version: string;
  readonly platform: string;
  readonly arch: string;
  readonly nodeVersion: string;
}

export interface ControlStatusResponse {
  readonly modules: readonly ModuleStatusSnapshot[];
  readonly enabledMap: ModuleToggleMap;
  readonly legacyConflicts: readonly string[];
  readonly loaderManaged?: boolean;
  readonly diagnostics?: BundleDiagnostics;
}

export type AutoUpdateRecordedOutcome =
  | 'updated'
  | 'up-to-date'
  | 'skipped'
  | 'not-updatable'
  | 'failed';

export interface AutoUpdatePackageStatus {
  readonly packageName: string;
  readonly enabled: boolean;
  readonly defaultEnabled: boolean;
  readonly inFlight: boolean;
  readonly pluginManagerAvailable: boolean;
  readonly checkIntervalMs: number;
  readonly lastCheckAt?: number;
  readonly lastOutcome?: AutoUpdateRecordedOutcome;
  readonly lastMessage?: string;
  readonly lastTargetVersion?: string;
  readonly lastUpdatedFrom?: string;
  readonly lastUpdatedTo?: string;
  readonly lastUpdatedAt?: number;
}

export interface AutoUpdateCheckNowResponse {
  readonly outcome: {
    readonly status: 'updated' | 'up-to-date' | 'skipped' | 'failed';
    readonly targetVersion?: string;
    readonly reason?: string;
  };
  readonly status: AutoUpdatePackageStatus;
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

export function fetchAutoUpdateStatus(
  ctx: any,
  packageName: string,
  signal?: AbortSignal,
): Promise<AutoUpdatePackageStatus> {
  return callControlRpc<AutoUpdatePackageStatus>(ctx, 'autoUpdateStatus', { packageName }, signal);
}

export function setAutoUpdateEnabled(
  ctx: any,
  packageName: string,
  enabled: boolean,
  signal?: AbortSignal,
): Promise<AutoUpdatePackageStatus> {
  return callControlRpc<AutoUpdatePackageStatus>(
    ctx,
    'setAutoUpdateEnabled',
    { packageName, enabled },
    signal,
  );
}

export function checkAutoUpdateNow(
  ctx: any,
  packageName: string,
  signal?: AbortSignal,
): Promise<AutoUpdateCheckNowResponse> {
  return callControlRpc<AutoUpdateCheckNowResponse>(
    ctx,
    'checkAutoUpdateNow',
    { packageName },
    signal,
  );
}
