import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { MODULE_CATALOG } from '../packages/shared/src/catalog.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE_DIR = path.join(ROOT, 'packages', 'bundle');
const PACK_DEST = path.join(ROOT, '.tmp-install', 'pack');

fs.rmSync(PACK_DEST, { recursive: true, force: true });
fs.mkdirSync(PACK_DEST, { recursive: true });

const output = execFileSync(
  'pnpm',
  ['pack', '--pack-destination', PACK_DEST],
  {
    cwd: BUNDLE_DIR,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'pipe'],
  },
).trim();

const tgzPath = output.split(/\r?\n/).find((line) => line.trim().endsWith('.tgz'))?.trim();
if (!tgzPath || !fs.existsSync(tgzPath)) {
  throw new Error(`Expected packed tarball not found. Output:\n${output}`);
}

const packed = JSON.parse(execFileSync('tar', ['-xOzf', tgzPath, 'package/package.json'], { encoding: 'utf8' }));
const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
if (packed.name !== 'better-deepseek-harness' || packed.version !== version ||
    path.basename(tgzPath) !== `${packed.name}-${version}.tgz`) {
  throw new Error(`Unexpected bundle name or version: ${tgzPath}`);
}
if (Object.keys(packed.dependencies ?? {}).length) {
  throw new Error('Packed bundle must have zero runtime dependencies');
}

const listing = execFileSync('tar', ['-tzf', tgzPath], {
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'pipe'],
})
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter(Boolean);

const requiredFiles = [
  'package/package.json',
  'package/cordis.patch.yml',
  'package/icon.svg',
  'package/dist/host/index.js',
  'package/dist/host/workflow.js',
  'package/dist/host/session-import.js',
  'package/dist/host/share.js',
  'package/dist/host/skills/grill-me/SKILL.md',
  ...['SKILL.md', 'examples.md', 'patterns.md'].map((file) => `package/skills/dynamic-workflows/${file}`),
  ...MODULE_CATALOG.flatMap(({ id }) => [
    `package/dist/host/modules/${id}.js`,
    `package/dist/meta/${id}/icon.svg`,
    `package/dist/meta/${id}/locale/en.json`,
    `package/dist/meta/${id}/locale/zh.json`,
  ]),
  'package/dist/client.js',
  ...['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh'].map((locale) => `package/locale/${locale}.json`),
  'package/docs/DETAIL.md',
  'package/docs/DETAIL.zh.md',
  'package/docs/preview.svg',
  'package/docs/preview.zh.svg',
  'package/README.md',
  'package/LICENSE',
];

for (const req of requiredFiles) {
  if (!listing.includes(req)) {
    throw new Error(`Packed tarball missing required file: ${req}`);
  }
}

const forbidden = listing.filter((entry) => entry.endsWith('.map'));
if (forbidden.length > 0) {
  throw new Error(`Packed tarball must not contain sourcemaps: ${forbidden.join(', ')}`);
}

const sizeKb = (fs.statSync(tgzPath).size / 1024).toFixed(1);
console.log(`[pack] PASS: ${path.basename(tgzPath)} (${sizeKb} KiB, ${listing.length} files) -> ${tgzPath}`);
