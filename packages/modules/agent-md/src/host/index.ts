import Schema from '@deepseek-ai/schemastery';
import { DEFAULT_CHAIN_BUDGET_BYTES, DEFAULT_MAX_SOURCE_BYTES } from '../core/types.js';
import { AgentMdRpcService } from './rpc.js';
import { AgentMdService } from './service.js';

export const name = 'dsh-agent-md';
export const inject = ['typertGateway'];
export const Config = Schema.object({
  dshHome: Schema.string().default(''),
  agentsHome: Schema.string().default(''),
  chainMaxBytes: Schema.number().default(DEFAULT_CHAIN_BUDGET_BYTES),
  maxSourceBytes: Schema.number().default(DEFAULT_MAX_SOURCE_BYTES),
});

export interface AgentMdPluginConfig {
  dshHome?: string;
  agentsHome?: string;
  chainMaxBytes?: number;
  maxSourceBytes?: number;
}

export function apply(ctx: any, config: AgentMdPluginConfig = {}) {
  const service = new AgentMdService(ctx, config);
  new AgentMdRpcService(ctx, service);

  ctx.logger?.info?.(
    `[dsh-agent-md] active (dshHome=${service.dshDisplay}, agentsHome=${service.agentsDisplay})`,
  );
}
