import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateDiscoveryMetadata } from '../scripts/check-discovery-metadata.mjs';
import {
  listIndexedMarketplaceRepos,
  normalizeRepoSpec,
  submitToMarketplace,
} from '../scripts/notify-marketplace.mjs';
import {
  buildAwesomeDshPluginYaml,
  insertIntoBeancookieReadme,
  insertIntoKejixiaoliangCategory,
  insertIntoXslineReadme,
  inspectTokenAuth,
  resolveCategoryMapping,
  updateBruc3vanShowcase,
  upsertKejixiaoliangDescriptionsEn,
} from '../scripts/promote-channels.mjs';
import { buildIconCardSvg, readPngDimensions } from '../scripts/render-storefront-assets.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

describe('storefront & discovery metadata', () => {
  it('validates repository discovery metadata and PNG dimensions', () => {
    const res = validateDiscoveryMetadata(ROOT);
    expect(res.ok).toBe(true);
    expect(res.errors).toEqual([]);
    const iconDims = readPngDimensions(path.join(ROOT, 'assets', 'icon-180.png'));
    expect(iconDims).toEqual({ width: 180, height: 180 });
  });

  it('builds a 180x180 card SVG wrapper from bundle icon.svg', () => {
    const iconRaw = fs.readFileSync(path.join(ROOT, 'packages', 'bundle', 'icon.svg'), 'utf8');
    const cardSvg = buildIconCardSvg(iconRaw, 180);
    expect(cardSvg).toContain('viewBox="0 0 180 180"');
    expect(cardSvg).toContain('transform="scale(5)"');
    expect(cardSvg).toContain('bdsh_e_pill');
  });

  it('flags missing keywords in a synthetic repo root', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bdsh-disc-'));
    try {
      fs.mkdirSync(path.join(tmp, 'packages', 'bundle'), { recursive: true });
      fs.writeFileSync(
        path.join(tmp, 'packages', 'bundle', 'package.json'),
        JSON.stringify({ name: 'test', version: '0.1.0', description: 'short', keywords: [] }),
      );
      const res = validateDiscoveryMetadata(tmp);
      expect(res.ok).toBe(false);
      expect(res.errors.some((e: string) => e.includes('dsh-plugin'))).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('dshmarketplace.dev helper', () => {
  it('normalizes short names, owner/repo, and full GitHub URLs', () => {
    expect(normalizeRepoSpec('dsh-demo')).toEqual({
      owner: 'DDNdles',
      repo: 'dsh-demo',
      fullName: 'DDNdles/dsh-demo',
      url: 'https://github.com/DDNdles/dsh-demo',
    });
    expect(normalizeRepoSpec('https://github.com/DDNdles/Better-DeepSeek-Harness.git')).toEqual({
      owner: 'DDNdles',
      repo: 'Better-DeepSeek-Harness',
      fullName: 'DDNdles/Better-DeepSeek-Harness',
      url: 'https://github.com/DDNdles/Better-DeepSeek-Harness',
    });
  });

  it('parses indexed repos and detects HTTP 400 rate limits gracefully', async () => {
    const mockListFetch = async () =>
      new Response(
        JSON.stringify({ total: 1, results: [{ fullName: 'DDNdles/dsh-workflow' }] }),
        { status: 200 },
      );
    const listRes = await listIndexedMarketplaceRepos('DDNdles', { fetchImpl: mockListFetch as typeof fetch });
    expect(listRes.indexed.has('ddndles/dsh-workflow')).toBe(true);

    const mockRateLimitFetch = async (_url: unknown, init?: RequestInit) => {
      const parsed = JSON.parse(String(init?.body || '{}'));
      expect(parsed.action).toBe('submit');
      expect(parsed.url).toBe('https://github.com/DDNdles/dsh-demo');
      return new Response(
        JSON.stringify({ error: 'GitHub is rate-limiting this check. Try again in a few minutes.' }),
        { status: 400 },
      );
    };
    const subRes = await submitToMarketplace('dsh-demo', { fetchImpl: mockRateLimitFetch as typeof fetch });
    expect(subRes.ok).toBe(false);
    expect(subRes.rateLimited).toBe(true);

    const mockTimeoutFetch = async () => {
      const err = new Error('The operation was aborted due to timeout');
      err.name = 'TimeoutError';
      throw err;
    };
    const toRes = await submitToMarketplace('dsh-demo', { fetchImpl: mockTimeoutFetch as typeof fetch, timeoutMs: 500 });
    expect(toRes.ok).toBe(false);
    expect(toRes.timedOut).toBe(true);
    expect(toRes.message).toContain('timeout');
  });

  it('verifies CHANNEL_PR_TOKEN user identity and public_repo scope header', async () => {
    const mockUserFetch = async () =>
      new Response(JSON.stringify({ login: 'DDNdles' }), {
        status: 200,
        headers: { 'x-oauth-scopes': 'public_repo' },
      });
    const okAuth = await inspectTokenAuth('ghp_test', { fetchImpl: mockUserFetch as typeof fetch });
    expect(okAuth.valid).toBe(true);
    expect(okAuth.login).toBe('DDNdles');
    expect(okAuth.canCrossRepoPr).toBe(true);

    const mockNoScopeFetch = async () =>
      new Response(JSON.stringify({ login: 'DDNdles' }), {
        status: 200,
        headers: { 'x-oauth-scopes': 'read:user' },
      });
    const badScope = await inspectTokenAuth('ghp_test', { fetchImpl: mockNoScopeFetch as typeof fetch });
    expect(badScope.valid).toBe(true);
    expect(badScope.canCrossRepoPr).toBe(false);
  });
});

describe('channel promotion formatters', () => {
  it('builds valid awesome-dsh-plugin YAML with optional icon', () => {
    const mapping = resolveCategoryMapping('workflow');
    expect(mapping.awesomeCat).toBe('workflow');
    const yml = buildAwesomeDshPluginYaml({
      owner: 'DDNdles',
      repo: 'dsh-demo',
      category: mapping.awesomeCat,
      en: 'Demo plugin: fast & reliable.',
      zh: '演示插件：快速稳定。',
      iconUrl: 'https://raw.githubusercontent.com/DDNdles/dsh-demo/main/assets/icon-180.png',
    });
    expect(yml).toContain('url: https://github.com/DDNdles/dsh-demo');
    expect(yml).toContain('icon: https://raw.githubusercontent.com/DDNdles/dsh-demo/main/assets/icon-180.png');
    expect(yml).toContain("  en: 'Demo plugin: fast & reliable.'");
  });

  it('enforces 30-entry FIFO and dedup on bruc3van SHOWCASE.md', () => {
    const zhLines = Array.from({ length: 30 }, (_, i) => `- **[p${i}](https://github.com/u/p${i})**（[@u](https://github.com/u) · 2026-01-01）— 说明 ${i}`);
    const enLines = Array.from({ length: 30 }, (_, i) => `- **[p${i}](https://github.com/u/p${i})** ([@u](https://github.com/u) · 2026-01-01) — Desc ${i}`);
    const md = `## 📣 作者自荐\n\n${zhLines.join('\n')}\n\n## 📣 Author showcase\n\n${enLines.join('\n')}\n`;

    const res = updateBruc3vanShowcase(
      md,
      { owner: 'DDNdles', repo: 'dsh-new', zh: '新插件', en: 'New plugin' },
      '2026-12-21',
    );
    expect(res.changed).toBe(true);
    expect(res.droppedZh).toContain('p0');
    expect(res.content).not.toContain('https://github.com/u/p0)');
    expect(res.content).toContain('- **[dsh-new](https://github.com/DDNdles/dsh-new)**（[@DDNdles](https://github.com/DDNdles) · 2026-12-21）— 新插件');
    expect(res.content).toContain('- **[dsh-new](https://github.com/DDNdles/dsh-new)** ([@DDNdles](https://github.com/DDNdles) · 2026-12-21) — New plugin');

    const second = updateBruc3vanShowcase(
      res.content,
      { owner: 'DDNdles', repo: 'dsh-new', zh: '新插件', en: 'New plugin' },
      '2026-12-21',
    );
    expect(second.changed).toBe(false);
  });

  it('inserts into 0xsline, beancookie (alphabetical), and kejixiaoliang (before nav + preserving JSON indent)', () => {
    const xs = '## Tools & Utilities\n\n- [foo](https://github.com/a/foo) - Foo\n\n## Related\n';
    const xsNext = insertIntoXslineReadme(
      xs,
      '## Tools & Utilities',
      { owner: 'DDNdles', repo: 'dsh-demo', en: 'Demo tool', zh: '演示工具' },
      'en',
    );
    expect(xsNext.changed).toBe(true);
    expect(xsNext.content).toContain('- [dsh-demo](https://github.com/DDNdles/dsh-demo) - Demo tool');

    const bc = '### Tools & Capabilities\n\n- [alpha/a](https://github.com/alpha/a) - A\n- [zeta/z](https://github.com/zeta/z) - Z\n';
    const bcNext = insertIntoBeancookieReadme(
      bc,
      '### Tools & Capabilities',
      { owner: 'DDNdles', repo: 'dsh-demo', en: 'Demo tool', zh: '演示工具' },
      'en',
    );
    expect(bcNext.changed).toBe(true);
    const lines = bcNext.content.split('\n').filter((l: string) => l.startsWith('- ['));
    expect(lines.map((l: string) => l.match(/\[([^\]]+)\]/)?.[1])).toEqual([
      'alpha/a',
      'DDNdles/dsh-demo',
      'zeta/z',
    ]);

    const keji = '# Tools\n\n- [a](https://github.com/x/a) — A\n\n<!-- nav:start -->\n---\n<!-- nav:end -->\n';
    const kejiNext = insertIntoKejixiaoliangCategory(keji, {
      owner: 'DDNdles',
      repo: 'dsh-demo',
      zh: '演示工具',
      npm: '@ddnoodles/dsh-demo',
    });
    expect(kejiNext.changed).toBe(true);
    expect(kejiNext.content.indexOf('dsh-demo')).toBeLessThan(kejiNext.content.indexOf('<!-- nav:start -->'));
    expect(kejiNext.content).toContain('`dsh plugin add @ddnoodles/dsh-demo`');

    const rawJson = '{\n "a/b": "Old"\n}\n';
    const nextJson = upsertKejixiaoliangDescriptionsEn(rawJson, 'DDNdles/dsh-demo', 'Demo tool');
    expect(nextJson.changed).toBe(true);
    expect(nextJson.content).toContain('\n "DDNdles/dsh-demo": "Demo tool"\n');
  });
});
