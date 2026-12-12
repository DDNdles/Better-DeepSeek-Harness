import { appendFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { LlmAdapter } from '@deepseek-ai/dsh-llm';

export const name = 'dsho-native-smoke';
export const inject = ['llm'];

class Fixture extends LlmAdapter {
  counts = new Map();

  async listModels(provider) {
    return Promise.all(['fixture-base', 'fixture-planner', 'fixture-executor', 'fixture-extra-a', 'fixture-extra-b']
      .map(id => this.resolveModel(provider, id)));
  }

  async resolveModel(provider, id) {
    const name = id === 'fixture-executor' ? 'fixture-executor-with-an-extraordinarily-long-display-name · routing group' : id;
    return { provider, id, name, context: { contextWindow: 128000 }, defaultMaxTokens: 4096,
      reasoning: { efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }] } };
  }

  async *stream(options) {
    const tools = options.tools?.map(tool => tool.name) ?? [];
    const session = options.sessionId;
    const { model } = options;
    const route = `${session}/${model}`;
    const count = this.counts.get(route) ?? 0;
    if (session) this.counts.set(route, count + 1);
    if (session && process.env.DSHO_SMOKE_TRACE) {
      appendFileSync(process.env.DSHO_SMOKE_TRACE, `${JSON.stringify({ session, model, tools, effort: options.reasoningEffort })}\n`);
    }
    const phaseTool = session && model === 'fixture-planner' ? 'orchestrator_handoff'
      : session && model === 'fixture-executor' && count === 0 ? 'orchestrator_replan' : undefined;
    if (phaseTool && tools.includes(phaseTool)) {
      const args = JSON.stringify({ detail: phaseTool === 'orchestrator_handoff'
        ? 'Offline fixture plan: verify an in-turn hand-off without modifying files.'
        : 'Offline fixture blocker: verify that the planner can resume the same turn.' });
      const block = { type: 'tool-call', id: randomUUID(), name: phaseTool, arguments: args };
      yield { type: 'block-start', index: 0, blockType: block.type };
      yield { type: 'tool-call-delta', index: 0, id: block.id, name: block.name, argumentsDelta: block.arguments };
      yield { type: 'block-end', index: 0, block };
      yield { type: 'finish', reason: { kind: 'tool-calls' } };
      return;
    }
    const text = session && model === 'fixture-executor' ? 'ORCHESTRATOR_SMOKE_COMPLETE' : 'Fixture base response';
    yield { type: 'block-start', index: 0, blockType: 'text' };
    yield { type: 'text-delta', index: 0, text };
    yield { type: 'block-end', index: 0, block: { type: 'text', text } };
    yield { type: 'finish', reason: { kind: 'stop' } };
  }
}

export function apply(ctx) {
  ctx.llm.registerAdapter(['dsho-fixture'], new Fixture());
}
