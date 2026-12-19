import os from 'node:os';
import path from 'node:path';
import { Service } from '@deepseek-ai/cordis';
import Schema from '@deepseek-ai/schemastery';
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths';
import { MODULE_BY_ID, type ModuleId } from '@bdsh/shared';
import { BundleControlService } from './control-service.js';
import { BundleControlRpcService } from './rpc.js';
import { BundleAutoUpdater, registerAutoUpdater } from './auto-updater.js';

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

class BdshRuntimeService extends Service {
  constructor(
    ctx: any,
    public readonly control: BundleControlService,
  ) {
    super(ctx, 'bdshRuntime');
  }
}

export function createSubmodulePlugin(id: ModuleId) {
  if (!(id in MODULE_BY_ID)) {
    throw new Error(`[better-deepseek-harness] unknown submodule id: ${id}`);
  }
  return {
    name: `better-deepseek-harness/${id}`,
    inject: ['bdshRuntime'] as const,
    apply(subCtx: any): void {
      const runtime = subCtx.bdshRuntime as BdshRuntimeService | undefined;
      const control = runtime?.control;
      if (!control) return;
      void control.attachLoaderModule(id, subCtx);
      subCtx.effect(
        () => () => {
          void control.detachLoaderModule(id, subCtx);
        },
        `better-deepseek-harness/${id}: lifecycle`,
      );
    },
  };
}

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
  const autoUpdater = new BundleAutoUpdater(null, {
    dataDir,
    logger: ctx.logger,
  });

  ctx.effect(() => () => {
    autoUpdater.dispose();
    return control.dispose();
  }, 'better-deepseek-harness: control lifecycle');
  ctx.plugin(BdshRuntimeService, control);
  ctx.plugin(BundleControlRpcService, { control, autoUpdater });
  control.start();
  registerAutoUpdater(ctx, { dataDir, updater: autoUpdater });

  ctx.logger?.info?.(
    `[better-deepseek-harness] active (dataDir=${dataDir}, loaderManaged=${String(control.isLoaderManaged)})`,
  );
}
