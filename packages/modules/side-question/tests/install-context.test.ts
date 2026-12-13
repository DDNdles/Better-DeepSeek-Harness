import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { Context } from '@deepseek-ai/cordis';
import { TypertRegistry } from '@deepseek-ai/dsh-typert-registry';
import { TypertGatewayService } from '@deepseek-ai/dsh-api-gateway';
import type { Principal } from '@deepseek-ai/dsh-typert-protocol';

const ROOT = path.resolve(import.meta.dirname, '..');

function runCommand(cmd: string, args: string[], cwd: string): string {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

describe('tarball install & independent right-sidebar activation', () => {
  it('activates without dshSidebarChatHost and provides its own bounded-context RPC', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-side-question-pack-'));
    try {
      const packOutput = runCommand('npm', ['pack', '--pack-destination', tempDir], ROOT).trim();
      const tarballName = packOutput.split(/\r?\n/).at(-1)!.trim();
      const tarballPath = path.join(tempDir, tarballName);
      const extractDir = path.join(tempDir, 'unpacked');
      await fs.mkdir(extractDir, { recursive: true });
      runCommand('tar', ['-xzf', tarballPath, '-C', extractDir], ROOT);

      const pkgDir = path.join(extractDir, 'package');
      const manifest = JSON.parse(await fs.readFile(path.join(pkgDir, 'package.json'), 'utf8'));
      expect(manifest.peerDependencies['dsh-sidebar-chat']).toBeUndefined();
      expect(manifest.dsh.client.inject).not.toContain('@deepseek-ai/dsh-client-ui-sidechat');
      expect(manifest.dsh.client.inject).toContain('@deepseek-ai/dsh-client-ui-sidebar-right');

      const hostMod = await import(pathToFileURL(path.join(pkgDir, 'dist/host/index.js')).href);
      expect(hostMod.inject).not.toContain('dshSidebarChatHost');

      const ctx = new Context();
      const sections: Array<{ name: string; text: (context: { session?: { id?: string } }) => string }> = [];
      ctx.reflect.provide('remoteAccess' as never, { decide: () => ({ kind: 'allow' }) } as never);
      ctx.reflect.provide('systemPrompt' as never, {
        section(sec: { name: string; text: (context: { session?: { id?: string } }) => string }) {
          sections.push(sec);
          return () => {};
        },
      } as never);
      await ctx.plugin(TypertRegistry);
      await ctx.plugin(TypertGatewayService);
      await ctx.plugin(hostMod);

      expect(sections).toHaveLength(1);
      expect(sections[0].name).toBe('dsh-side-question:context');

      const gateway = ctx.get('typertGateway') as TypertGatewayService;
      const peer = {
        id: 'test-peer',
        principal: { kind: 'owner' } as Principal,
        interactions: 'full' as const,
        signal: new AbortController().signal,
      };
      const result = await gateway.invoke({
        namespace: 'dshSideQuestion',
        method: 'call',
        args: {
          endpoint: 'attachContext',
          payload: {
            sideSessionId: 'side-live-1',
            parentSessionId: 'parent-live-1',
            quote: 'native sidebar',
            sourceExcerpt: 'Opening a native sidebar session with bounded context.',
          },
        },
        peer: peer as never,
      });

      expect(result).toEqual({ attached: true, inheritedModel: false });
      expect(sections[0].text({ session: { id: 'side-live-1' } })).toContain('native sidebar');
      expect(sections[0].text({ session: { id: 'parent-live-1' } })).toBe('');
      expect(sections[0].text({})).toBe('');

      await ctx.fiber.dispose();
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
