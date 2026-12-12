import os from 'node:os';
import path from 'node:path';
import Schema from '@deepseek-ai/schemastery';
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths';
import { NotifyRpcService } from './rpc.js';
import { NotifyService } from './service.js';

export const name = 'dsh-notify';
export const inject = ['typertGateway'];
export const Config = Schema.object({
  dataDir: Schema.string().default(''),
  dshHome: Schema.string().default(''),
});

export interface NotifyPluginConfig {
  dataDir?: string;
  dshHome?: string;
}

function resolveEffectiveDshHome(config: NotifyPluginConfig): string {
  const explicit = typeof config?.dshHome === 'string' ? config.dshHome.trim() : '';
  if (explicit) return path.resolve(explicit);
  try {
    return resolveDshHome();
  } catch {
    const envHome = typeof process.env.DSH_HOME === 'string' ? process.env.DSH_HOME.trim() : '';
    return envHome ? path.resolve(envHome) : path.join(os.homedir(), '.dsh');
  }
}

function resolveDataDir(dshHome: string, config: NotifyPluginConfig): string {
  const configured = typeof config?.dataDir === 'string' ? config.dataDir.trim() : '';
  if (configured) return path.resolve(configured);
  return path.join(dshHome, 'dsh-notify');
}

export function apply(ctx: any, config: NotifyPluginConfig = {}) {
  const dshHome = resolveEffectiveDshHome(config);
  const dataDir = resolveDataDir(dshHome, config);

  const service = new NotifyService({
    dataDir,
    logger: ctx.logger,
  });

  ctx.effect(() => () => service.dispose(), 'dsh-notify: service lifecycle');

  if (typeof ctx.on === 'function') {
    ctx.on('session/event', (session: unknown, event: unknown) => {
      service.onSessionEvent(session, event);
    });
    ctx.on('session/disposed', (session: unknown) => {
      service.onSessionDisposed(session);
    });
  }

  new NotifyRpcService(ctx, service);

  ctx.logger?.info?.(`[dsh-notify] active (dataDir=${dataDir})`);
}
