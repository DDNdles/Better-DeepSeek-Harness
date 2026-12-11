import os from 'node:os';
import path from 'node:path';
import Schema from '@deepseek-ai/schemastery';
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths';
import { renderStylePrompt } from '../core/styles.js';
import { SECTION_NAME, SECTION_ORDER_FALLBACK, type OutputStyleSettingsPatch } from '../core/types.js';
import { OutputStyleRpcService } from './rpc.js';
import { OutputStyleSettingsStore } from './settings.js';

export const name = 'dsh-output-style';
export const inject = ['systemPrompt', 'typertGateway'];
export const Config = Schema.object({
  dataDir: Schema.string().default(''),
});

function resolveDataDir(configured?: string): string {
  const explicit = configured?.trim();
  if (explicit) return path.resolve(explicit);
  let home: string;
  try {
    home = resolveDshHome();
  } catch {
    home = process.env.DSH_HOME?.trim() || path.join(os.homedir(), '.dsh');
  }
  return path.join(home, 'dsh-output-style');
}

export class OutputStyleService {
  constructor(
    private readonly ctx: any,
    readonly store: OutputStyleSettingsStore,
  ) {}

  getSettings() {
    return this.store.get();
  }

  updateSettings(patch: OutputStyleSettingsPatch) {
    const next = this.store.update(patch);
    // Re-run section providers; in-history routes append the new style without rewriting message 0.
    this.ctx.emit?.('system-prompt/change');
    return next;
  }

  preview(patch: OutputStyleSettingsPatch = {}) {
    return { text: renderStylePrompt({ ...this.store.get(), ...patch }) };
  }

  isSubagentScope(scope: any): boolean {
    const header = scope?.session?.header ?? scope?.header;
    return header?.origin === 'subagent' || (header?.delegationDepth ?? 0) > 0;
  }
}

export function apply(ctx: any, config: { dataDir?: string } = {}) {
  const service = new OutputStyleService(ctx, new OutputStyleSettingsStore(resolveDataDir(config.dataDir)));

  const order =
    typeof ctx.systemPrompt?.getSectionOrder === 'function'
      ? (ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_SUFFIX') ?? 10200) - 50
      : SECTION_ORDER_FALLBACK;

  ctx.effect(
    () =>
      ctx.systemPrompt.section({
        name: SECTION_NAME,
        order,
        interpolate: false,
        text: ({ scope }: { scope?: any }) => {
          const settings = service.getSettings();
          if (!settings.applyToSubagents && service.isSubagentScope(scope)) return '';
          return renderStylePrompt(settings);
        },
      }),
    'dsh-output-style: system prompt section',
  );

  new OutputStyleRpcService(ctx, service);
  ctx.logger?.info?.(`[dsh-output-style] active (style=${service.getSettings().style})`);
}
