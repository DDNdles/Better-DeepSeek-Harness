import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import { Context } from '@deepseek-ai/cordis';
import { TypertRegistry } from '@deepseek-ai/dsh-typert-registry';
import { TypertGatewayService } from '@deepseek-ai/dsh-api-gateway';
import { ACTIVE_MODULES } from '@bdsh/shared';
import type { ControlStatusPayload } from '../packages/bundle/src/host/control-service.js';

const dist = path.resolve(import.meta.dirname, '../packages/bundle/dist');
const hostFile = path.join(dist, 'host/index.js');
const peer = {
  id: 'test-owner',
  principal: { kind: 'owner' },
  interactions: 'answer',
  signal: new AbortController().signal,
} as const;

function registrations<T extends { name: string }>() {
  const entries = new Map<string, T>();
  return {
    entries,
    register(item: T) {
      entries.set(item.name, item);
      return () => { entries.delete(item.name); };
    },
  };
}

async function startHost(ctx: Context, dshHome: string, failCommands = false) {
  const sections = registrations();
  const skills = registrations<{ name: string; path: string; content: string }>();
  const commands = registrations<{ name: string; definitionId: string; handler: Function }>();
  const tools = registrations();
  const stubs = {
    remoteAccess: { decide: () => ({ kind: 'allow' }) },
    systemPrompt: { section: sections.register },
    sessions: { list: () => [] },
    llm: {},
    compaction: {},
    skills,
    commands: failCommands ? { register() { throw new Error('command registration failed'); } } : commands,
    tools: { register: tools.register, guard: () => () => {} },
  };
  for (const [name, service] of Object.entries(stubs)) ctx.reflect.provide(name as never, service as never);
  await ctx.plugin(TypertRegistry);
  await ctx.plugin(TypertGatewayService);
  const bundle = await ctx.plugin(await import(pathToFileURL(hostFile).href), { dshHome });
  const gateway = ctx.get('typertGateway') as TypertGatewayService;
  const call = (namespace: string, endpoint: string, payload: Record<string, unknown> = {}) =>
    gateway.invoke({ namespace, method: 'call', args: { endpoint, payload }, peer: peer as never });
  const control = (endpoint: string, payload?: Record<string, unknown>) =>
    call('bdshControl', endpoint, payload) as Promise<ControlStatusPayload>;
  return { bundle, call, control, sections, skills, commands, tools };
}

async function withHost(test: (ctx: Context, home: string) => Promise<void>) {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), 'bdsh-int-'));
  const ctx = new Context();
  vi.stubEnv('DSH_HOME', home);
  vi.stubEnv('AGENTS_HOME', path.join(home, 'agents'));
  try {
    await test(ctx, home);
  } finally {
    await ctx.fiber.dispose();
    vi.unstubAllEnvs();
    await fs.rm(home, { recursive: true, force: true });
  }
}

describe('better-deepseek-harness Phase 2 bundle', () => {
  it('activates all 20 Cordis fibers, routes RPCs, loads the packaged skill and cascades toggles', () =>
    withHost(async (ctx, home) => {
      const { bundle, call, control, sections, skills, commands, tools } = await startHost(ctx, home);
      const status = await control('status');
      expect(status.legacyConflicts).toEqual([]);
      expect(status.modules.filter((item) => item.status === 'active')).toHaveLength(20);
      expect(status.modules.filter((item) => item.status === 'planned').map((item) => item.id)).toEqual(['workflow']);
      const fibers = [...ctx.registry.values()].flatMap((runtime) => [...runtime.fibers]);
      for (const { id, rpcNamespace } of ACTIVE_MODULES) {
        expect(fibers.find((fiber) => fiber.name === `bdsh:${id}`)?.state, id).toBe(bundle.state);
        if (rpcNamespace) expect(ctx.get(rpcNamespace as never), rpcNamespace).toBeDefined();
      }
      expect(tools.entries.has('compact_context')).toBe(true);
      expect(skills.entries.get('grill-me')).toMatchObject({
        path: path.join(dist, 'host/skills/grill-me/SKILL.md'),
        content: expect.stringMatching(/\S/),
      });
      expect(commands.entries.get('grill-me')).toMatchObject({
        definitionId: 'dsh-grill-me', handler: expect.any(Function),
      });
      expect(sections.entries.has('dsh-side-question:context')).toBe(true);
      expect(await call('dshSideQuestion', 'attachContext', {
        sideSessionId: 'side-1', parentSessionId: 'parent-1', quote: 'hello', sourceExcerpt: 'hello world',
      })).toMatchObject({ attached: true });
      expect(await call('dshNotify', 'settings')).toMatchObject({ enabled: true });
      expect(await call('dshOutputStyle', 'settings')).toMatchObject({ style: 'default' });
      expect(await call('dshModelHub', 'preferences')).toMatchObject({ preferredPort: 3497 });
      expect(await call('dshUsage', 'status')).toMatchObject({ totals: { total: { tokens: 0 } } });
      expect(await call('dshClean', 'snapshot')).toMatchObject({ categories: expect.any(Array) });
      expect(await call('dshSkillManager', 'listMarketRepositories')).toEqual([]);
      expect(await call('dshAgentMd', 'overview')).toMatchObject({ dshHome: home });

      const disabled = await control('toggleModule', { id: 'sidebar-chat', enabled: false });
      expect(disabled.modules.find((item) => item.id === 'sidebar-chat')?.status).toBe('disabled');
      expect(disabled.modules.find((item) => item.id === 'side-question')?.status).toBe('dependency-disabled');
      expect(sections.entries.has('dsh-side-question:context')).toBe(false);
      const restored = await control('resetDefaults');
      expect(restored.modules.filter((item) => item.status === 'active')).toHaveLength(20);
      expect(sections.entries.has('dsh-side-question:context')).toBe(true);
    }));

  it('skips standalone plugins and isolates a failed command registration from sibling RPCs', () =>
    withHost(async (ctx, home) => {
      ctx.reflect.provide('loader' as never, { entries: [{ id: 'dsh-model-hub' }] } as never);
      await ctx.plugin({ name: 'dsh-notify', apply() {} });
      const { control, call } = await startHost(ctx, home, true);
      const status = await control('status');
      expect([...status.legacyConflicts].sort()).toEqual(['dsh-model-hub', 'dsh-notify']);
      expect(status.modules.filter((item) => item.status === 'conflict').map((item) => item.id))
        .toEqual(['model-hub', 'notify']);
      expect(ctx.get('dshModelHub' as never)).toBeUndefined();
      expect(status.modules.find((item) => item.id === 'grill-me')).toMatchObject({
        status: 'error', message: 'command registration failed',
      });
      expect(await call('dshOutputStyle', 'settings')).toMatchObject({ style: 'default' });
    }));

  it('registers only a lazy client factory, then mounts 18 modules in dependency order', async () => {
    const code = await fs.readFile(path.join(dist, 'client.js'), 'utf8');
    const load = vi.fn();
    const window = Object.freeze({ __ModuleLoader__: Object.freeze({ load }) });
    const sandbox = { window, TextEncoder, TextDecoder, AbortController };
    vm.runInNewContext(code, sandbox);
    expect(load).toHaveBeenCalledTimes(1);
    const [registration] = load.mock.calls[0];
    expect(registration.id).toBe('better-deepseek-harness');
    const nativeRequire = createRequire(import.meta.url);
    const client = registration.factory((spec: string) => {
      if (['react', 'react/jsx-runtime', 'react-dom'].includes(spec)) return nativeRequire(spec);
      if (spec === '@deepseek-ai/dsh-client-ui-primitives') return {};
      throw new Error(`Unexpected external require: ${spec}`);
    });
    expect(load).toHaveBeenCalledTimes(1);
    expect(client.inject).toEqual(['connection', 'locale', 'slots']);
    const register = vi.fn();
    const mounted: string[] = [];
    client.apply({
      locale: { register },
      effect: (setup: () => unknown) => setup(),
      connection: { rpc: { call: async () => ({
        modules: ACTIVE_MODULES.map(({ id }) => ({ id, enabled: true, status: 'active' })),
      }) } },
      plugin: (plugin: { name: string }) => mounted.push(plugin.name),
    });
    await new Promise(setImmediate);
    const [, dictionaries] = register.mock.calls[0];
    expect(Object.keys(dictionaries).sort()).toEqual(['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh']);
    expect(mounted).toEqual(ACTIVE_MODULES.filter(({ hasClient }) => hasClient).map(({ id }) => `bdsh:${id}`));
    expect(mounted.indexOf('bdsh:sidebar-chat')).toBeLessThan(mounted.indexOf('bdsh:side-question'));
  });
});
