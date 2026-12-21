import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const steps = [
  ['build', 'pnpm', ['run', 'build']],
  ['typecheck', 'pnpm', ['run', 'typecheck']],
  ['typecheck:tests', 'pnpm', ['run', 'typecheck:tests']],
  ['check:conflicts', 'pnpm', ['run', 'check:conflicts']],
  ['check:discovery', 'pnpm', ['run', 'check:discovery']],
  ['test', 'pnpm', ['run', 'test']],
  ['pack:dsh', 'pnpm', ['run', 'pack:dsh']],
  ['publish:dist (dry-run)', 'node', ['scripts/publish-dist-branch.mjs', '--dry-run']],
];

for (const [label, cmd, args] of steps) {
  console.log(`\n==> [verify] ${label}`);
  const result = spawnSync(cmd, args, {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) {
    console.error(`[verify] FAILED at step "${label}" (exit ${result.status ?? 1})`);
    process.exit(result.status ?? 1);
  }
}

console.log('\n[verify] ALL CHECKS PASSED');
