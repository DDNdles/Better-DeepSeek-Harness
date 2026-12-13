import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { MODULE_CATALOG } from '@bdsh/shared';

const ROOT = path.resolve(import.meta.dirname, '..');

describe('upstream-modules.json & release helpers', () => {
  it('stays in exact 1:1 sync with MODULE_CATALOG', () => {
    const manifestPath = path.join(ROOT, 'upstream-modules.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
      owner: string;
      modules: Array<{
        id: string;
        repo: string;
        branch: string;
        prefix: string;
        commit: string;
      }>;
    };

    expect(manifest.owner).toBe('DDNdles');
    expect(manifest.modules.map((item) => item.id)).toEqual(
      MODULE_CATALOG.map((item) => item.id),
    );

    for (const descriptor of MODULE_CATALOG) {
      const entry = manifest.modules.find((item) => item.id === descriptor.id);
      expect(entry).toBeDefined();
      expect(entry!.repo).toBe(`DDNdles/${descriptor.legacyPackageName}`);
      expect(entry!.branch).toBe('main');
      expect(entry!.prefix).toBe(`packages/modules/${descriptor.id}`);
      expect(entry!.commit).toMatch(/^[0-9a-f]{40}$/i);
      expect(fs.existsSync(path.join(ROOT, entry!.prefix))).toBe(true);
    }
  });

  it('computes patch/minor/major bumps cleanly in dry-run mode', () => {
    const rootPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as {
      version: string;
    };
    const [base, candidate] = rootPkg.version.split('-rc.');
    const [major, minor, patch] = base.split('.').map(Number);

    const runDryBump = (target: string) =>
      JSON.parse(
        execFileSync(
          process.execPath,
          [path.join(ROOT, 'scripts', 'bump-version.mjs'), target, '--dry-run', '--json'],
          { cwd: ROOT, encoding: 'utf8' },
        ),
      ) as { oldVersion: string; newVersion: string; dryRun: boolean; changedFiles: string[] };

    const patchRes = runDryBump('patch');
    expect(patchRes.oldVersion).toBe(rootPkg.version);
    expect(patchRes.newVersion).toBe(candidate ? `${base}-rc.${Number(candidate) + 1}` : `${major}.${minor}.${patch + 1}`);
    expect(runDryBump(base).newVersion).toBe(base);
    expect(patchRes.dryRun).toBe(true);
    expect(patchRes.changedFiles).toContain('package.json');
    expect(patchRes.changedFiles).toContain('packages/bundle/package.json');
    expect(patchRes.changedFiles).toContain('README.md');
    expect(patchRes.changedFiles).toContain('packages/bundle/README.md');
    for (const locale of ['en', 'ja', 'de', 'es', 'fr', 'pt', 'ru']) {
      expect(patchRes.changedFiles).toContain(`.github/i18n/README.${locale}.md`);
    }
    for (const hero of ['hero.svg', 'hero-dark.svg', 'hero-en.svg', 'hero-en-dark.svg']) {
      expect(patchRes.changedFiles).toContain(`.github/assets/${hero}`);
    }
    expect(patchRes.changedFiles).toContain('docs/preview.zh.svg');
    expect(patchRes.changedFiles).toContain('docs/preview.svg');

    expect(runDryBump('minor').newVersion).toBe(`${major}.${minor + 1}.0`);
    expect(runDryBump('major').newVersion).toBe(`${major + 1}.0.0`);
    expect(runDryBump('1.2.3').newVersion).toBe('1.2.3');
  });

  it('documents npm installation across all 8 localized READMEs', () => {
    const readmePaths = [
      path.join(ROOT, 'README.md'),
      ...['en', 'ja', 'de', 'es', 'fr', 'pt', 'ru'].map((loc) =>
        path.join(ROOT, '.github', 'i18n', `README.${loc}.md`),
      ),
    ];
    for (const mdPath of readmePaths) {
      const content = fs.readFileSync(mdPath, 'utf8');
      expect(content).toContain('dsh plugin --profile web add better-deepseek-harness');
      expect(content).toContain('dsh plugin --profile desktop add better-deepseek-harness');
      expect(content).toContain('DDNdles/Better-DeepSeek-Harness#dist');
    }
  });
});
