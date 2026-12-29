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
import { SubagentRuntime } from '@deepseek-ai/dsh-subagent';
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

async function startHost(ctx: Context, dshHome: string, failCommands = false, entry = hostFile) {
  const sections = registrations();
  const skills = registrations<{ name: string; path?: string; content: string; resourceBase: { path: string } }>();
  const commands = registrations<{ name: string; definitionId?: string; handler: Function }>();
  const tools = registrations();
  const stubs = {
    remoteAccess: { decide: () => ({ kind: 'allow' }) },
    systemPrompt: { section: sections.register, getSectionOrder: () => [] },
    agents: { list: () => [] },
    sessions: { list: () => [] },
    llm: {},
    compaction: {},
    skills,
    commands: failCommands ? { register() { throw new Error('command registration failed'); } } : commands,
    tools: { register: tools.register, guard: () => () => {}, include: () => () => {}, getAll: () => [] },
  };
  for (const [name, service] of Object.entries(stubs)) ctx.reflect.provide(name as never, service as never);
  await ctx.plugin(TypertRegistry);
  await ctx.plugin(TypertGatewayService);
  const bundle = await ctx.plugin(await import(pathToFileURL(entry).href), { dshHome });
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

describe('better-deepseek-harness Phase 3 bundle', () => {
  it('enables 21 modules, waits for workflow services and keeps lightweight questions independent', () =>
    withHost(async (ctx, home) => {
      const { bundle, call, control, sections, skills, commands, tools } = await startHost(ctx, home);
      const status = await control('status');
      expect(status.legacyConflicts).toEqual([]);
      expect(status.modules.filter((item) => item.status === 'active')).toHaveLength(21);
      expect(status.modules.filter((item) => item.status === 'planned')).toHaveLength(0);
      const fibers = [...ctx.registry.values()].flatMap((runtime) => [...runtime.fibers]);
      for (const { id, rpcNamespace } of ACTIVE_MODULES) {
        const fiber = fibers.find((item) => item.name === `bdsh:${id}`);
        if (id === 'workflow') {
          expect(fiber?.state).toBe(0);
          expect(ctx.get('dshWorkflow' as never)).toBeUndefined();
          expect(skills.entries.has('dynamic-workflows')).toBe(false);
          expect(commands.entries.has('workflow')).toBe(false);
          expect(await fs.readdir(home)).not.toContain('dsh-workflow');
          continue;
        }
        expect(fiber?.state, id).toBe(bundle.state);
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
      expect(await call('dshStyleMemory', 'settings')).toMatchObject({ enabled: true });
      expect(await call('dshModelHub', 'preferences')).toMatchObject({ preferredPort: 3497 });
      expect(await call('dshUsage', 'status')).toMatchObject({ totals: { total: { tokens: 0 } } });
      expect(await call('dshClean', 'snapshot')).toMatchObject({ categories: expect.any(Array) });
      expect(await call('dshSkillManager', 'listMarketRepositories')).toEqual([]);
      expect(await call('dshAgentMd', 'overview')).toMatchObject({ dshHome: home });

      expect(await call('bdshControl', 'autoUpdateStatus', { packageName: 'better-deepseek-harness' }))
        .toMatchObject({ packageName: 'better-deepseek-harness', enabled: true, defaultEnabled: true });
      expect(await call('bdshControl', 'setAutoUpdateEnabled', { packageName: 'better-deepseek-harness', enabled: false }))
        .toMatchObject({ packageName: 'better-deepseek-harness', enabled: false });
      expect(await call('bdshControl', 'setAutoUpdateEnabled', { packageName: 'better-deepseek-harness', enabled: true }))
        .toMatchObject({ packageName: 'better-deepseek-harness', enabled: true });

      const disabled = await control('toggleModule', { id: 'turn-rail', enabled: false });
      expect(disabled.modules.find((item) => item.id === 'turn-rail')?.status).toBe('disabled');
      expect(disabled.modules.find((item) => item.id === 'side-question')?.status).toBe('active');
      expect(sections.entries.has('dsh-side-question:context')).toBe(true);
      const restored = await control('resetDefaults');
      expect(restored.modules.filter((item) => item.status === 'active')).toHaveLength(21);
      expect(sections.entries.has('dsh-side-question:context')).toBe(true);
    }));

  it('loads workflow when its services arrive and releases its registrations on disable', () =>
    withHost(async (ctx, home) => {
      const { call, control, skills, commands, tools } = await startHost(ctx, home);
      const unregister = vi.fn();
      const services = {
        subagents: { registerProvider: () => unregister },
        sessionPersistence: {}, sessionQuery: {}, ptcRuntime: {}, sandboxPolicy: {}, sandbox: {},
        subprocess: {}, workingDirectory: {}, fs: {}, approval: {},
      };
      expect(ctx.get('dshWorkflow' as never)).toBeUndefined();
      for (const [name, service] of Object.entries(services)) ctx.reflect.provide(name as never, service as never);
      const [workflow] = [...ctx.registry.values()].find((runtime) => runtime.name === 'bdsh:workflow')!.fibers;
      await workflow.inertia;
      expect(ctx.get('dshWorkflow' as never)).toBeDefined();
      expect(await call('dshWorkflow', 'settings')).toMatchObject({ triggerMode: 'alwaysOn' });
      expect(skills.entries.get('dynamic-workflows')).toMatchObject({
        resourceBase: { path: path.resolve(dist, '../skills/dynamic-workflows') },
        content: expect.stringContaining('<!-- facade-dts:start -->'),
      });
      expect(commands.entries.get('workflow')?.handler).toBeTypeOf('function');
      expect(tools.entries.has('CreateWorkflow')).toBe(true);
      await fs.access(path.join(home, 'dsh-workflow/journal.sqlite'));

      const status = await control('toggleModule', { id: 'workflow', enabled: false });
      expect(status.modules.find((item) => item.id === 'workflow')?.status).toBe('disabled');
      expect(ctx.get('dshWorkflow' as never)).toBeUndefined();
      expect(skills.entries.has('dynamic-workflows')).toBe(false);
      expect(commands.entries.has('workflow')).toBe(false);
      expect(tools.entries.has('CreateWorkflow')).toBe(false);
      expect(unregister).toHaveBeenCalledTimes(1);
      expect(skills.entries.has('grill-me')).toBe(true);
    }), 15000);

  it('registers dshWorkflow against the real DSH 0.3 SubagentRuntime without UNSUPPORTED_CAPABILITY', () =>
    withHost(async (ctx, home) => {
      const { call, control } = await startHost(ctx, home);
      const services = {
        sessionPersistence: {}, sessionQuery: {}, ptcRuntime: {}, sandboxPolicy: {}, sandbox: {},
        subprocess: {}, workingDirectory: {}, fs: {}, approval: {},
        sessionProjections: { register: () => () => {} },
      };
      for (const [name, service] of Object.entries(services)) ctx.reflect.provide(name as never, service as never);
      await ctx.plugin(SubagentRuntime, { maxActiveSubagents: 8, maxDepth: 1 } as never);
      const [workflow] = [...ctx.registry.values()].find((runtime) => runtime.name === 'bdsh:workflow')!.fibers;
      await workflow.inertia;
      const status = await control('status');
      expect(status.modules.find((item) => item.id === 'workflow')).toMatchObject({ status: 'active' });
      expect(ctx.get('dshWorkflow' as never)).toBeDefined();
      expect(await call('dshWorkflow', 'settings')).toMatchObject({ triggerMode: 'alwaysOn' });
      const gateway = ctx.get('typertGateway') as unknown as { claimsEndpoint(endpoint: string): boolean };
      expect(gateway.claimsEndpoint('dshWorkflow/call')).toBe(true);
    }), 15000);

  it('isolates unavailable module chunks without blocking healthy siblings', async () => {
    const folder = await fs.mkdtemp(path.join(path.dirname(dist), '.tmp-host-'));
    try {
      const entry = path.join(folder, 'index.js');
      await fs.copyFile(hostFile, entry);
      await withHost(async (ctx, home) => {
        const { call, control } = await startHost(ctx, home, false, entry);
        const status = await control('status');
        for (const id of ['session-import', 'share']) {
          expect(status.modules.find((item) => item.id === id)).toMatchObject({ status: 'error' });
        }
        expect(await call('dshNotify', 'settings')).toMatchObject({ enabled: true });
      });
    } finally {
      await fs.rm(folder, { recursive: true, force: true });
    }
  });

  it('skips standalone plugins and isolates a failed command registration from sibling RPCs', () =>
    withHost(async (ctx, home) => {
      ctx.reflect.provide(
        'loader' as never,
        {
          entries: [
            { id: 'dsh-model-hub', options: { id: 'dsh-model-hub', name: 'dsh-model-hub' } },
            // Orphan patch override (no package name) must NOT be treated as a legacy conflict
            { id: 'dsh-workflow', options: { id: 'dsh-workflow' }, disabled: false },
          ],
        } as never,
      );
      await ctx.plugin({ name: 'dsh-notify', apply() {} });
      const { control, call } = await startHost(ctx, home, true);
      const status = await control('status');
      expect([...status.legacyConflicts].sort()).toEqual(['dsh-model-hub', 'dsh-notify']);
      expect(status.modules.filter((item) => item.status === 'conflict').map((item) => item.id))
        .toEqual(['model-hub', 'notify']);
      expect(status.modules.find((item) => item.id === 'workflow')?.status).toBe('active');
      expect(ctx.get('dshModelHub' as never)).toBeUndefined();
      expect(status.modules.find((item) => item.id === 'grill-me')).toMatchObject({
        status: 'error', message: 'command registration failed',
      });
      expect(await call('dshOutputStyle', 'settings')).toMatchObject({ style: 'default' });
      expect(await call('dshStyleMemory', 'settings')).toMatchObject({ enabled: true });
    }));

  it('mounts 21 subpath Cordis components in loader-managed mode and reacts to native disposal', () =>
    withHost(async (ctx, home) => {
      const loaderEntries = [
        // Mirrors cordis-plugin-include ensureInsertIds() for the id-less core bridge row
        { id: '9f8e7d6c', options: { id: '9f8e7d6c', name: 'better-deepseek-harness' } },
        ...ACTIVE_MODULES.map(({ id }) => ({
          id: `bdsh-${id}`,
          options: { id: `bdsh-${id}`, name: `better-deepseek-harness/${id}` },
        })),
      ];
      ctx.reflect.provide('loader' as never, { entries: () => loaderEntries } as never);
      const { control } = await startHost(ctx, home);

      // Before any subpath components are mounted, all modules wait as disabled in DSH Plugins
      const initial = await control('status');
      expect(initial.modules.every((item) => item.status === 'disabled')).toBe(true);

      // Mount all 20 built subpath component modules just like DSH Cordis Loader does
      const fibers = new Map<string, { dispose: () => unknown }>();
      for (const { id } of ACTIVE_MODULES) {
        const mod = await import(pathToFileURL(path.join(dist, 'host/modules', `${id}.js`)).href);
        const fiber = ctx.plugin(mod);
        fibers.set(id, fiber);
      }
      await new Promise((resolve) => setTimeout(resolve, 60));

      const afterAttach = await control('status');
      expect(afterAttach.modules.filter((item) => item.status === 'active').length).toBe(21);
      expect(ctx.get('dshWorkflow' as never)).toBeUndefined();

      // Disposing a native component in DSH Plugins disables it without affecting sibling modules
      await fibers.get('turn-rail')!.dispose();
      await new Promise((resolve) => setTimeout(resolve, 30));
      const afterDispose = await control('status');
      expect(afterDispose.modules.find((item) => item.id === 'turn-rail')?.status).toBe('disabled');
      expect(afterDispose.modules.find((item) => item.id === 'side-question')?.status).toBe('active');

      const turnRailMod = await import(pathToFileURL(path.join(dist, 'host/modules/turn-rail.js')).href);
      ctx.plugin(turnRailMod);
      await new Promise((resolve) => setTimeout(resolve, 30));
      const afterRestore = await control('status');
      expect(afterRestore.modules.find((item) => item.id === 'turn-rail')?.status).toBe('active');
      expect(afterRestore.modules.find((item) => item.id === 'side-question')?.status).toBe('active');
    }));

  it('registers only a lazy client factory, then mounts 19 modules in dependency order', async () => {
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
    const injectedSlots: string[] = [];
    const registeredSlots: Array<{ name: string; id?: string; key?: string }> = [];
    const mounted: string[] = [];
    const rootMounted: string[] = [];
    const rootCtx = {
      plugin: (plugin: { name: string }) => rootMounted.push(plugin.name),
    };
    const rootFiber: any = { ctx: rootCtx };
    rootFiber.parent = { fiber: rootFiber };
    const childFiber = { parent: { fiber: rootFiber } };
    client.apply({
      fiber: childFiber,
      locale: { register },
      slots: {
        inject: (name: string, fn: () => unknown) => {
          injectedSlots.push(name);
          return fn();
        },
        register: (meta: { name: string; id?: string; key?: string }) => {
          registeredSlots.push({
            name: meta.name,
            ...(meta.id === undefined ? {} : { id: meta.id }),
            ...(meta.key === undefined ? {} : { key: meta.key }),
          });
          return () => {};
        },
      },
      effect: (setup: () => unknown) => setup(),
      connection: { rpc: { call: async () => ({
        modules: ACTIVE_MODULES.map(({ id }) => ({ id, enabled: true, status: 'active' })),
      }) } },
      plugin: (plugin: { name: string }) => mounted.push(plugin.name),
    });
    await new Promise(setImmediate);
    expect(injectedSlots).toEqual(['shell.overlay']);
    expect(registeredSlots).toEqual([
      { name: 'shell.overlay', id: 'better-deepseek-harness-feedback' },
    ]);
    expect(injectedSlots).not.toContain('plugins.detail.section');
    expect(injectedSlots).not.toContain('settings.section');
    const [, dictionaries] = register.mock.calls[0];
    expect(Object.keys(dictionaries).sort()).toEqual(['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh']);
    expect(mounted).toEqual([]);
    expect(rootMounted).toHaveLength(19);
    expect(rootMounted).toContain('bdsh:workflow');
    expect(rootMounted).toEqual(ACTIVE_MODULES.filter(({ hasClient }) => hasClient).map(({ id }) => `bdsh:${id}`));
    expect(rootMounted).toContain('bdsh:side-question');
  });

  it('uses top-level id-target override for ui-settings-models and valid names on all inserted patch entries', async () => {
    const { parse } = await import('yaml');
    const patchPath = path.resolve(dist, '../cordis.patch.yml');
    const patch = parse(await fs.readFile(patchPath, 'utf8')) as Array<Record<string, unknown>>;
    expect(patch).toContainEqual({ id: 'ui-settings-models', disabled: true });
    const inserted = patch.flatMap((entry) =>
      Array.isArray(entry.insert) ? (entry.insert as Array<Record<string, unknown>>) : [],
    );
    expect(inserted.length).toBe(ACTIVE_MODULES.length + 1);
    for (const row of inserted) {
      expect(typeof row.name).toBe('string');
      expect((row.name as string).trim().length).toBeGreaterThan(0);
    }
    expect(inserted.some((row) => row.id === 'ui-settings-models')).toBe(false);
  });
});
