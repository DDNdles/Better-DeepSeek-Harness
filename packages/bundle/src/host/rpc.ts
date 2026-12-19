import { Remote, RemoteError, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import type {} from '@deepseek-ai/dsh-typert-protocol/types';
import { MODULE_BY_ID, type ModuleId } from '@bdsh/shared';
import {
  AUTO_UPDATE_PACKAGE_NAME,
  isValidPackageName,
  type BundleAutoUpdater,
} from './auto-updater.js';
import type { BundleControlService } from './control-service.js';

declare module '@deepseek-ai/dsh-typert-protocol/types' {
  interface RemoteErrorDetailsMap {
    'bdsh/invalid': Record<string, unknown>;
    'bdsh/unauthorized': Record<string, unknown>;
    'bdsh/error': Record<string, unknown>;
  }
}

type Payload = Record<string, unknown>;

export interface BundleControlRpcDeps {
  readonly control: BundleControlService;
  readonly autoUpdater?: BundleAutoUpdater;
}

export class BundleControlRpcService extends TypertRemoteService {
  private readonly service: BundleControlService;
  private readonly autoUpdater?: BundleAutoUpdater;

  constructor(ctx: any, deps: BundleControlService | BundleControlRpcDeps) {
    super(ctx, 'bdshControl');
    if ('control' in deps) {
      this.service = deps.control;
      this.autoUpdater = deps.autoUpdater;
    } else {
      this.service = deps;
    }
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

  private resolveTargetPackage(endpoint: string, body: Payload): string {
    const raw = typeof body.packageName === 'string' ? body.packageName.trim() : '';
    const pkgName = raw || AUTO_UPDATE_PACKAGE_NAME;
    if (!isValidPackageName(pkgName)) {
      throw new RemoteError('bdsh/invalid', `Invalid packageName: "${raw}"`, { endpoint });
    }
    return pkgName;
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

      case 'autoUpdateStatus': {
        if (!this.autoUpdater) {
          throw new RemoteError('bdsh/error', 'Auto-updater is unavailable', { endpoint });
        }
        const pkgName = this.resolveTargetPackage(endpoint, body);
        return this.autoUpdater.getStatus(pkgName);
      }

      case 'setAutoUpdateEnabled': {
        this.requireOwner(endpoint);
        if (!this.autoUpdater) {
          throw new RemoteError('bdsh/error', 'Auto-updater is unavailable', { endpoint });
        }
        const pkgName = this.resolveTargetPackage(endpoint, body);
        const enabled = typeof body.enabled === 'boolean' ? body.enabled : undefined;
        if (enabled === undefined) {
          throw new RemoteError('bdsh/invalid', 'Expected { packageName?: string, enabled: boolean }', {
            endpoint,
          });
        }
        return this.autoUpdater.setEnabled(pkgName, enabled);
      }

      case 'checkAutoUpdateNow': {
        this.requireOwner(endpoint);
        if (!this.autoUpdater) {
          throw new RemoteError('bdsh/error', 'Auto-updater is unavailable', { endpoint });
        }
        const pkgName = this.resolveTargetPackage(endpoint, body);
        const outcome = await this.autoUpdater.checkAndUpdate(pkgName, { force: true });
        return {
          outcome,
          status: this.autoUpdater.getStatus(pkgName),
        };
      }

      default:
        throw new RemoteError('bdsh/invalid', `Unknown endpoint: ${endpoint}`, { endpoint });
    }
  }
}
