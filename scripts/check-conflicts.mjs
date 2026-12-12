import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_PATH = path.join(ROOT, 'packages', 'shared', 'src', 'catalog.ts');
const MODULES_DIR = path.join(ROOT, 'packages', 'modules');
const BUNDLE_PKG_PATH = path.join(ROOT, 'packages', 'bundle', 'package.json');
const BUNDLE_HOST_REGISTRY = path.join(ROOT, 'packages', 'bundle', 'src', 'host', 'registry.ts');

function fail(message) {
  console.error(`[check-conflicts] FAIL: ${message}`);
  process.exit(1);
}

const catalogText = await fs.readFile(CATALOG_PATH, 'utf8');
const idMatches = [...catalogText.matchAll(/\bid:\s*'([^']+)'/g)].map((m) => m[1]);
const legacyMatches = [...catalogText.matchAll(/\blegacyPackageName:\s*'([^']+)'/g)].map((m) => m[1]);
const rpcMatches = [...catalogText.matchAll(/\brpcNamespace:\s*'([^']+)'/g)].map((m) => m[1]);

function assertUnique(label, values) {
  const seen = new Set();
  for (const v of values) {
    if (seen.has(v)) fail(`Duplicate ${label}: ${v}`);
    seen.add(v);
  }
}

if (idMatches.length !== 21) {
  fail(`Expected 21 modules in catalog.ts, found ${idMatches.length}`);
}
assertUnique('module id', idMatches);
assertUnique('legacyPackageName', legacyMatches);
assertUnique('rpcNamespace', ['bdshControl', ...rpcMatches]);

// Ensure every cataloged module directory exists under packages/modules/<id>
for (const id of idMatches) {
  const dir = path.join(MODULES_DIR, id);
  try {
    const stat = await fs.stat(dir);
    if (!stat.isDirectory()) fail(`packages/modules/${id} is not a directory`);
  } catch {
    fail(`Missing module directory: packages/modules/${id}`);
  }
}

// Scan wired host modules for duplicate TypertRemoteService namespaces
const registryText = await fs.readFile(BUNDLE_HOST_REGISTRY, 'utf8');
const wiredIds = [...registryText.matchAll(/\bid:\s*'([^']+)'/g)].map((m) => m[1]);
const seenServices = new Map([['bdshControl', 'bundle']]);

async function collectFiles(dir) {
  const out = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'tests') continue;
      out.push(...(await collectFiles(full)));
    } else if (/\.(?:ts|tsx|js|mjs)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

for (const id of wiredIds) {
  const files = await collectFiles(path.join(MODULES_DIR, id));
  for (const file of files) {
    const text = await fs.readFile(file, 'utf8');
    for (const match of text.matchAll(/super\(\s*ctx\s*,\s*['"]([^'"]+)['"]\s*\)/g)) {
      const svc = match[1];
      if (seenServices.has(svc)) {
        fail(`Duplicate Typert/Cordis service "${svc}" in "${id}" and "${seenServices.get(svc)}"`);
      }
      seenServices.set(svc, id);
    }
  }
}

// Validate bundle package.json manifest
const bundlePkg = JSON.parse(await fs.readFile(BUNDLE_PKG_PATH, 'utf8'));
if (bundlePkg.name !== 'better-deepseek-harness') {
  fail(`Unexpected bundle package name: ${bundlePkg.name}`);
}
if (!bundlePkg.dsh?.bundle?.patch) fail('Bundle package.json missing dsh.bundle.patch');
if (bundlePkg.dsh?.client?.platform !== 'web') fail('Bundle package.json missing dsh.client.platform="web"');
if (!Array.isArray(bundlePkg.dsh?.client?.inject) || bundlePkg.dsh.client.inject.length === 0) {
  fail('Bundle package.json missing dsh.client.inject array');
}
if (bundlePkg.dsh.client.inject.includes('dsh-sidebar-chat')) {
  fail('Bundle dsh.client.inject must not list internal module dsh-sidebar-chat as an external dependency');
}

console.log(
  `[check-conflicts] PASS: ${idMatches.length} cataloged modules verified, ${wiredIds.length} wired host modules clean (${seenServices.size} distinct RPC services).`,
);
