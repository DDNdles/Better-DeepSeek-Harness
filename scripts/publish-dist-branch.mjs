import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PACK_DIR = path.join(ROOT, '.tmp-install', 'pack');
const STAGE_ROOT = path.join(ROOT, '.tmp-install', 'dist-branch-stage');
const STAGE_INDEX = path.join(ROOT, '.tmp-install', 'dist-branch.index');

function parseArgs(argv) {
  const options = {
    tarball: '',
    branch: 'dist',
    remote: 'origin',
    push: false,
    dryRun: false,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--tarball') {
      options.tarball = argv[++i] ?? '';
    } else if (arg === '--branch') {
      options.branch = argv[++i] ?? 'dist';
    } else if (arg === '--remote') {
      options.remote = argv[++i] ?? 'origin';
    } else if (arg === '--push') {
      options.push = true;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--json') {
      options.json = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return options;
}

function resolveTarball(explicitPath) {
  if (explicitPath) {
    const resolved = path.resolve(ROOT, explicitPath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Tarball not found: ${resolved}`);
    }
    return resolved;
  }
  if (!fs.existsSync(PACK_DIR)) {
    throw new Error(`Pack directory not found: ${PACK_DIR}. Run pnpm run pack:dsh first.`);
  }
  const candidates = fs
    .readdirSync(PACK_DIR)
    .filter((entry) => entry.endsWith('.tgz'))
    .sort();
  if (candidates.length === 0) {
    throw new Error(`No .tgz artifact found in ${PACK_DIR}. Run pnpm run pack:dsh first.`);
  }
  return path.join(PACK_DIR, candidates[candidates.length - 1]);
}

function git(args, opts = {}) {
  return execFileSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...opts,
  }).trim();
}

function tryGit(args, opts = {}) {
  try {
    return git(args, opts);
  } catch {
    return null;
  }
}

function assertNoSourcemaps(dir) {
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (entry.name.endsWith('.map')) {
        throw new Error(`Unexpected sourcemap in dist stage: ${path.relative(dir, fullPath)}`);
      }
    }
  }
}

const options = parseArgs(process.argv.slice(2));
const tarballPath = resolveTarball(options.tarball);
const gitDir = path.resolve(ROOT, git(['rev-parse', '--git-dir']));
const sourceSha = tryGit(['rev-parse', '--short', 'HEAD']) ?? 'unknown';

fs.rmSync(STAGE_ROOT, { recursive: true, force: true });
fs.rmSync(STAGE_INDEX, { force: true });
fs.mkdirSync(STAGE_ROOT, { recursive: true });

try {
  execFileSync('tar', ['-xzf', tarballPath, '-C', STAGE_ROOT], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const pkgRoot = path.join(STAGE_ROOT, 'package');
  const pkgJsonPath = path.join(pkgRoot, 'package.json');
  if (!fs.existsSync(pkgJsonPath)) {
    throw new Error(`Extracted tarball is missing package/package.json: ${tarballPath}`);
  }

  const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
  if (pkg.name !== 'better-deepseek-harness') {
    throw new Error(`Expected package name better-deepseek-harness, got ${pkg.name}`);
  }
  if (!pkg.dsh?.bundle?.patch) {
    throw new Error('Extracted package.json is missing dsh.bundle.patch');
  }
  if (Object.keys(pkg.dependencies ?? {}).length > 0) {
    throw new Error('Extracted dist bundle must have zero runtime dependencies');
  }

  // Strip devDependencies and lifecycle scripts so pnpm v11 installs the git branch
  // without triggering ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED or workspace resolution.
  delete pkg.devDependencies;
  delete pkg.scripts;
  fs.writeFileSync(pkgJsonPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');

  const requiredFiles = [
    'package.json',
    'cordis.patch.yml',
    'icon.svg',
    'dist/host/index.js',
    'dist/host/workflow.js',
    'dist/client.js',
    'locale/zh.json',
    'locale/en.json',
    'docs/DETAIL.zh.md',
    'docs/DETAIL.md',
  ];
  for (const rel of requiredFiles) {
    if (!fs.existsSync(path.join(pkgRoot, rel))) {
      throw new Error(`Dist stage missing required file: ${rel}`);
    }
  }
  assertNoSourcemaps(pkgRoot);

  const stageEnv = {
    ...process.env,
    GIT_DIR: gitDir,
    GIT_WORK_TREE: pkgRoot,
    GIT_INDEX_FILE: STAGE_INDEX,
  };

  git(['add', '-A', '-f'], { env: stageEnv });
  const treeSha = git(['write-tree'], { env: stageEnv });

  const result = {
    branch: options.branch,
    remote: options.remote,
    version: pkg.version,
    sourceSha,
    tarball: path.basename(tarballPath),
    treeSha,
    parentSha: null,
    commitSha: null,
    unchanged: false,
    pushed: false,
    dryRun: options.dryRun,
  };

  if (!options.dryRun) {
    const remoteRef = `refs/remotes/${options.remote}/${options.branch}`;
    tryGit(['fetch', '--no-tags', '--depth=1', options.remote, `refs/heads/${options.branch}:${remoteRef}`]);
    const parentSha =
      tryGit(['rev-parse', '--verify', remoteRef]) ??
      tryGit(['rev-parse', '--verify', `refs/heads/${options.branch}`]);
    result.parentSha = parentSha;

    const parentTree = parentSha ? tryGit(['rev-parse', `${parentSha}^{tree}`]) : null;
    if (parentSha && parentTree === treeSha) {
      result.commitSha = parentSha;
      result.unchanged = true;
      git(['update-ref', `refs/heads/${options.branch}`, parentSha]);
    } else {
      const commitArgs = ['commit-tree', treeSha];
      if (parentSha) {
        commitArgs.push('-p', parentSha);
      }
      const message = `chore(dist): better-deepseek-harness v${pkg.version} (from ${sourceSha})`;
      commitArgs.push('-m', message);
      const commitSha = git(commitArgs);
      result.commitSha = commitSha;
      git(['update-ref', `refs/heads/${options.branch}`, commitSha]);
    }

    if (options.push) {
      git(['push', options.remote, `refs/heads/${options.branch}:refs/heads/${options.branch}`]);
      result.pushed = true;
    }
  }

  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    const status = options.dryRun
      ? 'DRY-RUN'
      : result.unchanged
        ? 'UNCHANGED'
        : result.pushed
          ? 'PUSHED'
          : 'COMMITTED';
    console.log(
      `[dist-branch] ${status}: ${options.branch} @ v${pkg.version} (tree=${treeSha.slice(0, 12)}${
        result.commitSha ? `, commit=${result.commitSha.slice(0, 12)}` : ''
      })`,
    );
  }
} finally {
  fs.rmSync(STAGE_ROOT, { recursive: true, force: true });
  fs.rmSync(STAGE_INDEX, { force: true });
}
