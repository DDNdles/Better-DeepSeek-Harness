import { writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import pkg from '../package.json' with { type: 'json' };

await build({
  entryPoints: ['src/host/index.ts'],
  outfile: 'dist/host/index.js',
  platform: 'node',
  target: 'node24',
  format: 'esm',
  bundle: true,
  packages: 'external',
});

const client = await build({
  entryPoints: ['src/client/index.tsx'],
  platform: 'browser',
  target: 'es2022',
  format: 'cjs',
  bundle: true,
  write: false,
  external: ['react', 'react/*', '@deepseek-ai/dsh-client-ui-primitives'],
  jsx: 'automatic',
});

await writeFile('dist/client.js', `window.__ModuleLoader__.load({id:${JSON.stringify(pkg.name)},factory:(require)=>{const module={exports:{}};const exports=module.exports;\n${client.outputFiles[0].text}\nreturn module.exports;}});\n`);
