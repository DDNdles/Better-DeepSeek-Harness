import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE_DIR = path.join(ROOT, 'packages', 'bundle');
const PACK_DEST = path.join(ROOT, '.tmp-install', 'pack');

// Sync root README and LICENSE into packages/bundle before packing
fs.copyFileSync(path.join(ROOT, 'README.md'), path.join(BUNDLE_DIR, 'README.md'));
fs.copyFileSync(path.join(ROOT, 'LICENSE'), path.join(BUNDLE_DIR, 'LICENSE'));

fs.rmSync(PACK_DEST, { recursive: true, force: true });
fs.mkdirSync(PACK_DEST, { recursive: true });

// Temporarily strip workspace-only dependency from packed manifest via pnpm pack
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
  'package/dist/client.js',
  'package/locale/en.json',
  'package/locale/zh.json',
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
