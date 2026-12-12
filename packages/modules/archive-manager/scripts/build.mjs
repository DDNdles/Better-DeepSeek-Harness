import { writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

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
  jsx: 'automatic',
  external: ['react', 'react/*', '@deepseek-ai/dsh-client-ui-primitives'],
});

await writeFile('dist/client.js',
  `window.__ModuleLoader__.load({id:"@ddnoodles/dsh-archive-manager",factory:(require)=>{const module={exports:{}};const exports=module.exports;\n${client.outputFiles[0].text}\nreturn module.exports;}});\n`,
);
