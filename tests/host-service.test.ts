import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { Context } from '@deepseek-ai/cordis';
import { TypertRegistry } from '@deepseek-ai/dsh-typert-registry';
import type { NotificationPayload } from '../src/core/types.js';
import type { SendNotificationOptions } from '../src/core/notifier.js';
import { NotifyRpcService } from '../src/host/rpc.js';
import { NotifyService } from '../src/host/service.js';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-notify-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  vi.useRealTimers();
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('NotifyService completion, choice, interruption, and background gating', () => {
  test('notifies once in the background when a top-level task fully completes', async () => {
    vi.useFakeTimers();
    let clock = 1_000;
    const sent: Array<{ payload: NotificationPayload; options?: SendNotificationOptions }> = [];
    const service = new NotifyService({
      dataDir: ':memory:',
      now: () => clock,
      locale: 'en-US',
      isBackground: () => true,
      completionSettleMs: 500,
      send: async (payload, options) => {
        sent.push({ payload, options });
        return { ok: true, channel: 'windows-toast' };
      },
    });

    const session = { id: 'sess-1', header: { cwd: '/workspace/demo-app' } };
    service.onSessionEvent(session, { type: 'turn/start', data: { turn: 1 } });
    service.onSessionEvent(session, { type: 'step/start', data: { turn: 1, step: 1 } });
    clock = 15_000;
    service.onSessionEvent(session, {
      type: 'assistant/message',
      data: {
        turn: 1,
        message: { content: [{ type: 'text', text: 'Implemented the fix cleanly.' }] },
      },
    });
    service.onSessionEvent(session, {
      type: 'turn/end',
      data: { turn: 1, reason: { kind: 'completed' } },
    });

    // Not fired synchronously before settle window elapses.
    expect(sent).toHaveLength(0);

    await vi.advanceTimersByTimeAsync(500);

    // Duplicate turn/end for the same turn should be ignored.
    service.onSessionEvent(session, {
      type: 'turn/end',
      data: { turn: 1, reason: { kind: 'completed' } },
    });
    await vi.advanceTimersByTimeAsync(500);

    expect(sent).toHaveLength(1);
    expect(sent[0].payload).toEqual({
      title: 'All Tasks Completed · demo-app',
      body: 'Implemented the fix cleanly. · 14s',
      sound: true,
    });
    service.dispose();
  });

  test('does not notify when app is in foreground, for both completion and user choice', async () => {
    vi.useFakeTimers();
    const sent: NotificationPayload[] = [];
    const service = new NotifyService({
      dataDir: ':memory:',
      locale: 'zh-CN',
      isBackground: () => false,
      completionSettleMs: 200,
      choiceDelayMs: 100,
      send: async (payload) => {
        sent.push(payload);
        return { ok: true, channel: 'windows-toast' };
      },
    });

    const session = { id: 'fg-1', header: { cwd: 'C:\\work\\app' } };
    const stopApproval = service.observeApprovalRequest({
      agent: { id: 'fg-1', session },
      toolName: 'bash',
      reason: 'run build',
    });
    await vi.advanceTimersByTimeAsync(200);
    stopApproval();

    service.onSessionEvent(session, { type: 'turn/start', data: { turn: 1 } });
    service.onSessionEvent(session, {
      type: 'assistant/message',
      data: { turn: 1, message: { content: [{ type: 'text', text: '全部完成' }] } },
    });
    service.onSessionEvent(session, {
      type: 'turn/end',
      data: { turn: 1, reason: { kind: 'completed' } },
    });
    await vi.advanceTimersByTimeAsync(300);

    expect(sent).toHaveLength(0);

    // Explicit test notification still bypasses background gating.
    const testResult = await service.sendTest('zh-CN');
    expect(testResult.ok).toBe(true);
    expect(sent).toHaveLength(1);
    service.dispose();
  });

  test('notifies in the background for approval, user questions, plan review, run request, and fallback pause', async () => {
    vi.useFakeTimers();
    let clock = 10_000;
    const sent: NotificationPayload[] = [];
    const service = new NotifyService({
      dataDir: ':memory:',
      now: () => clock,
      locale: 'zh-CN',
      isBackground: () => true,
      choiceDelayMs: 100,
      choiceCooldownMs: 1000,
      send: async (payload) => {
        sent.push(payload);
        return { ok: true, channel: 'windows-toast' };
      },
    });

    const session = { id: 's-choice', header: { cwd: 'C:\\repo\\alpha' } };

    // 1. Auto-resolved approval settling before delay must NOT notify.
    const fastStop = service.observeApprovalRequest({
      agent: { id: 's-choice', session },
      toolName: 'read_file',
    });
    await vi.advanceTimersByTimeAsync(50);
    fastStop();
    await vi.advanceTimersByTimeAsync(200);
    expect(sent).toHaveLength(0);

    // 2. Real waiting approval notifies (and cancels generic agent/paused fallback for same session).
    service.onAgentPaused({ agent: { id: 's-choice', session }, id: 'pause-1' });
    const waitApproval = service.observeApprovalRequest({
      agent: { id: 's-choice', session },
      toolName: 'run_command',
      reason: '执行部署脚本',
    });
    await vi.advanceTimersByTimeAsync(400);
    waitApproval();
    service.onAgentResumed({ agent: { id: 's-choice', session }, id: 'pause-1' });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toEqual({
      title: '需要您的选择 · alpha',
      body: '请确认操作：run_command（执行部署脚本）',
      sound: true,
    });

    // 3. User question (ask_user_question) after cooldown.
    clock += 2000;
    const waitQuestion = service.observeUserQuestionsRequest({
      agent: { id: 's-choice', session },
      questions: [
        { id: 'q1', header: '部署方式', question: '请选择目标环境' },
        { id: 'q2', question: '是否开启缓存？' },
      ],
    });
    await vi.advanceTimersByTimeAsync(150);
    waitQuestion();
    expect(sent).toHaveLength(2);
    expect(sent[1].title).toBe('需要您的选择 · alpha');
    expect(sent[1].body).toBe('部署方式：请选择目标环境（共 2 项）');

    // 4. Plan review via user-questions intent.
    clock += 2000;
    const waitPlan = service.observeUserQuestionsRequest({
      agent: { id: 's-choice', session },
      questions: [
        {
          id: 'plan',
          question: '确认执行改造计划',
          intent: { kind: 'plan-review', approve: '执行' },
        },
      ],
    });
    await vi.advanceTimersByTimeAsync(150);
    waitPlan();
    expect(sent).toHaveLength(3);
    expect(sent[2].body).toBe('计划方案等待您确认：确认执行改造计划');

    // 5. Generic agent/paused fallback (without approval/question waterfall).
    clock += 2000;
    service.onAgentPaused({ agent: { id: 's-choice', session }, id: 'pause-2' });
    await vi.advanceTimersByTimeAsync(300);
    service.onAgentResumed({ agent: { id: 's-choice', session }, id: 'pause-2' });
    expect(sent).toHaveLength(4);
    expect(sent[3].title).toBe('需要您的选择 · alpha');
    expect(sent[3].body).toContain('等待您的选择');

    // 6. Cordis dynamic plugin run approval.
    clock += 2000;
    service.onCordisRequestRun({
      requestId: 'req-1',
      agentId: 's-choice',
      name: 'demo-widget',
      requiresApproval: true,
    });
    await vi.advanceTimersByTimeAsync(150);
    service.onCordisRequestRunResolved({ requestId: 'req-1', outcome: 'approved' });
    expect(sent).toHaveLength(5);
    expect(sent[4].body).toContain('demo-widget');

    service.dispose();
  });

  test('stays silent on every mid-way interruption: aborted, error, max-tokens, blocked, interrupted, agent/error, empty turn, pending question', async () => {
    vi.useFakeTimers();
    const sent: NotificationPayload[] = [];
    const service = new NotifyService({
      dataDir: ':memory:',
      locale: 'en-US',
      isBackground: () => true,
      completionSettleMs: 100,
      send: async (payload) => {
        sent.push(payload);
        return { ok: true, channel: 'linux-notify-send' };
      },
    });

    const main = { id: 'main-1', header: {} };

    // Subagent completion is ignored.
    const sub = { id: 'sub-1', header: { origin: 'subagent', delegationDepth: 1 } };
    service.onSessionEvent(sub, { type: 'turn/start', data: { turn: 1 } });
    service.onSessionEvent(sub, {
      type: 'assistant/message',
      data: { turn: 1, message: { content: [{ type: 'text', text: 'sub done' }] } },
    });
    service.onSessionEvent(sub, {
      type: 'turn/end',
      data: { turn: 1, reason: { kind: 'completed' } },
    });

    // All non-completed turn/end reasons.
    let turn = 1;
    for (const reason of [
      { kind: 'aborted', reason: { kind: 'user' } },
      { kind: 'error', error: { message: 'network drop' } },
      { kind: 'max-tokens' },
      { kind: 'blocked' },
      { kind: 'interrupted' },
    ]) {
      service.onSessionEvent(main, { type: 'turn/start', data: { turn } });
      service.onSessionEvent(main, {
        type: 'assistant/message',
        data: { turn, message: { content: [{ type: 'text', text: 'partial' }] } },
      });
      service.onSessionEvent(main, { type: 'turn/end', data: { turn, reason } });
      turn++;
    }

    // Stream interrupted assistant message even if turn/end says completed.
    service.onSessionEvent(main, { type: 'turn/start', data: { turn } });
    service.onSessionEvent(main, {
      type: 'assistant/message',
      data: { turn, interrupted: true, message: { content: [{ type: 'text', text: 'cut off' }] } },
    });
    service.onSessionEvent(main, {
      type: 'turn/end',
      data: { turn, reason: { kind: 'completed' } },
    });
    turn++;

    // Turn that hit agent/error mid-way.
    service.onSessionEvent(main, { type: 'turn/start', data: { turn } });
    service.onSessionEvent(main, { type: 'step/start', data: { turn, step: 1 } });
    service.onAgentError({ agent: { id: 'main-1', session: main }, turn, step: 1, error: new Error('boom') });
    service.onSessionEvent(main, {
      type: 'turn/end',
      data: { turn, reason: { kind: 'completed' } },
    });
    turn++;

    // Empty turn (phase.step === 0, no step/start and no assistant/message).
    service.onSessionEvent(main, { type: 'turn/start', data: { turn } });
    service.onSessionEvent(main, {
      type: 'turn/end',
      data: { turn, reason: { kind: 'completed' } },
    });
    turn++;

    // Turn paused waiting on a timed ask_user_question pending result.
    service.onSessionEvent(main, { type: 'turn/start', data: { turn } });
    service.onSessionEvent(main, { type: 'step/start', data: { turn, step: 1 } });
    service.onSessionEvent(main, {
      type: 'tool/result',
      data: {
        turn,
        step: 1,
        message: {
          toolName: 'ask_user_question',
          content: [{ type: 'text', text: JSON.stringify({ pending: true, callId: 'c1' }) }],
        },
      },
    });
    service.onSessionEvent(main, {
      type: 'assistant/message',
      data: { turn, message: { content: [{ type: 'text', text: 'Waiting for your answer.' }] } },
    });
    service.onSessionEvent(main, {
      type: 'turn/end',
      data: { turn, reason: { kind: 'completed' } },
    });

    await vi.advanceTimersByTimeAsync(500);
    expect(sent).toHaveLength(0);
    service.dispose();
  });

  test('waits until queued turns, subagents, background jobs, and host activities all finish', async () => {
    vi.useFakeTimers();
    let clock = 1_000;
    const sent: NotificationPayload[] = [];
    let hostActivity: Array<{ kind: string }> = [];
    let agentRunning = false;

    const service = new NotifyService({
      dataDir: ':memory:',
      now: () => clock,
      locale: 'zh-CN',
      isBackground: () => true,
      completionSettleMs: 300,
      getAgent: () => ({ id: 'main-multi', status: agentRunning ? 'running' : 'idle' }),
      querySessionActivity: async () => hostActivity,
      send: async (payload) => {
        sent.push(payload);
        return { ok: true, channel: 'windows-toast' };
      },
    });

    const session = { id: 'main-multi', header: { cwd: 'C:\\work\\project' } };

    // Turn 1 spawns a subagent and a background job, then ends turn 1.
    service.onSessionEvent(session, { type: 'turn/start', data: { turn: 1 } });
    service.onSubagentStart({ runId: 'r1', parentSessionId: 'main-multi', id: 'child-1' });
    service.onSessionEvent(session, { type: 'job/registered', data: { jobId: 'job-1' } });
    service.onSessionEvent(session, {
      type: 'assistant/message',
      data: { turn: 1, message: { content: [{ type: 'text', text: '已派发后台子代理' }] } },
    });
    service.onSessionEvent(session, {
      type: 'turn/end',
      data: { turn: 1, reason: { kind: 'completed' } },
    });

    await vi.advanceTimersByTimeAsync(500);
    expect(sent).toHaveLength(0);

    // Subagent and job finish, host wakes turn 2, but another turn is queued within settle window.
    service.onSubagentEnd({ runId: 'r1', parentSessionId: 'main-multi', id: 'child-1' });
    service.onSessionEvent(session, { type: 'job/settled', data: { jobId: 'job-1' } });
    clock = 10_000;
    service.onSessionEvent(session, { type: 'turn/start', data: { turn: 2 } });
    service.onSessionEvent(session, {
      type: 'assistant/message',
      data: { turn: 2, message: { content: [{ type: 'text', text: '继续处理下一步' }] } },
    });
    service.onSessionEvent(session, {
      type: 'turn/end',
      data: { turn: 2, reason: { kind: 'completed' } },
    });

    // Next turn starts before settle window finishes -> turn 2 must NOT notify.
    await vi.advanceTimersByTimeAsync(150);
    clock = 21_000;
    service.onSessionEvent(session, { type: 'turn/start', data: { turn: 3 } });
    // Scheduled reminders (kind: 'schedule') do NOT block completion.
    hostActivity = [{ kind: 'schedule' }];
    service.onSessionEvent(session, {
      type: 'assistant/message',
      data: { turn: 3, message: { content: [{ type: 'text', text: '全部汇总完成！' }] } },
    });
    service.onSessionEvent(session, {
      type: 'turn/end',
      data: { turn: 3, reason: { kind: 'completed' } },
    });

    await vi.advanceTimersByTimeAsync(350);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toEqual({
      title: '任务已全部完成 · project',
      body: '全部汇总完成！ · 20 秒',
      sound: true,
    });
    service.dispose();
  });

  test('respects disabled setting and persists settings to disk with owner RPC guard', async () => {
    vi.useFakeTimers();
    const dir = makeTempDir();
    const sent: NotificationPayload[] = [];
    const service = new NotifyService({
      dataDir: dir,
      locale: 'zh-CN',
      isBackground: () => true,
      completionSettleMs: 100,
      send: async (payload) => {
        sent.push(payload);
        return { ok: true, channel: 'windows-toast' };
      },
    });

    expect(service.getSettings()).toEqual({ enabled: true, sound: true });
    expect(service.updateSettings({ sound: false })).toEqual({ enabled: true, sound: false });

    const reloaded = new NotifyService({ dataDir: dir });
    expect(reloaded.getSettings()).toEqual({ enabled: true, sound: false });

    service.updateSettings({ enabled: false });
    const main = { id: 'disabled-1', header: {} };
    service.onSessionEvent(main, { type: 'turn/start', data: { turn: 1 } });
    service.onSessionEvent(main, {
      type: 'assistant/message',
      data: { turn: 1, message: { content: [{ type: 'text', text: 'done' }] } },
    });
    service.onSessionEvent(main, {
      type: 'turn/end',
      data: { turn: 1, reason: { kind: 'completed' } },
    });
    await vi.advanceTimersByTimeAsync(200);
    expect(sent).toHaveLength(0);

    const guestCtx: any = new Context();
    new TypertRegistry(guestCtx);
    guestCtx.provide('invocation', { peer: { principal: { kind: 'guest' }, interactions: 'read' } });
    const guestRpc = new NotifyRpcService(guestCtx, service);
    const controller = new AbortController();

    expect(await guestRpc.settings({}, controller.signal)).toEqual({ enabled: false, sound: false });
    await expect(guestRpc.updateSettings({ enabled: true }, controller.signal)).rejects.toMatchObject({
      code: 'notify/unauthorized',
    });
    await expect(guestRpc.test({}, controller.signal)).rejects.toMatchObject({
      code: 'notify/unauthorized',
    });

    const ownerCtx: any = new Context();
    new TypertRegistry(ownerCtx);
    ownerCtx.provide('invocation', { peer: { principal: { kind: 'owner' }, interactions: 'answer' } });
    const ownerRpc = new NotifyRpcService(ownerCtx, service);
    const result = await ownerRpc.test({ locale: 'zh-CN' }, controller.signal);
    expect(result).toEqual({ ok: true, channel: 'windows-toast' });
    expect(sent).toHaveLength(1);
    expect(sent[0].sound).toBe(false);
    service.dispose();
    reloaded.dispose();
  });
});
