import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { ACTIVE_MODULES, MODULE_CATALOG } from '../packages/shared/src/catalog.ts';

const root = path.resolve(import.meta.dirname, '..');
const bundle = path.join(root, 'packages/bundle');
const modules = path.join(root, 'packages/modules');
const read = (file) => fs.readFileSync(file, 'utf8');
const manifest = (dir) => JSON.parse(read(path.join(dir, 'package.json')));
const pkg = manifest(bundle);

function assertUnique(label, values) {
  const seen = new Set();
  for (const value of values) {
    assert(!seen.has(value), `Duplicate ${label}: ${value}`);
    seen.add(value);
  }
}

function checkRegistry(side, descriptors) {
  const source = read(path.join(bundle, 'src', side, 'registry.ts'));
  const imports = new Map(
    [...source.matchAll(/import (?:\* as )?(\w+) from ['"]([^'"]+)['"]/g)]
      .map(([, binding, specifier]) => [binding, specifier]),
  );
  const rows = [...source.matchAll(/\bid:\s*['"]([^'"]+)['"],\s*plugin:\s*(\w+)/g)];
  const lazyRows = [...source.matchAll(
    /\bid:\s*['"]([^'"]+)['"],\s*load:\s*\(\)\s*=>\s*import\(['"]([^'"]+)['"]\)/g,
  )];
  const ids = [...rows.map(([, id]) => id), ...lazyRows.map(([, id]) => id)];
  assert.deepEqual([...ids].sort(), descriptors.map(({ id }) => id).sort(), `${side} registry differs from catalog`);
  for (const [, id, binding] of rows) {
    const descriptor = descriptors.find((item) => item.id === id);
    const entry = id === 'workflow' && side === 'host' ? './workflow-lazy.js'
      : descriptor.kind === 'ts-esbuild'
      ? `../../../modules/${id}/src/${side}/index.js`
      : side === 'host' ? `../../../modules/${id}/index.js` : `virtual:legacy-client/${id}`;
    assert.equal(imports.get(binding), entry, `Wrong ${side} entry for ${id}`);
    for (const dep of descriptor.dependsOn ?? []) {
      assert(ids.slice(0, ids.indexOf(id)).includes(dep), `${side}: ${dep} must precede ${id}`);
    }
  }
  for (const [, id, specifier] of lazyRows) {
    const expected = id === 'session-import' || id === 'share' ? `./${id}.js` : undefined;
    assert.equal(side, 'host', `${id} uses unsupported lazy loading outside the host registry`);
    assert.equal(specifier, expected, `Wrong lazy host entry for ${id}`);
  }
}

function sectionIds(source, file) {
  const constants = new Map(
    [...source.matchAll(/\bconst\s+(\w+)\s*=\s*['"]([^'"]+)['"]/g)]
      .map(([, name, value]) => [name, value]),
  );
  return [...source.matchAll(/\bname:\s*['"]settings\.section['"]\s*,([^}]*)/g)].map(([, props]) => {
    const match = props.match(/\bid\b(?:\s*:\s*(?:['"]([^'"]+)['"]|(\w+)))?\s*,/);
    const id = match && (match[1] ?? constants.get(match[2] ?? 'id'));
    assert(id, `Unresolved settings.section id in ${file}`);
    return id;
  });
}

assert.equal(MODULE_CATALOG.length, 21);
assert.equal(ACTIVE_MODULES.length, 21);
assert.equal(MODULE_CATALOG.filter(({ stage }) => stage === 'planned').length, 0);
assertUnique('module ID', MODULE_CATALOG.map(({ id }) => id));
assertUnique('legacy package', MODULE_CATALOG.map(({ legacyPackageName }) => legacyPackageName));
const hosts = ACTIVE_MODULES.filter(({ hasHost }) => hasHost);
const clients = ACTIVE_MODULES.filter(({ hasClient }) => hasClient);
assert.equal(hosts.length, 21);
assert.equal(clients.length, 19);
checkRegistry('host', hosts);
checkRegistry('client', clients);

const services = ['bdshControl'];
const injections = new Set();
const control = path.join(bundle, 'src/client/index.tsx');
const sections = sectionIds(read(control), control);
for (const { id, stage, kind, legacyPackageName, rpcNamespace, hasClient } of MODULE_CATALOG) {
  const dir = path.join(modules, id);
  const upstream = manifest(dir);
  assert(
    upstream.name === legacyPackageName || upstream.name === `@ddnoodles/${legacyPackageName}`,
    `Unexpected upstream package name for ${id}: ${upstream.name}`,
  );
  if (stage !== 'active') continue;
  const legacy = kind === 'legacy-js';
  const namespaces = [];
  for (const file of fs.globSync(legacy ? 'index.js' : 'src/host/**/*.ts', { cwd: dir })) {
    const source = read(path.join(dir, file));
    for (const [, namespace] of source.matchAll(/\bsuper\(\s*\w+\s*,\s*['"]([^'"]+)['"]/g)) {
      namespaces.push(namespace);
    }
  }
  assert.deepEqual(namespaces, rpcNamespace ? [rpcNamespace] : [], `RPC namespace mismatch for ${id}`);
  services.push(...namespaces);
  if (!hasClient) continue;
  for (const injection of upstream.dsh.client.inject) {
    if (injection.startsWith('@deepseek-ai/')) injections.add(injection);
  }
  for (const file of fs.globSync(legacy ? 'client.js' : 'src/client/**/*.{ts,tsx}', { cwd: dir })) {
    sections.push(...sectionIds(read(path.join(dir, file)), `${id}/${file}`));
  }
}
assert.equal(services.length, 16);
assertUnique('RPC namespace', services);
assert.equal(sections.length, 7);
assert(sections.includes('dsh-workflow'), 'Missing Workflow section');
assertUnique('settings.section ID', sections);
const modelHubClient = read(path.join(modules, 'model-hub/src/client/index.tsx'));
assert(
  modelHubClient.includes("ctx.slots.inject('settings.section'") && modelHubClient.includes("id: SECTION_ID"),
  'Model Hub must preserve its original dedicated Models settings page',
);
assert(sections.includes('models'), 'The original Model Hub settings section must stay available');
const bundleClient = read(path.join(bundle, 'src/client/index.tsx'));
assert(!bundleClient.includes("'plugins.row.config'"), 'Bundle must not register plugins.row.config settings rows on the Plugins page');
assert(!bundleClient.includes("'plugins.bundle.config'"), 'Bundle must not register plugins.bundle.config on the Plugins page');
assert(bundleClient.includes('resolveRootContext'), 'Bundle must mount client modules on root context so Settings sections stay out of Plugin Detail');
assert(!sections.includes(pkg.name), 'Bundle must not register a Better DSH settings.section');
assert.equal(pkg.name, 'better-deepseek-harness');
assert.equal(pkg.version, manifest(root).version);
assert.equal(pkg.main, './dist/host/index.js');
assert.equal(pkg.exports['./client'], './dist/client.js');
assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
assert.equal(pkg.dsh.client.platform, 'web');
assert.deepEqual([...pkg.dsh.client.inject].sort(), [...injections].sort(), 'Incorrect client injection union');
assert.deepEqual(Object.keys(pkg.dependencies ?? {}), [], 'Runtime dependencies must be bundled');
const patch = parse(read(path.join(bundle, pkg.dsh.bundle.patch)));
assert(
  patch.some((row) => row.insert === undefined && row.id === 'ui-settings-models' && row.disabled === true),
  'Disable built-in ui-settings-models via top-level id-targeted patch (not insert)',
);
const inserted = patch.flatMap((row) => (Array.isArray(row.insert) ? row.insert : []));
for (const row of inserted) {
  assert(
    typeof row.name === 'string' && row.name.trim().length > 0,
    `Every inserted cordis.patch.yml entry must specify a non-empty name (invalid entry: ${JSON.stringify(row)})`,
  );
}
assert(
  inserted.some((row) => row.name === pkg.name && row.id === undefined),
  'Missing internal core bridge entry (without id) in cordis.patch.yml',
);
const visibleComponents = inserted.filter((row) => typeof row.id === 'string' && row.group !== true && row.disabled !== true);
assert.equal(visibleComponents.length, MODULE_CATALOG.length, 'Plugin Components UI must list exactly 21 modules');
for (const { id } of MODULE_CATALOG) {
  const expectedName = `${pkg.name}/${id}`;
  assert(
    visibleComponents.some((row) => row.id === `bdsh-${id}` && row.name === expectedName),
    `Missing component entry in cordis.patch.yml for ${id}`,
  );
  assert.equal(pkg.exports[`./${id}`], `./dist/host/modules/${id}.js`, `Missing subpath export for ./${id}`);
  assert.equal(pkg.exports[`./${id}/icon`], `./dist/meta/${id}/icon.svg`, `Missing icon export for ./${id}/icon`);
  assert.equal(
    pkg.exports[`./${id}/locale/*.json`],
    `./dist/meta/${id}/locale/*.json`,
    `Missing locale export for ./${id}/locale/*.json`,
  );
}

console.log(`[check-conflicts] PASS: ${hosts.length} hosts, ${clients.length} clients, ${visibleComponents.length} visible patch components, ${services.length} RPC namespaces including control, ${sections.length} settings sections, ${injections.size} injections.`);
