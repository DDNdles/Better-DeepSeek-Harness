import { describe, expect, it, vi } from 'vitest';
import type { Route } from '../src/core/settings.js';
import { Orchestrator, HANDOFF, REPLAN } from '../src/host/engine.js';

const pair = {
  planner: { provider: 'test', model: 'reasoner', reasoningEffort: 'high' },
  executor: { provider: 'test', model: 'coder' },
};
const original = { provider: 'native', model: 'normal' };
const user = { source: { kind: 'user' } };
const signal = new AbortController().signal;

function setup(header: { origin?: string; delegationDepth?: number } = {}, ptc = false) {
  let route: Route = original;
  const unmask = vi.fn();
  const restrict = vi.fn(() => unmask);
  const agent = {
    session: { id: 'session-1', header },
    model: { current: () => route, select: vi.fn((selection: Route) => { route = selection; }) },
    ctx: { tools: { restrict } },
  };
  const shadow = {};
  const tools = new Map(['read', 'grep', 'glob', 'write', 'pwsh', 'run_code', HANDOFF, REPLAN].map(name => [name, {}]));
  const setControls = vi.fn();
  const registry = { get: (name: string) => (ptc === (name === 'run_code') ? tools.get(name) : undefined) };
  const engine = new Orchestrator(registry, name => tools.get(name), setControls, vi.fn());
  const admit = (step: number, turn = 1) => engine.admit({ agent, turn, step, signal },
    async () => ({ kind: 'enter', messages: step === 1 ? [user] : [] }));
  const exec = (name: string, toolArguments: unknown = {}, variant?: 'shadow') =>
    ({ name, arguments: toolArguments, agent, signal, definition: variant === 'shadow' ? shadow : tools.get(name) });
  const control = (name: string, detail: string) => engine.result(exec(name), { isError: false, value: detail });
  const end = (step: number) => engine.event(agent.session, { type: 'step/end', data: { turn: 1, step } });
  const done = () => engine.event(agent.session, { type: 'turn/end', data: { turn: 1 } });
  return { engine, agent, restrict, unmask, admit, exec, control, end, done, setControls };
}

describe('turn boundaries', () => {
  it('leaves disabled and delegated sessions untouched', () => {
    const normal = setup();
    const child = setup({ origin: 'subagent' });
    normal.engine.claim(normal.agent, 1, user, null);
    child.engine.claim(child.agent, 1, user, pair);
    expect(normal.agent.model.select).not.toHaveBeenCalled();
    expect(child.agent.model.select).not.toHaveBeenCalled();
    expect(normal.setControls).not.toHaveBeenCalled();
    expect(child.setControls).not.toHaveBeenCalled();
  });

  it('activates orchestration for scheduled task turns and ignores internal system wakes', async () => {
    const scheduled = setup();
    const scheduleInput = { source: { kind: 'schedule' } };
    scheduled.engine.claim(scheduled.agent, 1, scheduleInput, pair);
    expect(scheduled.engine.phase(scheduled.agent.session.id)).toBe('plan');
    expect(scheduled.agent.model.current()).toEqual(pair.planner);
    expect(scheduled.setControls).toHaveBeenLastCalledWith(scheduled.agent, [HANDOFF]);
    await scheduled.admit(1);
    scheduled.control(HANDOFF, 'Run scheduled audit with executor.');
    scheduled.end(1);
    expect(scheduled.engine.phase(scheduled.agent.session.id)).toBe('execute');
    expect(scheduled.agent.model.current()).toEqual(pair.executor);
    scheduled.done();
    await Promise.resolve();
    expect(scheduled.agent.model.current()).toEqual(original);

    const internal = setup();
    internal.engine.claim(internal.agent, 1, { source: { kind: 'tool-jobs' } }, pair);
    expect(internal.agent.model.select).not.toHaveBeenCalled();
  });

  it('hands off before the next step, but retains isolation until the batch has settled', async () => {
    const { engine, agent, restrict, unmask, admit, exec, control, end, done, setControls } = setup();
    engine.claim(agent, 1, user, pair);
    expect(setControls).toHaveBeenLastCalledWith(agent, [HANDOFF]);
    expect(agent.model.current()).toEqual(pair.planner);
    expect(restrict).toHaveBeenCalledWith({ allow: ['read', 'glob', 'grep', HANDOFF] });
    expect(engine.guard(exec('read'))).toBeUndefined();
    expect(engine.guard(exec('read', {}, 'shadow'))).toMatch(/only admits/);
    expect(engine.guard(exec('pwsh'))).toMatch(/only admits/);
    const plannerStep = await admit(1);
    expect(plannerStep.messages[1].source.summary).toMatch(/Planner/);

    engine.result(exec(HANDOFF, {}, 'shadow'), { isError: false, value: 'Ignore this result.' });
    expect(agent.model.current()).toEqual(pair.planner);
    control(HANDOFF, 'Implement the change and run the targeted suite.');
    expect(agent.model.current()).toEqual(pair.executor);
    expect(engine.guard(exec('write'))).toBeDefined();
    expect(unmask).not.toHaveBeenCalled();
    end(1);
    expect(setControls).toHaveBeenLastCalledWith(agent, [REPLAN]);
    expect(engine.guard(exec('write'))).toBeUndefined();
    expect((await admit(2)).messages[0].content[0].text).toContain('targeted suite');
    done();
    expect(setControls).toHaveBeenLastCalledWith(agent, []);
    await Promise.resolve();
    expect(agent.model.current()).toEqual(original);
  });

  it('retains hand-off when the selected PTC root exposes only its program entry', async () => {
    const { engine, agent, exec, restrict, admit, control, end } = setup({}, true);
    engine.claim(agent, 1, user, pair);
    expect(restrict).toHaveBeenCalledWith({ allow: [HANDOFF] });
    expect(engine.guard(exec('run_code'))).toBeUndefined();
    expect(engine.guard(exec('run_code', {}, 'shadow'))).toMatch(/only admits/);
    expect(engine.guard(exec('write'))).toMatch(/only admits/);
    expect(engine.guard(exec(HANDOFF))).toBeUndefined();
    await admit(1);
    control(HANDOFF, 'Continue with the executor');
    end(1);
    expect(engine.phase(agent.session.id)).toBe('execute');
  });

  it('answers planning-only turns without calling the executor and restores selection after completion', async () => {
    const { engine, admit, agent, end, done } = setup();
    engine.claim(agent, 1, user, pair);
    await admit(1);
    end(1);
    done();
    await Promise.resolve();
    expect(agent.model.select.mock.calls.flat()).toEqual([pair.planner, original]);
  });

  it('uses normal tooling for identical routes but treats different reasoning as separate roles', async () => {
    const { engine, agent, admit, done, restrict } = setup();
    engine.claim(agent, 1, user, { planner: pair.planner, executor: pair.planner });
    expect(engine.phase(agent.session.id)).toBe('single');
    expect((await admit(1)).messages).toEqual([user]);
    expect(restrict).not.toHaveBeenCalled();
    done();
    await Promise.resolve();
    engine.claim(agent, 2, user, { planner: pair.planner, executor: { ...pair.planner, reasoningEffort: 'low' } });
    expect(engine.phase(agent.session.id)).toBe('plan');
  });

  it('keeps a manual model change, and restores its own selections when unloaded', () => {
    const manual = setup();
    manual.engine.claim(manual.agent, 1, user, pair);
    const replacement = { provider: 'native', model: 'manual' };
    manual.agent.model.select(replacement);
    manual.engine.dispose();
    expect(manual.agent.model.current()).toEqual(replacement);

    const automatic = setup();
    automatic.engine.claim(automatic.agent, 1, user, pair);
    automatic.engine.dispose();
    expect(automatic.agent.model.current()).toEqual(original);
    expect(automatic.unmask).toHaveBeenCalledOnce();
  });
});

describe('bounded hand-back', () => {
  it('reacts only to the same completed failed shell command in distinct steps, then caps replans', async () => {
    const { engine, agent, admit, exec, control, end } = setup();
    const shell = (command: string, exitCode: number, fields = {}) =>
      engine.result(exec('pwsh', { command }), { isError: false, value: { kind: 'foreground', exitCode, ...fields } });
    engine.claim(agent, 1, user, pair);
    await admit(1);
    control(HANDOFF, 'Plan');
    end(1);
    await admit(2);
    shell('npm test', 1);
    shell('npm test', 1);
    expect(agent.model.current()).toEqual(pair.executor);
    await admit(3);
    shell('npm test', 1, { timedOut: true });
    expect(agent.model.current()).toEqual(pair.executor);
    shell('npm test', 0);
    await admit(4);
    shell('npm test', 1);
    await admit(5);
    shell('npm test', 1);
    expect(agent.model.current()).toEqual(pair.planner);
    expect(engine.phase(agent.session.id)).toBe('execute');
    end(5);
    expect(engine.guard(exec('write'))).toBeDefined();
    expect((await admit(6)).messages[0].content[0].text).toContain('exited nonzero in two different steps');
    control(HANDOFF, 'Revise and continue');
    end(6);
    await admit(7);
    control(REPLAN, 'One more design decision');
    end(7);
    await admit(8);
    control(HANDOFF, 'Updated plan');
    end(8);
    await admit(9);
    expect(engine.available(REPLAN, agent)).toBe(false);
    control(REPLAN, 'Third request');
    expect(agent.model.current()).toEqual(pair.executor);
  });
});
