import { join, resolve } from 'node:path';
import Schema from '@deepseek-ai/schemastery';
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths';
import { AgentToolRegistry } from '@deepseek-ai/dsh-tools/pipeline';
import { Remote, RemoteError, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import { NAME, record, type Snapshot } from '../core/settings.js';
import { HANDOFF, Orchestrator, REPLAN } from './engine.js';
import { PairStore } from './store.js';

declare module '@deepseek-ai/dsh-typert-protocol/types' {
  interface RemoteErrorDetailsMap {
    'orchestrator/denied': Record<string, never>;
    'orchestrator/invalid': Record<string, never>;
  }
}

export const name = NAME;
export const inject = ['tools', 'typertGateway', 'agents'];
export const Config = Schema.object({ dataDir: Schema.string().default('') });

export function assertOwner(peer: unknown): void {
  const { principal, interactions } = record(peer);
  const { kind } = record(principal);
  if ((kind !== undefined && kind !== 'owner') || (interactions !== undefined && interactions !== 'answer')) {
    throw new RemoteError('orchestrator/denied', 'Only the owner can configure orchestration.', {});
  }
}

function sessionKey(value: unknown): string | undefined {
  if (value === undefined) return;
  if (typeof value !== 'string' || !value || value.length > 256 || value.trim() !== value) {
    throw new Error('Invalid session ID.');
  }
  return value;
}

class OrchestratorRpc extends TypertRemoteService {
  constructor(ctx: any, private readonly store: PairStore, private readonly enabled: Set<string>,
    private readonly engine: Orchestrator) {
    super(ctx, 'dshOrchestrator');
  }

  @Remote
  async call(endpoint: string, payload: unknown, _signal: AbortSignal): Promise<Snapshot> {
    assertOwner((this.ctx as any).invocation?.peer);
    try {
      const input = record(payload);
      const sessionId = sessionKey(input.sessionId);
      if (endpoint === 'save') this.store.save(input.pair);
      else if (endpoint === 'toggle') {
        if (!sessionId || typeof input.enabled !== 'boolean') throw new Error('Invalid session toggle.');
        if (input.enabled) {
          if (!this.store.get()) throw new Error('Save both models before enabling the mode.');
          if (this.enabled.size >= 1024 && !this.enabled.has(sessionId)) {
            throw new Error('Disable the mode in an old session before enabling it here.');
          }
          this.enabled.add(sessionId);
        } else this.enabled.delete(sessionId);
      } else if (endpoint !== 'status') throw new Error('Unknown orchestration action.');
      return { pair: this.store.get(), enabled: sessionId !== undefined && this.enabled.has(sessionId),
        phase: this.engine.phase(sessionId) };
    } catch (error) {
      throw new RemoteError('orchestrator/invalid', error instanceof Error ? error.message : String(error), {});
    }
  }
}

export function apply(ctx: any, config: { dataDir?: string } = {}) {
  const warn = (message: string) => ctx.logger?.warn?.(`[${NAME}] ${message}`);
  const store = new PairStore(join(config.dataDir ? resolve(config.dataDir) : join(resolveDshHome(), NAME), 'settings.json'), warn);
  const enabled = new Set<string>();
  const controls = new AgentToolRegistry();
  type RegistryAgent = Parameters<typeof controls.set>[0];
  const engine = new Orchestrator(ctx.tools, name => controls.get(name),
    (agent, names) => controls.set(agent as unknown as RegistryAgent, names), warn);
  new OrchestratorRpc(ctx, store, enabled, engine);
  const controlNames = [HANDOFF, REPLAN];
  for (const tool of controlNames) {
    controls.register({
      name: tool,
      host: 'independent',
      description: tool === HANDOFF
        ? 'Hand a concrete implementation plan to the configured executor in the same turn.'
        : 'Return to the read-only planner for a material blocker or unexpected project constraint.',
      parameters: {
        type: 'object',
        properties: { detail: { type: 'string', description: 'Plan and verification steps, or the blocker and current progress.' } },
        required: ['detail'],
        additionalProperties: false,
      },
      output: { schema: { type: 'string' }, render: (_args, text) => [{ type: 'text', text: String(text) }] },
      async execute(args, exec) {
        return engine.validateControl(tool, args, exec);
      },
    });
  }
  for (const agent of ctx.agents.list()) controls.set(agent, []);
  ctx.on('agent/created', ({ agent }: { agent: RegistryAgent }) => controls.set(agent, []));

  ctx.effect(() => () => engine.dispose());
  ctx.effect(() => ctx.tools.include(controls));
  ctx.effect(() => ctx.tools.guard((execution: Parameters<typeof engine.guard>[0]) => engine.guard(execution)));
  ctx.on('agent/inbox/claimed', ({ agent, turn, message }: {
    agent: Parameters<typeof engine.claim>[0]; turn: number; message: unknown;
  }) => engine.claim(agent, turn, message, enabled.has(agent.session.id) ? store.get() : null));
  ctx.on('agent/pre-step', engine.admit.bind(engine));
  ctx.on('tools/result', engine.result.bind(engine));
  ctx.on('session/event', engine.event.bind(engine));
}
