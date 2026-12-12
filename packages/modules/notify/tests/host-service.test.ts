import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import { Context } from '@deepseek-ai/cordis';
import { TypertRegistry } from '@deepseek-ai/dsh-typert-registry';
import type { NotificationPayload } from '../src/core/types.js';
import { NotifyRpcService } from '../src/host/rpc.js';
import { NotifyService } from '../src/host/service.js';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-notify-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('NotifyService lifecycle & filtering', () => {
  test('notifies once when a top-level turn completes with snippet and duration', () => {
    let clock = 1_000;
    const sent: NotificationPayload[] = [];
    const service = new NotifyService({
      dataDir: ':memory:',
      now: () => clock,
      locale: 'en-US',
      send: async (payload) => {
        sent.push(payload);
        return { ok: true, channel: 'windows-toast' };
      },
    });

    const session = { id: 'sess-1', header: { cwd: '/workspace/demo-app' } };
    service.onSessionEvent(session, { type: 'turn/start', data: { turn: 1 } });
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

    // Duplicate turn/end for the same turn should be ignored.
    service.onSessionEvent(session, {
      type: 'turn/end',
      data: { turn: 1, reason: { kind: 'completed' } },
    });

    expect(sent).toHaveLength(1);
    expect(sent[0]).toEqual({
      title: 'Task Completed · demo-app',
      body: 'Implemented the fix cleanly. · 14s',
      sound: true,
    });
  });

  test('ignores subagents, aborted/errored turns, and disabled state', () => {
    const sent: NotificationPayload[] = [];
    const service = new NotifyService({
      dataDir: ':memory:',
      locale: 'en-US',
      send: async (payload) => {
        sent.push(payload);
        return { ok: true, channel: 'linux-notify-send' };
      },
    });

    const subagent = { id: 'sub-1', header: { origin: 'subagent', delegationDepth: 1 } };
    service.onSessionEvent(subagent, { type: 'turn/start', data: { turn: 1 } });
    service.onSessionEvent(subagent, {
      type: 'turn/end',
      data: { turn: 1, reason: { kind: 'completed' } },
    });

    const main = { id: 'main-1', header: {} };
    service.onSessionEvent(main, { type: 'turn/start', data: { turn: 1 } });
    service.onSessionEvent(main, {
      type: 'turn/end',
      data: { turn: 1, reason: { kind: 'aborted', reason: { kind: 'user' } } },
    });

    service.updateSettings({ enabled: false });
    service.onSessionEvent(main, { type: 'turn/start', data: { turn: 2 } });
    service.onSessionEvent(main, {
      type: 'turn/end',
      data: { turn: 2, reason: { kind: 'completed' } },
    });

    expect(sent).toHaveLength(0);
  });

  test('persists settings to disk and enforces owner guard on mutating RPC endpoints', async () => {
    const dir = makeTempDir();
    const sent: NotificationPayload[] = [];
    const service = new NotifyService({
      dataDir: dir,
      locale: 'zh-CN',
      send: async (payload) => {
        sent.push(payload);
        return { ok: true, channel: 'windows-toast' };
      },
    });

    expect(service.getSettings()).toEqual({ enabled: true, sound: true });
    expect(service.updateSettings({ sound: false })).toEqual({ enabled: true, sound: false });

    const reloaded = new NotifyService({ dataDir: dir });
    expect(reloaded.getSettings()).toEqual({ enabled: true, sound: false });

    const guestCtx: any = new Context();
    new TypertRegistry(guestCtx);
    guestCtx.provide('invocation', { peer: { principal: { kind: 'guest' }, interactions: 'read' } });
    const guestRpc = new NotifyRpcService(guestCtx, service);
    const controller = new AbortController();

    expect(await guestRpc.settings({}, controller.signal)).toEqual({ enabled: true, sound: false });
    await expect(guestRpc.updateSettings({ enabled: false }, controller.signal)).rejects.toMatchObject({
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
  });
});
