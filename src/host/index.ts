import path from 'node:path';
import Schema from '@deepseek-ai/schemastery';
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths';
import { AgentToolRegistry } from '@deepseek-ai/dsh-tools/pipeline';
import type { JsonSchemaNode, ToolDefinition } from '@deepseek-ai/dsh-tools';
import {
  DEFERRED_TOOL_CALL_DESCRIPTION,
  LOCAL_TOOL_SEARCH_DESCRIPTION,
  NATIVE_TOOL_SEARCH_DESCRIPTION,
  TOOL_SEARCH_MAX_RESULTS_PARAM_DESCRIPTION,
  TOOL_SEARCH_QUERY_PARAM_DESCRIPTION,
  renderStaticSystemPromptGuidance,
} from '../core/description.js';
import {
  DEFERRED_TOOL_CALL_NAME,
  LOCAL_TOOL_SEARCH_NAME,
  TOOL_SEARCH_DEFAULT_RESULTS,
  TOOL_SEARCH_NAME,
  type ToolSchemaLike,
} from '../core/types.js';
import { ToolSearchRpcService } from './rpc.js';
import { ToolSearchService, type SearchExecutionResult } from './service.js';

export const name = 'dsh-toolsearch';
export const inject = ['tools', 'systemPrompt', 'llm', 'typertGateway'];
export const Config = Schema.object({
  dataDir: Schema.string().default(''),
});

const TOOL_SEARCH_PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  required: ['query', 'max_results'],
  properties: {
    query: {
      type: 'string',
      description: TOOL_SEARCH_QUERY_PARAM_DESCRIPTION,
    },
    max_results: {
      type: 'number',
      default: TOOL_SEARCH_DEFAULT_RESULTS,
      description: TOOL_SEARCH_MAX_RESULTS_PARAM_DESCRIPTION,
    },
  },
} satisfies JsonSchemaNode;

const TOOL_SEARCH_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['query', 'mode', 'matches', 'loaded', 'already_loaded', 'total_deferred_tools', 'renderedText'],
  properties: {
    query: { type: 'string' },
    mode: { type: 'string' },
    matches: { type: 'array', items: { type: 'string' } },
    loaded: { type: 'array', items: { type: 'string' } },
    already_loaded: { type: 'array', items: { type: 'string' } },
    total_deferred_tools: { type: 'number' },
    renderedText: { type: 'string' },
  },
} satisfies JsonSchemaNode;

const DEFERRED_TOOL_CALL_PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  required: ['name', 'input'],
  properties: {
    name: {
      type: 'string',
      description: 'Exact canonical name of the deferred tool to call.',
    },
    input: {
      type: 'object',
      additionalProperties: true,
      description: 'Arguments object matching the deferred tool schema returned by LocalToolSearch.',
    },
  },
} satisfies JsonSchemaNode;

const DEFERRED_TOOL_CALL_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['target', 'blocks'],
  properties: {
    target: { type: 'string' },
    blocks: { type: 'array' },
  },
} satisfies JsonSchemaNode;

function buildSearchToolDefinition(
  toolName: typeof TOOL_SEARCH_NAME | typeof LOCAL_TOOL_SEARCH_NAME,
  mode: 'native' | 'local',
  description: string,
  service: ToolSearchService,
): ToolDefinition {
  return {
    name: toolName,
    description,
    parameters: TOOL_SEARCH_PARAMETERS,
    output: {
      schema: TOOL_SEARCH_OUTPUT_SCHEMA,
      render(_args: unknown, value) {
        return [{ type: 'text', text: (value as unknown as SearchExecutionResult).renderedText }];
      },
      presentationMeta(_args: unknown, value) {
        const result = value as unknown as SearchExecutionResult;
        return {
          dshToolsearch: {
            mode: result.mode,
            query: result.query,
            matches: result.matches,
            loaded: result.loaded,
            alreadyLoaded: result.already_loaded,
          },
        };
      },
    },
    isConcurrencySafe() {
      return true;
    },
    presentCall(args: { query?: unknown }) {
      const query = typeof args?.query === 'string' ? args.query : '';
      return {
        card: 'generic',
        title: query ? `${TOOL_SEARCH_NAME} ${query}` : TOOL_SEARCH_NAME,
        kind: 'search',
        rawInput: query,
      };
    },
    async execute(args: { query?: unknown; max_results?: unknown }, exec): Promise<SearchExecutionResult> {
      if (!exec.agent) throw new Error('ToolSearch requires an agent.');
      if (exec?.signal?.aborted) throw new Error('ToolSearch was cancelled.');
      const query = typeof args?.query === 'string' ? args.query : '';
      const maxResults =
        typeof args?.max_results === 'number' && Number.isFinite(args.max_results)
          ? args.max_results
          : undefined;
      return service.executeSearch(mode, { query, max_results: maxResults }, exec);
    },
  };
}

function buildDeferredCallToolDefinition(service: ToolSearchService): ToolDefinition {
  return {
    name: DEFERRED_TOOL_CALL_NAME,
    description: DEFERRED_TOOL_CALL_DESCRIPTION,
    parameters: DEFERRED_TOOL_CALL_PARAMETERS,
    output: {
      schema: DEFERRED_TOOL_CALL_OUTPUT_SCHEMA,
      render(_args: unknown, value) {
        const blocks = (value as unknown as {
          blocks: Awaited<ReturnType<ToolSearchService['executeDeferredCall']>>['content'];
        }).blocks;
        return [...blocks] as any;
      },
    },
    presentCall(args: { name?: unknown }) {
      const target = typeof args?.name === 'string' ? args.name : '';
      return {
        card: 'generic',
        title: target ? `${DEFERRED_TOOL_CALL_NAME} · ${target}` : DEFERRED_TOOL_CALL_NAME,
        kind: 'execute',
        rawInput: target,
      };
    },
    async execute(args: { name?: unknown; input?: unknown }, exec) {
      if (!exec.agent) throw new Error('DeferredToolCall requires an agent.');
      const result = await service.executeDeferredCall(
        {
          name: typeof args?.name === 'string' ? args.name : '',
          input: (args?.input ?? undefined) as Record<string, unknown>,
        },
        exec,
      );
      if (Array.isArray(result.additionalContexts) && typeof exec?.deferContext === 'function') {
        for (const extra of result.additionalContexts) exec.deferContext(extra);
      }
      if (result.concludesTurn === true && typeof exec?.concludeTurn === 'function') {
        exec.concludeTurn();
      }
      if (result.isError) {
        throw new Error(result.errorMessage ?? `Deferred tool "${String(args?.name ?? '')}" failed.`);
      }
      return {
        target: String(args?.name ?? ''),
        blocks: [...result.content],
      };
    },
  };
}

function resolveDataDir(config: { dataDir?: string }): string {
  const configured = typeof config?.dataDir === 'string' ? config.dataDir.trim() : '';
  if (configured) return configured;
  try {
    return path.join(resolveDshHome(), 'dsh-toolsearch');
  } catch {
    return ':memory:';
  }
}

export function apply(ctx: any, config: { dataDir?: string } = {}) {
  const homeDir = resolveDataDir(config);
  const controlRegistry = new AgentToolRegistry();
  const service = new ToolSearchService(ctx, homeDir, controlRegistry);

  const nativeSearchTool = buildSearchToolDefinition(
    TOOL_SEARCH_NAME,
    'native',
    NATIVE_TOOL_SEARCH_DESCRIPTION,
    service,
  );
  const localSearchTool = buildSearchToolDefinition(
    LOCAL_TOOL_SEARCH_NAME,
    'local',
    LOCAL_TOOL_SEARCH_DESCRIPTION,
    service,
  );
  const deferredCallTool = buildDeferredCallToolDefinition(service);

  const controlSchemas: ToolSchemaLike[] = [
    { name: nativeSearchTool.name, description: nativeSearchTool.description, parameters: nativeSearchTool.parameters },
    { name: localSearchTool.name, description: localSearchTool.description, parameters: localSearchTool.parameters },
    { name: deferredCallTool.name, description: deferredCallTool.description, parameters: deferredCallTool.parameters },
  ];
  service.setControlToolSchemas(controlSchemas);

  // Clean up all scoped agent restrictions when the plugin unloads.
  ctx.effect(() => () => service.disposeAll(), 'dsh-toolsearch: release scoped restrictions');

  ctx.effect(function* () {
    yield controlRegistry.register(nativeSearchTool);
    yield controlRegistry.register(localSearchTool);
    yield controlRegistry.register(deferredCallTool);
    yield ctx.tools.include(controlRegistry);
  }, 'dsh-toolsearch: control tools');

  ctx.effect(() => ctx.systemPrompt.section({
    name: 'tool:dsh-toolsearch',
    order: ctx.systemPrompt.getSectionOrder('MCP_SERVERS') + 50,
    interpolate: false,
    text: ({ scope, toolStep }: any) => {
      if (!scope) return '';
      const declarations: readonly ToolDefinition[] = toolStep?.declarations ?? ctx.tools.getAll(scope);
      if (declarations.some((tool) => tool.name === LOCAL_TOOL_SEARCH_NAME)) return renderStaticSystemPromptGuidance('local');
      if (declarations.some((tool) => tool.name === TOOL_SEARCH_NAME)) return renderStaticSystemPromptGuidance('native');
      return '';
    },
  }), 'dsh-toolsearch: system prompt guidance');

  // Attach to newly created agents so step 1 immediately defers non-resident tools.
  ctx.on('agent/created', async ({ agent }: { agent?: any }) => {
    if (agent) await service.prepareAgentStep(agent);
  });
  ctx.on('agent/disposed', ({ agent, id }: { agent?: any; id?: string }) => {
    const targetId = typeof agent?.id === 'string' ? agent.id : typeof id === 'string' ? id : '';
    if (targetId) service.detachAgent(targetId);
  });

  // Keep per-agent deferred restrictions synchronized as MCP or plugin tools appear/disappear.
  ctx.on('tools/change', () => {
    service.onToolsChanged();
  });

  try {
    const agents = typeof ctx.get === 'function' ? ctx.get('agents') : undefined;
    for (const agent of agents?.list?.() ?? []) service.attachAgent(agent);
  } catch {
    // Agent registry is optional in minimal contexts.
  }

  // Track model switches and compaction boundaries for cache-safe mode updates & re-announcements.
  ctx.on('session/event', (session: any, event: any) => {
    service.onSessionEvent(session, event);
  });

  // Emit incremental `<system-reminder>` deferred tool-name notices only when the catalog changes.
  ctx.on('agent/pre-step', async (payload: any, next: () => Promise<any>) => {
    const agent = payload?.agent;
    if (agent && !payload?.signal?.aborted) {
      await service.prepareAgentStep(agent, payload.modelSelection, payload.signal);
    }
    const decision = await next();
    if (!decision || decision.kind === 'reject') return decision;
    if (!agent || payload?.signal?.aborted) return decision;
    const announcement = service.buildPreStepAnnouncement(agent);
    if (!announcement) return decision;
    const existingMessages = Array.isArray(decision.messages) ? decision.messages : [];
    return {
      ...decision,
      messages: [announcement, ...existingMessages],
    };
  });

  // Provide ZCode-style corrective guidance when the model directly calls an unloaded deferred tool.
  ctx.on('tools/post-execute', async (exec: any, result: any, next: () => Promise<any>) => {
    const guidance = service.getUnloadedDirectCallGuidance(exec, result);
    const downstream = await next();
    if (!guidance) return downstream;
    if (downstream?.kind === 'block') return downstream;
    return {
      kind: 'block',
      feedback: [{ type: 'text', text: guidance }],
      ...(Array.isArray(downstream?.additionalContexts)
        ? { additionalContexts: downstream.additionalContexts }
        : {}),
    };
  });

  // Expose Host<->Client Typert RPC service (`dshToolsearch`).
  new ToolSearchRpcService(ctx, service);

  ctx.logger?.info?.(
    `[dsh-toolsearch] active (mode=${service.getSettings().mode}, deferPolicy=${service.getSettings().deferPolicy})`,
  );
}
