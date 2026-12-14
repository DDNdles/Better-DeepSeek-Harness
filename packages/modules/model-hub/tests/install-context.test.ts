import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Context } from '@deepseek-ai/cordis';
import { describe, expect, it } from 'vitest';

const repoRoot = process.env.DSH_MODEL_HUB_REPO_ROOT ?? path.resolve(import.meta.dirname, '..');
const tarball = process.env.DSH_MODEL_HUB_TARBALL;

describe('dsh-model-hub install-context verification', () => {
  it('keeps the dedicated Models page, adds the plugin, and activates cleanly', async () => {
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dmh-pack-'));
    let packageRoot = repoRoot;
    if (tarball) {
      const extractRoot = path.join(tempRoot, 'extract');
      fs.mkdirSync(extractRoot, { recursive: true });
      const extracted = spawnSync('tar', ['-xzf', tarball, '-C', extractRoot], {
        encoding: 'utf8',
      });
      expect(extracted.status, extracted.stderr || extracted.stdout).toBe(0);
      packageRoot = path.join(extractRoot, 'package');
      fs.symlinkSync(path.join(repoRoot, 'node_modules'), path.join(packageRoot, 'node_modules'), 'junction');
    }

    const patchText = fs.readFileSync(path.join(packageRoot, 'cordis.patch.yml'), 'utf8').replaceAll('\r\n', '\n');
    expect(patchText).toContain('- id: ui-settings-models\n  disabled: true');
    expect(patchText).not.toContain('- insert:\n    - id: ui-settings-models');
    expect(patchText).toContain("name: '@ddnoodles/dsh-model-hub'");

    for (const relative of ['package.json', 'locale/en.json', 'locale/zh.json', 'docs/DETAIL.zh.md']) {
      expect(fs.existsSync(path.join(packageRoot, relative)), relative).toBe(true);
    }
    const manifest = JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));
    expect(manifest.version).toMatch(/^\d+\.\d+\.\d+/);
    expect(manifest.engines.dsh).toBe('>=0.3.0-rc.1 <0.4.0');
    expect(manifest.dsh.client.inject).toContain('@deepseek-ai/dsh-client-ui-settings');

    const clientBundle = fs.readFileSync(path.join(packageRoot, 'dist', 'client.js'), 'utf8');
    expect(clientBundle).toContain('window.__ModuleLoader__.load({id:"@ddnoodles/dsh-model-hub"');
    expect(clientBundle).not.toContain('sourceMappingURL');
    expect(clientBundle).toContain('settings.section');
    expect(clientBundle).toContain('settings.models.footer');

    const hostEntry = path.join(packageRoot, 'dist', 'host', 'index.js');
    expect(fs.existsSync(hostEntry)).toBe(true);
    const mod = await import(pathToFileURL(hostEntry).href);
    expect(mod.name).toBe('dsh-model-hub');
    expect(typeof mod.apply).toBe('function');

    const tmpData = fs.mkdtempSync(path.join(os.tmpdir(), 'dmh-ctx-'));
    const root = new Context() as any;
    const registered: string[] = [];
    root.provide('typertGateway', {
      register(serviceName: string) {
        registered.push(serviceName);
      },
    });

    let result: any;
    try {
      result = mod.apply(root, { dataDir: tmpData, preferredPort: 0 });
      expect(result.service).toBeDefined();
      const listed = await result.service.listProxies();
      expect(listed.proxies).toHaveLength(11);
      expect(listed.proxies.map((p: any) => p.meta.id)).toEqual([
        'codex',
        'zcode',
        'qoder',
        'qodercn',
        'workbuddy',
        'workbuddy-intl',
        'claude-code',
        'cursor',
        'opencode',
        'kiro',
        'kimi-code',
      ]);
    } finally {
      await result?.service?.dispose?.();
      await root.fiber?.dispose?.();
      fs.rmSync(tmpData, { recursive: true, force: true });
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
  });
});
