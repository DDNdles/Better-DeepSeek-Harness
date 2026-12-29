import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Context } from '@deepseek-ai/cordis';
import { afterEach, describe, expect, it } from 'vitest';
import { apply } from '../src/host/index.js';
import { StyleMemoryService } from '../src/host/pipeline.js';
import { StyleMemoryStorage } from '../src/host/storage.js';

const tempDirs: string[] = [];

function mkTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-style-memory-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function createMockLlm(responses: string[]) {
  let index = 0;
  return {
    stream: async function* () {
      const text = responses[Math.min(index++, responses.length - 1)] ?? '';
      yield { type: 'block-start', index: 0, blockType: 'text' };
      yield { type: 'text-delta', index: 0, text };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  };
}

async function createHarness(options: { llmResponses?: string[]; peer?: any } = {}) {
  const dataDir = mkTempDir();
  const emitted: string[] = [];
  const registeredTools = new Map<string, any>();
  const registeredSections: any[] = [];
  const llm = options.llmResponses ? createMockLlm(options.llmResponses) : undefined;

  const root = new Context() as any;
  root.provide('systemPrompt', {
    getSectionOrder: () => 10200,
    section(def: any) {
      registeredSections.push(def);
      return () => {};
    },
  });
  root.provide('tools', {
    register(def: any) {
      registeredTools.set(def.name, def);
      return () => registeredTools.delete(def.name);
    },
  });
  root.provide('typertGateway', {
    registerService() {
      return () => {};
    },
    register() {
      return () => {};
    },
  });
  root.provide('agentDefaultModel', {
    currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat' }),
  });
  if (llm) {
    root.provide('llm', llm);
  }

  root.on('system-prompt/change', () => emitted.push('system-prompt/change'));

  root.plugin({ name: 'dsh-style-memory', inject: ['systemPrompt', 'typertGateway'], apply }, { dataDir });
  await new Promise((r) => setTimeout(r, 20));

  const rpc = root.get('dshStyleMemory');
  const callerCtx = options.peer
    ? (() => {
        const derived = root.extend();
        Object.defineProperty(derived, 'invocation', { value: { peer: options.peer }, configurable: true });
        return derived;
      })()
    : root;

  return {
    dataDir,
    root,
    emitted,
    registeredTools,
    registeredSections,
    getRpc() {
      return callerCtx.get('dshStyleMemory') ?? rpc;
    },
    fire(event: string, ...args: any[]) {
      root.emit(event, ...args);
    },
  };
}

describe('dsh-style-memory host plugin', () => {
  it('registers systemPrompt section and rc.3/0.4 compliant tools without minimum keyword', async () => {
    const h = await createHarness();
    expect(h.registeredSections).toHaveLength(1);
    expect(h.registeredSections[0].interpolate).toBe(false);
    expect(h.registeredTools.has('style_memory_lookup')).toBe(true);
    expect(h.registeredTools.has('style_memory_note')).toBe(true);

    for (const tool of h.registeredTools.values()) {
      const serialized = JSON.stringify({ params: tool.parameters, output: tool.output.schema });
      expect(serialized).not.toContain('"minimum"');
      expect(tool.parameters.additionalProperties).toBe(false);
      expect(tool.output.schema.additionalProperties).toBe(false);
    }
  });

  it('extracts Phase 1 signals and runs Phase 2 consolidation on session events, skipping subagents', async () => {
    const phase1Json = JSON.stringify({
      shouldSave: true,
      slug: 'concise-cn-review',
      communicationTraits: ['Direct Chinese feedback', 'Demands concrete visual evidence'],
      phrasingSignals: [
        {
          quote: '只规划不执行',
          context: 'design review',
          defaultBehavior: 'Return plan only without modifying files.',
          scope: 'global',
          confidence: 'explicit',
        },
      ],
      writingSamples: [
        {
          label: 'Direct steering',
          excerpt: '先出方案，别急着改代码。',
          traits: ['direct', 'brief'],
        },
      ],
      summaryMarkdown: '- User gated edits behind explicit planning.',
    });

    const phase2Summary = [
      'v1',
      '',
      '## User Voice Profile',
      '- Chinese developer who gives crisp, direct steering.',
      '',
      '## Phrasing & Triggers',
      '- `"只规划不执行"` (design review) -> Return plan only without modifying files.',
      '',
      '## Communication Preferences',
      '- Prefer concrete visual proof over generic assurances.',
      '',
      '## Style Samples',
      '- **Direct steering**: "先出方案，别急着改代码。" *(direct, brief)*',
    ].join('\n');

    const h = await createHarness({ llmResponses: [phase1Json, phase2Summary] });

    // Subagent session should be ignored
    const subagent = { id: 'sub-1', header: { origin: 'subagent', delegationDepth: 1 } };
    h.fire('session/event', subagent, { type: 'turn/start', seq: 1, data: { turn: 1 } });
    h.fire('session/event', subagent, {
      type: 'user/message',
      seq: 2,
      surfaceOp: 'append',
      data: { content: [{ type: 'text', text: 'internal subagent prompt' }], source: { kind: 'user' } },
    });
    h.fire('session/event', subagent, { type: 'turn/end', seq: 3, data: { turn: 1, reason: { kind: 'completed' } } });

    // Root session with 2 completed turns triggers Phase 1 -> Phase 2
    const root = { id: 'root-1', header: { origin: 'user', cwd: 'D:/work/demo' } };
    for (const turn of [1, 2]) {
      h.fire('session/event', root, { type: 'turn/start', seq: turn * 10, data: { turn } });
      h.fire('session/event', root, {
        type: 'user/message',
        seq: turn * 10 + 1,
        surfaceOp: 'append',
        data: {
          content: [{ type: 'text', text: turn === 1 ? '只规划不执行，先给我看方案' : '先出方案，别急着改代码。' }],
          source: { kind: 'user' },
        },
      });
      h.fire('session/event', root, {
        type: 'assistant/message',
        seq: turn * 10 + 2,
        surfaceOp: 'append',
        data: { turn, interrupted: false, message: { content: [{ type: 'text', text: '好的，先给出方案。' }] } },
      });
      h.fire('session/event', root, {
        type: 'turn/end',
        seq: turn * 10 + 3,
        data: { turn, reason: { kind: 'completed' } },
      });
    }

    // Wait for setImmediate + async queue to finish
    await new Promise((r) => setTimeout(r, 80));

    const promptText = h.registeredSections[0].text({ scope: { session: root } });
    expect(promptText).toContain('只规划不执行');
    expect(promptText).toContain('STYLE_MEMORY_SUMMARY BEGINS');

    // Subagent prompt injection is suppressed by default
    expect(h.registeredSections[0].text({ scope: { session: subagent } })).toBe('');

    // Lookup tool increments usageCount
    const lookupTool = h.registeredTools.get('style_memory_lookup');
    const lookupResult = await lookupTool.execute({ query: '只规划不执行' });
    expect(lookupResult.hits).toBe(1);
    expect(lookupResult.summary).toContain('usage=1');

    // Note tool records explicit rule and writes summary + handbook
    const noteTool = h.registeredTools.get('style_memory_note');
    const noteRes = await noteTool.execute({
      action: 'add',
      quote: '全部做完',
      text: 'Execute every approved stage without pausing.',
    });
    expect(noteRes.ok).toBe(true);
    expect(fs.existsSync(path.join(h.dataDir, 'memory_summary.md'))).toBe(true);
    expect(fs.existsSync(path.join(h.dataDir, 'MEMORY.md'))).toBe(true);
    expect(h.emitted.length).toBeGreaterThanOrEqual(2);
  });

  it('supports offline writing sample analysis, skill export, and reset', async () => {
    const dataDir = mkTempDir();
    const storage = new StyleMemoryStorage(dataDir);
    const service = new StyleMemoryService({ get: () => undefined, emit() {} }, storage);

    const snap = await service.analyzeSample({
      label: 'Weekly update',
      text: '本周进度：\n- 完成核心链路\n- 补齐单测\n下周计划直接推进发布。',
    });
    expect(snap.stats.rolloutCount).toBe(1);
    expect(snap.stats.sampleCount).toBe(1);
    expect(snap.summaryMarkdown).toContain('Weekly update');

    const skill = service.exportSkill();
    expect(skill.filename).toBe('write-like-me/SKILL.md');
    expect(skill.content).toContain('name: write-like-me');

    const afterReset = await service.resetAll();
    expect(afterReset.stats.rolloutCount).toBe(0);
    expect(afterReset.summaryMarkdown).toBe('');
  });

  it('blocks non-owner RPC mutations while allowing read-only snapshot', async () => {
    const h = await createHarness({ peer: { principal: { kind: 'guest' }, interactions: 'read' } });
    const rpc = h.getRpc();
    expect(rpc).toBeDefined();

    // Read-only allowed
    const snap = await rpc.call('snapshot', {}, new AbortController().signal);
    expect(snap.settings.enabled).toBe(true);

    // Mutating rejected
    await expect(
      rpc.call('updateSettings', { enabled: false }, new AbortController().signal),
    ).rejects.toThrow(/Only the owner/);
  });
});
