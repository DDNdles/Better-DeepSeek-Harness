import os from 'node:os';
import path from 'node:path';
import Schema from '@deepseek-ai/schemastery';
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths';
import { BundleControlService } from './control-service.js';
import { BundleControlRpcService } from './rpc.js';

export const name = 'better-deepseek-harness';
export const inject = ['typertGateway'] as const;

export interface BundleConfig {
  dshHome: string;
  dataDir: string;
  disabledModules: string[];
}

export const Config: Schema<BundleConfig> = Schema.object({
  dshHome: Schema.string().default(''),
  dataDir: Schema.string().default(''),
  disabledModules: Schema.array(Schema.string()).default([]),
});

function resolveEffectiveDshHome(config: Partial<BundleConfig>): string {
  const explicit = typeof config?.dshHome === 'string' ? config.dshHome.trim() : '';
  if (explicit) return path.resolve(explicit);
  try {
    return resolveDshHome();
  } catch {
    const envHome = typeof process.env.DSH_HOME === 'string' ? process.env.DSH_HOME.trim() : '';
    return envHome ? path.resolve(envHome) : path.join(os.homedir(), '.dsh');
  }
}

function resolveDataDir(dshHome: string, config: Partial<BundleConfig>): string {
  const explicit = typeof config?.dataDir === 'string' ? config.dataDir.trim() : '';
  if (explicit) return path.resolve(explicit);
  return path.join(dshHome, 'better-deepseek-harness');
}

export function apply(ctx: any, config: Partial<BundleConfig> = {}): void {
  const dshHome = resolveEffectiveDshHome(config);
  const dataDir = resolveDataDir(dshHome, config);

  const control = new BundleControlService(ctx, {
    dshHome,
    dataDir,
    disabledModules: Array.isArray(config.disabledModules) ? config.disabledModules : [],
  });

  ctx.effect(() => () => control.dispose(), 'better-deepseek-harness: control lifecycle');
  ctx.plugin(BundleControlRpcService, control);
  control.start();

  ctx.logger?.info?.(`[better-deepseek-harness] active (dataDir=${dataDir})`);
}
