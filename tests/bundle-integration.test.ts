import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { Context } from '@deepseek-ai/cordis';
import { TypertRegistry } from '@deepseek-ai/dsh-typert-registry';
import { TypertGatewayService } from '@deepseek-ai/dsh-api-gateway';
import type { Principal } from '@deepseek-ai/dsh-typert-protocol';
import { BundleControlService } from '../packages/bundle/src/host/control-service.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const HOST_DIST = path.join(ROOT, 'packages', 'bundle', 'dist', 'host', 'index.js');
const CLIENT_DIST = path.join(ROOT, 'packages', 'bundle', 'dist', 'client.js');

const OWNER_PEER = {
  id: 'test-owner',
  principal: { kind: 'owner' } as Principal,
  interactions: 'full' as const,
  signal: new AbortController().signal,
};

function createTestHostContext() {
  const ctx = new Context();
  const sections: Array<{ name: string; text: (c: { agent?: { session?: { id?: string } } }) => string }> = [];
  ctx.reflect.provide('remoteAccess' as never, { decide: () => ({ kind: 'allow' }) } as never);
  ctx.reflect.provide('systemPrompt' as never, {
    section(sec: { name: string; text: (c: { agent?: { session?: { id?: string } } }) => string }) {
      sections.push(sec);
      return () => {
        const idx = sections.indexOf(sec);
        if (idx >= 0) sections.splice(idx, 1);
      };
    },
  } as never);
  ctx.plugin(TypertRegistry);
  ctx.plugin(TypertGatewayService);
  return { ctx, sections };
}

describe('better-deepseek-harness Phase 1 bundle integration', () => {
  it('activates all 3 pilot modules, routes RPCs, and cascades hot toggles', async () => {
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), 'bdsh-int-'));
    const { ctx, sections } = createTestHostContext();
    try {
      const hostMod = await import(pathToFileURL(HOST_DIST).href);
      ctx.plugin(hostMod, { dshHome: tempHome });
      await new Promise((r) => setTimeout(r, 60));

      const gateway = ctx.get('typertGateway') as TypertGatewayService;

      // 1. Control status shows 21 total modules, 3 active pilots, 18 planned
      const status = (await gateway.invoke({
        namespace: 'bdshControl',
        method: 'call',
        args: { endpoint: 'status', payload: {} },
        peer: OWNER_PEER as never,
      })) as {
        modules: Array<{ id: string; status: string; enabled: boolean }>;
        legacyConflicts: string[];
      };

      expect(status.modules).toHaveLength(21);
      expect(status.legacyConflicts).toHaveLength(0);
      expect(status.modules.find((m) => m.id === 'notify')?.status).toBe('active');
      expect(status.modules.find((m) => m.id === 'sidebar-chat')?.status).toBe('active');
      expect(status.modules.find((m) => m.id === 'side-question')?.status).toBe('active');
      expect(status.modules.filter((m) => m.status === 'planned')).toHaveLength(18);

      // 2. dsh-side-question automatically received dshSidebarChatHost from sidebar-chat
      expect(sections.some((s) => s.name === 'dsh-side-question:context')).toBe(true);
      const attachResult = (await gateway.invoke({
        namespace: 'dshSideQuestion',
        method: 'call',
        args: {
          endpoint: 'attachContext',
          payload: {
            sideSessionId: 'side-1',
            parentSessionId: 'parent-1',
            quote: 'hello world',
            sourceExcerpt: 'Excerpt from parent conversation.',
          },
        },
        peer: OWNER_PEER as never,
      })) as { ok?: boolean };
      expect(attachResult).toBeTruthy();

      // 3. dsh-notify RPC responds cleanly
      const notifySettings = await gateway.invoke({
        namespace: 'dshNotify',
        method: 'call',
        args: { endpoint: 'settings', payload: {} },
        peer: OWNER_PEER as never,
      });
      expect(notifySettings).toBeTruthy();

      // 4. Toggling sidebar-chat OFF cascades dependency-disabled onto side-question and removes its section
      const afterDisable = (await gateway.invoke({
        namespace: 'bdshControl',
        method: 'call',
        args: { endpoint: 'toggleModule', payload: { id: 'sidebar-chat', enabled: false } },
        peer: OWNER_PEER as never,
      })) as { modules: Array<{ id: string; status: string }> };

      expect(afterDisable.modules.find((m) => m.id === 'sidebar-chat')?.status).toBe('disabled');
      expect(afterDisable.modules.find((m) => m.id === 'side-question')?.status).toBe('dependency-disabled');
      expect(sections.some((s) => s.name === 'dsh-side-question:context')).toBe(false);

      // 5. Resetting defaults restores both sidebar-chat and side-question
      const afterReset = (await gateway.invoke({
        namespace: 'bdshControl',
        method: 'call',
        args: { endpoint: 'resetDefaults', payload: {} },
        peer: OWNER_PEER as never,
      })) as { modules: Array<{ id: string; status: string }> };
      await new Promise((r) => setTimeout(r, 40));

      expect(afterReset.modules.find((m) => m.id === 'sidebar-chat')?.status).toBe('active');
      expect(afterReset.modules.find((m) => m.id === 'side-question')?.status).toBe('active');
      expect(sections.some((s) => s.name === 'dsh-side-question:context')).toBe(true);
    } finally {
      await ctx.fiber.dispose();
      await fs.rm(tempHome, { recursive: true, force: true });
    }
  });

  it('isolates faults when a sub-module throws without breaking siblings', async () => {
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), 'bdsh-fault-'));
    const { ctx } = createTestHostContext();
    try {
      const control = new BundleControlService(ctx, {
        dshHome: tempHome,
        dataDir: path.join(tempHome, 'better-deepseek-harness'),
        extraHostModules: [
          {
            id: 'notify',
            plugin: {
              name: 'broken-notify',
              apply() {
                throw new Error('simulated module crash');
              },
            },
          },
          {
            id: 'sidebar-chat',
            plugin: {
              name: 'healthy-sidebar-chat',
              apply() {
                // healthy
              },
            },
          },
        ],
      });
      await control.reconcile();
      const status = control.getStatus();
      expect(status.modules.find((m) => m.id === 'notify')?.status).toBe('error');
      expect(status.modules.find((m) => m.id === 'notify')?.message).toContain('simulated module crash');
      expect(status.modules.find((m) => m.id === 'sidebar-chat')?.status).toBe('active');
      await control.dispose();
    } finally {
      await ctx.fiber.dispose();
      await fs.rm(tempHome, { recursive: true, force: true });
    }
  });

  it('skips a module cleanly when a standalone legacy dsh-* plugin is already active', async () => {
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), 'bdsh-conflict-'));
    const { ctx } = createTestHostContext();
    try {
      ctx.reflect.provide('loader' as never, {
        entries: [{ id: 'dsh-notify', name: 'dsh-notify', disabled: false }],
      } as never);
      const control = new BundleControlService(ctx, {
        dshHome: tempHome,
        dataDir: path.join(tempHome, 'better-deepseek-harness'),
      });
      await control.reconcile();
      const status = control.getStatus();
      expect(status.legacyConflicts).toContain('dsh-notify');
      expect(status.modules.find((m) => m.id === 'notify')?.status).toBe('conflict');
      expect(status.modules.find((m) => m.id === 'sidebar-chat')?.status).toBe('active');
      await control.dispose();
    } finally {
      await ctx.fiber.dispose();
      await fs.rm(tempHome, { recursive: true, force: true });
    }
  });

  it('registers client bundle cleanly via window.__ModuleLoader__.load with lazy factory', async () => {
    const code = await fs.readFile(CLIENT_DIST, 'utf8');
    let registered: { id: string; factory: (req: (id: string) => unknown) => Record<string, unknown> } | null = null;
    const sandbox: Record<string, unknown> = {
      console,
      window: {
        __ModuleLoader__: {
          load(reg: typeof registered) {
            registered = reg;
          },
        },
      },
    };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(code, sandbox);

    expect(registered).not.toBeNull();
    expect(registered!.id).toBe('better-deepseek-harness');
    const exports = registered!.factory((spec) => {
      if (spec === 'react') return { createElement: () => null, Fragment: Symbol('Fragment'), Component: class {} };
      if (spec === 'react/jsx-runtime') return { jsx: () => null, jsxs: () => null, Fragment: Symbol('Fragment') };
      if (spec === 'react-dom') return {};
      if (spec === '@deepseek-ai/dsh-client-ui-primitives') return {};
      throw new Error(`Unexpected external require: ${spec}`);
    });
    expect(Array.isArray(exports.inject)).toBe(true);
    expect(typeof exports.apply).toBe('function');
  });
});
