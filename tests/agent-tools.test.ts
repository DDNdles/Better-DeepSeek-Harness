import { describe, expect, it } from 'vitest';
import { AgentToolRegistry } from '@deepseek-ai/dsh-tools/pipeline';

describe('per-agent control tools', () => {
  it('offers registered controls only to agents explicitly admitted by the registry', () => {
    const registry = new AgentToolRegistry();
    const first = { id: 'first' } as Parameters<typeof registry.set>[0];
    const second = { id: 'second' } as Parameters<typeof registry.set>[0];
    registry.register({
      name: 'orchestrator_handoff',
      description: 'Hand off a plan.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
      output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: String(value) }] },
      async execute() { return 'handed off'; },
    });

    expect(registry.get('orchestrator_handoff', first)).toBeUndefined();
    registry.set(first, ['orchestrator_handoff']);
    expect(registry.get('orchestrator_handoff', first)?.name).toBe('orchestrator_handoff');
    expect(registry.get('orchestrator_handoff', second)).toBeUndefined();
    registry.set(first, []);
    expect(registry.get('orchestrator_handoff', first)).toBeUndefined();
  });
});
