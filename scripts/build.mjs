import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE_DIR = path.join(ROOT, 'packages', 'bundle');
const MODULES_DIR = path.join(ROOT, 'packages', 'modules');
const DIST_DIR = path.join(BUNDLE_DIR, 'dist');
const WORKFLOW_DIR = path.join(MODULES_DIR, 'workflow');
const ZCODE_DIR = path.join(WORKFLOW_DIR, 'vendor/zcode');
const VENDOR_BUILD = path.join(ROOT, '.tmp-install/zcode-vendor');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function walk(directory, visit) {
  let entries;
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error?.code === 'ENOENT') return;
    throw error;
  }
  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      await walk(target, visit);
    } else {
      await visit(target);
    }
  }
}

async function prepareWorkflowCompiler() {
  const generator = path.join(VENDOR_BUILD, 'scripts/generate-libs.mjs');
  await fs.mkdir(path.dirname(generator), { recursive: true });
  await fs.mkdir(path.join(VENDOR_BUILD, 'src/compiler'), { recursive: true });
  await fs.copyFile(path.join(ZCODE_DIR, 'dynamic-workflow/scripts/generate-libs.mjs'), generator);
  execFileSync(process.execPath, [generator], { cwd: VENDOR_BUILD, stdio: 'inherit' });
}

const workflowVendor = {
  name: 'bdsh-workflow-vendor',
  setup(buildApi) {
    buildApi.onResolve({ filter: /^@zcode\/dynamic-workflow(-runtime)?(\/projections)?$/ }, ({ path: specifier }) => {
      const [, vendor, entry = 'index'] = specifier.split('/');
      return { path: path.join(ZCODE_DIR, vendor, 'src', `${entry}.ts`) };
    });
    buildApi.onResolve({ filter: /^\.\/libs\.generated\.js$/ }, () => ({
      path: path.join(VENDOR_BUILD, 'src/compiler/libs.generated.ts'),
    }));
    buildApi.onLoad({ filter: /[\\/]typescript[\\/]lib[\\/]typescript\.js$/ }, async ({ path: file }) => {
      const compiler = await fs.readFile(file, 'utf8');
      const contents = compiler
        .replace(/^\/\/# sourceMappingURL=typescript\.js\.map\s*$/m, '')
        .replace('"sourceMappingURL"', '["source", "MappingURL"].join("")')
        .replace(/\bsourceMappingURL\b(?= = getSourceMappingURL|\)|\})/g, 'emittedMapUrl');
      return { contents, loader: 'js' };
    });
  },
};

const magpiePlugins = {
  name: 'bdsh-magpie-plugins',
  setup(buildApi) {
    const entry = (provider) => JSON.stringify(
      path.join(ROOT, 'node_modules', '@magpie-community', `opencode-${provider}-auth`, 'opencode.mjs'),
    );
    buildApi.onResolve({ filter: /^virtual:dsh-magpie-plugins$/ }, ({ path }) => ({
      path,
      namespace: 'bdsh-magpie',
    }));
    buildApi.onLoad({ filter: /.*/, namespace: 'bdsh-magpie' }, () => ({
      resolveDir: ROOT,
      contents: `
        import { CursorAuthPlugin } from ${entry('cursor')};
        import { KiroAuthPlugin } from ${entry('kiro')};
        import { QoderAuthPlugin, QoderCNAuthPlugin } from ${entry('qoder')};
        import { WorkBuddyAuthPlugin, WorkBuddyAIAuthPlugin } from ${entry('workbuddy')};
        import { ZCodeAuthPlugin } from ${entry('zcode')};
        import { ZenFreePlugin } from ${entry('zen-free')};
        export const MAGPIE_OPENCODE_PLUGINS = {
          cursor: CursorAuthPlugin,
          kiro: KiroAuthPlugin,
          qoder: QoderAuthPlugin,
          qodercn: QoderCNAuthPlugin,
          workbuddy: WorkBuddyAuthPlugin,
          'workbuddy-intl': WorkBuddyAIAuthPlugin,
          zcode: ZCodeAuthPlugin,
          opencode: ZenFreePlugin,
        };
      `,
    }));
  },
};

/**
 * Adapts zero-build legacy `packages/modules/<slug>/client.js` files that wrap
 * themselves in `window.__ModuleLoader__.load({ id, factory(require) { ... } })`
 * into clean ES modules without mutating upstream subtree files.
 */
const legacyClientAdapterPlugin = {
  name: 'bdsh-legacy-client-adapter',
  setup(buildApi) {
    buildApi.onResolve({ filter: /^virtual:legacy-client\/.+$/ }, (args) => ({
      path: args.path.slice('virtual:legacy-client/'.length),
      namespace: 'bdsh-legacy-client',
    }));

    buildApi.onLoad({ filter: /.*/, namespace: 'bdsh-legacy-client' }, async (args) => {
      const slug = args.path;
      const filePath = path.join(MODULES_DIR, slug, 'client.js');
      const source = await fs.readFile(filePath, 'utf8');
      const registration = 'window.__ModuleLoader__.load(';
      assert(source.startsWith(registration), `Expected DSH client registration in ${filePath}`);
      const contents = `
        import React from 'react';
        import ReactDOM from 'react-dom';
        const __shimRequire = (id) => {
          if (id === 'react') return React;
          if (id === 'react-dom') return ReactDOM;
          throw new Error('[bdsh] legacy client "' + ${JSON.stringify(slug)} + '" requested unsupported external: ' + id);
        };
        const __registered = (${source.slice(registration.length)}
        if (!__registered || typeof __registered.factory !== 'function') {
          throw new Error('[bdsh] legacy client "' + ${JSON.stringify(slug)} + '" did not register a factory');
        }
        const __exports = __registered.factory(__shimRequire);
        export default __exports;
      `;
      return {
        contents,
        resolveDir: path.dirname(filePath),
        loader: 'js',
      };
    });
  },
};

assert(
  Number(process.versions.node.split('.')[0]) >= 24,
  `Node 24 or newer is required, found ${process.version}`,
);

await fs.rm(DIST_DIR, { recursive: true, force: true });
await fs.mkdir(path.join(DIST_DIR, 'host'), { recursive: true });

const hostOptions = {
  platform: 'node',
  target: 'node24',
  format: 'esm',
  banner: { js: `import { createRequire as bdshCreateRequire } from 'node:module'; const require = bdshCreateRequire(import.meta.url);` },
  bundle: true,
  minifySyntax: true,
  external: ['@deepseek-ai/*', 'node:*'],
  sourcemap: false,
  metafile: true,
};

const hostBuild = await build({
  ...hostOptions,
  entryPoints: [path.join(BUNDLE_DIR, 'src/host/index.ts')],
  outfile: path.join(DIST_DIR, 'host/index.js'),
  external: [...hostOptions.external, './workflow.js'],
  plugins: [magpiePlugins],
});
assert(!Object.keys(hostBuild.metafile.inputs).some((file) =>
  file.includes('modules/workflow/') || file.endsWith('typescript/lib/typescript.js')),
  'Workflow compiler must not be bundled into the startup chunk');

await prepareWorkflowCompiler();
const workflowBuild = await build({
  ...hostOptions,
  entryPoints: [path.join(WORKFLOW_DIR, 'src/host/index.ts')],
  outfile: path.join(DIST_DIR, 'host/workflow.js'),
  define: { __filename: 'import.meta.filename', __dirname: 'import.meta.dirname' },
  plugins: [workflowVendor],
});
assert(Object.keys(workflowBuild.metafile.inputs).some((file) => file.endsWith('typescript/lib/typescript.js')),
  'Missing embedded TypeScript compiler');

await fs.cp(
  path.join(MODULES_DIR, 'grill-me/skills/grill-me'),
  path.join(DIST_DIR, 'host/skills/grill-me'),
  { recursive: true },
);

const workflowSkills = path.join(BUNDLE_DIR, 'skills/dynamic-workflows');
await fs.rm(workflowSkills, { recursive: true, force: true });
await fs.cp(path.join(WORKFLOW_DIR, 'skills/dynamic-workflows'), workflowSkills, { recursive: true });

const clientBuild = await build({
  entryPoints: [path.join(BUNDLE_DIR, 'src/client/index.tsx')],
  platform: 'browser',
  target: 'es2022',
  format: 'cjs',
  bundle: true,
  write: false,
  loader: { '.svg': 'text' },
  external: ['react', 'react/*', 'react-dom', 'react-dom/*', '@deepseek-ai/dsh-client-ui-primitives'],
  define: { 'process.env.NODE_ENV': '"production"' },
  jsx: 'automatic',
  plugins: [legacyClientAdapterPlugin],
  sourcemap: false,
});

const clientModule = clientBuild.outputFiles[0].text;
assert(!clientModule.includes('sourceMappingURL'), 'Client bundle contains a sourceMappingURL');

await fs.writeFile(
  path.join(DIST_DIR, 'client.js'),
  `window.__ModuleLoader__.load({id:"better-deepseek-harness",factory:(require)=>{const module={exports:{}};const exports=module.exports;\n${clientModule}\nreturn module.exports;}});\n`,
  'utf8',
);

// Strict no-sourcemap gate across all build outputs
const mapFiles = [];
const mapComments = [];
await walk(DIST_DIR, async (file) => {
  if (file.endsWith('.map')) mapFiles.push(path.relative(ROOT, file));
  if (/\.(?:js|mjs|cjs|css|d\.ts)$/.test(file)) {
    const text = await fs.readFile(file, 'utf8');
    if (text.includes('sourceMappingURL')) mapComments.push(path.relative(ROOT, file));
  }
});
assert(mapFiles.length === 0, `Source maps must not ship: ${mapFiles.join(', ')}`);
assert(mapComments.length === 0, `Source map comments must not ship: ${mapComments.join(', ')}`);

const hostStat = await fs.stat(path.join(DIST_DIR, 'host/index.js'));
const workflowStat = await fs.stat(path.join(DIST_DIR, 'host/workflow.js'));
const clientStat = await fs.stat(path.join(DIST_DIR, 'client.js'));
console.log(
  `Built better-deepseek-harness: host=${hostStat.size} B, workflow=${workflowStat.size} B, client=${clientStat.size} B (0 sourcemaps)`,
);
