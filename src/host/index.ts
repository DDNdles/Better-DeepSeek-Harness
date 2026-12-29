import os from 'node:os';
import path from 'node:path';
import Schema from '@deepseek-ai/schemastery';
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths';
import {
  PLUGIN_ID,
  SECTION_NAME,
  SECTION_ORDER_FALLBACK,
  type AdHocNoteAction,
} from '../core/types.js';
import { StyleMemoryService } from './pipeline.js';
import { StyleMemoryRpcService } from './rpc.js';
import { StyleMemoryStorage } from './storage.js';

export const name = PLUGIN_ID;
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
  return path.join(home, PLUGIN_ID);
}

function registerTools(scope: any, service: StyleMemoryService): void {
  const tools = scope?.tools ?? scope?.get?.('tools');
  if (typeof tools?.register !== 'function') return;

  scope.effect(
    () =>
      tools.register({
        name: 'style_memory_lookup',
        description:
          'Search detailed user speaking/writing style evidence (verbatim quotes, phrasing triggers, and writing samples) from past sessions. Call selectively only when the injected summary lacks needed detail.',
        parameters: {
          type: 'object',
          additionalProperties: false,
          required: ['query'],
          properties: {
            query: {
              type: 'string',
              description: 'Keywords, phrase fragment, or context topic to search in style rollouts.',
            },
            limit: {
              type: 'integer',
              description: 'Maximum number of rollout hits to return (default 5).',
            },
          },
        },
        output: {
          schema: {
            type: 'object',
            additionalProperties: false,
            required: ['hits', 'summary'],
            properties: {
              hits: { type: 'integer' },
              summary: { type: 'string' },
            },
          },
          render: (_args: unknown, value: unknown) => {
            const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
            return [{ type: 'text', text: typeof v.summary === 'string' ? v.summary : 'No matching style memories.' }];
          },
        },
        async execute(args: Record<string, unknown>) {
          const query = typeof args.query === 'string' ? args.query : '';
          const limit = typeof args.limit === 'number' && args.limit > 0 ? Math.min(10, Math.floor(args.limit)) : 5;
          const hits = service.lookup(query, limit);
          if (hits.length === 0) {
            return { hits: 0, summary: 'No matching style memory rollouts found.' };
          }
          const formatted = hits
            .map((hit) => {
              const lines = [`### ${hit.slug} (session=${hit.sessionId}, usage=${hit.usageCount})`];
              for (const sig of hit.matchedSignals) {
                lines.push(`- "${sig.quote}" (${sig.context}) -> ${sig.defaultBehavior}`);
              }
              for (const sample of hit.matchedSamples) {
                lines.push(`- Sample (${sample.label}): "${sample.excerpt}"`);
              }
              if (hit.matchedTraits.length > 0) {
                lines.push(`- Traits: ${hit.matchedTraits.join('; ')}`);
              }
              return lines.join('\n');
            })
            .join('\n\n');
          return { hits: hits.length, summary: formatted };
        },
      }),
    'dsh-style-memory: style_memory_lookup tool',
  );

  scope.effect(
    () =>
      tools.register({
        name: 'style_memory_note',
        description:
          'Record an explicit user request to remember, correct, or forget a speaking/writing style preference or phrasing trigger. Only call when the user explicitly asks to update their style memory.',
        parameters: {
          type: 'object',
          additionalProperties: false,
          required: ['action', 'text'],
          properties: {
            action: {
              type: 'string',
              enum: ['add', 'correct', 'forget'],
              description: 'Whether to add a new style rule, correct an older one, or forget a rule.',
            },
            quote: {
              type: 'string',
              description: 'Optional verbatim user phrase or shorthand trigger.',
            },
            text: {
              type: 'string',
              description: 'The rule, correction, or target phrase to forget.',
            },
          },
        },
        output: {
          schema: {
            type: 'object',
            additionalProperties: false,
            required: ['ok', 'message'],
            properties: {
              ok: { type: 'boolean' },
              message: { type: 'string' },
            },
          },
          render: (_args: unknown, value: unknown) => {
            const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
            return [{ type: 'text', text: typeof v.message === 'string' ? v.message : 'Updated style memory note.' }];
          },
        },
        async execute(args: Record<string, unknown>) {
          const action =
            args.action === 'forget' || args.action === 'correct' ? (args.action as AdHocNoteAction) : 'add';
          const text = typeof args.text === 'string' ? args.text : '';
          const quote = typeof args.quote === 'string' ? args.quote : undefined;
          const { note } = await service.addNote({ action, quote, text });
          return {
            ok: true,
            message: `Recorded ${note.action} style memory note (${note.id}) and consolidated summary.`,
          };
        },
      }),
    'dsh-style-memory: style_memory_note tool',
  );
}

export function apply(ctx: any, config: { dataDir?: string } = {}) {
  const storage = new StyleMemoryStorage(resolveDataDir(config.dataDir));
  const service = new StyleMemoryService(ctx, storage);

  ctx.effect(() => () => service.dispose(), 'dsh-style-memory: dispose service');

  const order =
    typeof ctx.systemPrompt?.getSectionOrder === 'function'
      ? (ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_SUFFIX') ?? 10200) - 40
      : SECTION_ORDER_FALLBACK;

  ctx.effect(
    () =>
      ctx.systemPrompt.section({
        name: SECTION_NAME,
        order,
        interpolate: false,
        text: (assembleCtx?: any) => service.renderSystemPrompt(assembleCtx),
      }),
    'dsh-style-memory: system prompt section',
  );

  ctx.on?.('session/event', (session: any, event: any) => service.onSessionEvent(session, event));
  ctx.on?.('session/disposed', (session: any) => service.onSessionDisposed(session));

  if (typeof ctx.inject === 'function') {
    ctx.inject(['tools'], (scope: any) => registerTools(scope, service));
  } else {
    registerTools(ctx, service);
  }

  new StyleMemoryRpcService(ctx, service);
  ctx.logger?.info?.(
    `[dsh-style-memory] active (enabled=${storage.getSettings().enabled}, mode=${storage.getSettings().mode})`,
  );
}
