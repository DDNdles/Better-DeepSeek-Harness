import fs from 'node:fs';
import path from 'node:path';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST_PATH = path.join(ROOT, 'upstream-modules.json');

const NON_INTERACTIVE_GIT_ENV = {
  ...process.env,
  GIT_TERMINAL_PROMPT: '0',
  GIT_EDITOR: 'true',
  GIT_MERGE_AUTOEDIT: 'no',
};

function parseArgs(argv) {
  let checkOnly = false;
  let failOnError = false;
  let summaryFile = '';
  const requestedModules = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--check' || arg === '--dry-run') {
      checkOnly = true;
    } else if (arg === '--fail-on-error') {
      failOnError = true;
    } else if (arg === '--summary-file') {
      summaryFile = argv[++i] ?? '';
    } else if (arg.startsWith('--summary-file=')) {
      summaryFile = arg.slice('--summary-file='.length);
    } else if (arg === '--modules') {
      const raw = argv[++i] ?? '';
      requestedModules.push(...splitModuleList(raw));
    } else if (arg.startsWith('--modules=')) {
      requestedModules.push(...splitModuleList(arg.slice('--modules='.length)));
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      requestedModules.push(...splitModuleList(arg));
    }
  }

  return {
    checkOnly,
    failOnError,
    summaryFile,
    requestedModules: [...new Set(requestedModules.filter((m) => m && m !== 'all'))],
  };
}

function splitModuleList(raw) {
  return raw
    .split(/[,\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function gitSync(args, options = {}) {
  return execFileSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    env: NON_INTERACTIVE_GIT_ENV,
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  }).trim();
}

function repoUrl(repo) {
  return `https://github.com/${repo}.git`;
}

async function resolveRemoteHead(mod) {
  const url = repoUrl(mod.repo);
  const { stdout } = await execFileAsync(
    'git',
    ['ls-remote', url, `refs/heads/${mod.branch}`],
    {
      cwd: ROOT,
      encoding: 'utf8',
      env: NON_INTERACTIVE_GIT_ENV,
      timeout: 30_000,
    },
  );
  const firstLine = stdout.trim().split(/\r?\n/)[0] ?? '';
  const sha = firstLine.split(/\s+/)[0] ?? '';
  if (!/^[0-9a-f]{40}$/i.test(sha)) {
    throw new Error(`Could not resolve refs/heads/${mod.branch} for ${mod.repo}`);
  }
  return sha;
}

async function mapConcurrent(items, concurrency, fn) {
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (true) {
      const idx = cursor;
      cursor += 1;
      if (idx >= items.length) return;
      results[idx] = await fn(items[idx], idx);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

function getUpstreamCommitSummary(oldSha, newSha) {
  try {
    // Check if oldSha is an ancestor of newSha to get an exact range log.
    execFileSync('git', ['merge-base', '--is-ancestor', oldSha, newSha], {
      cwd: ROOT,
      env: NON_INTERACTIVE_GIT_ENV,
      stdio: 'ignore',
    });
    const out = gitSync([
      'log',
      '--no-merges',
      '--max-count=20',
      '--pretty=format:%h %s',
      `${oldSha}..${newSha}`,
    ]);
    if (out) {
      return out.split(/\r?\n/).filter(Boolean);
    }
  } catch {
    // Fallback below if history was rewritten or oldSha is unavailable locally.
  }
  try {
    const single = gitSync(['log', '-n', '1', '--pretty=format:%h %s', newSha]);
    return single ? [single] : [];
  } catch {
    return [];
  }
}

function buildMarkdownReport(summary) {
  const lines = [];
  if (summary.updated.length > 0) {
    lines.push('### Synced Upstream Modules', '');
    for (const item of summary.updated) {
      const oldShort = item.from.slice(0, 7);
      const newShort = item.to.slice(0, 7);
      const compareUrl = `https://github.com/${item.repo}/compare/${oldShort}...${newShort}`;
      lines.push(
        `- **\`${item.id}\`** ([\`${item.repo}\`](https://github.com/${item.repo})): [\`${oldShort}..${newShort}\`](${compareUrl})`,
      );
      for (const commitLine of item.commits.slice(0, 8)) {
        lines.push(`  - ${commitLine}`);
      }
      if (item.commits.length > 8) {
        lines.push(`  - ... and ${item.commits.length - 8} more commit(s)`);
      }
    }
    lines.push('');
  }

  if (summary.failed.length > 0) {
    lines.push('### Failed Modules', '');
    for (const item of summary.failed) {
      lines.push(`- **\`${item.id}\`** (\`${item.repo}\`): ${item.error}`);
    }
    lines.push('');
  }

  if (summary.updated.length === 0 && summary.failed.length === 0) {
    if (summary.pending.length > 0) {
      lines.push('### Pending Upstream Updates (Check Only)', '');
      for (const item of summary.pending) {
        lines.push(
          `- **\`${item.id}\`** (\`${item.repo}\`): \`${item.from.slice(0, 7)}\` -> \`${item.to.slice(0, 7)}\``,
        );
      }
      lines.push('');
    } else {
      lines.push('All upstream modules are already up to date.');
    }
  }

  return lines.join('\n').trim();
}

function writeSummaryFile(summaryFile, summary) {
  if (!summaryFile) return;
  const resolved = path.isAbsolute(summaryFile) ? summaryFile : path.join(ROOT, summaryFile);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  fs.writeFileSync(resolved, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
}

async function main() {
  const { checkOnly, failOnError, summaryFile, requestedModules } = parseArgs(
    process.argv.slice(2),
  );
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const allModules = manifest.modules;

  if (!Array.isArray(allModules) || allModules.length === 0) {
    throw new Error('upstream-modules.json has no modules');
  }

  let targetModules = allModules;
  if (requestedModules.length > 0) {
    const byId = new Map(allModules.map((mod) => [mod.id, mod]));
    const unknown = requestedModules.filter((id) => !byId.has(id));
    if (unknown.length > 0) {
      throw new Error(`Unknown module id(s): ${unknown.join(', ')}`);
    }
    targetModules = requestedModules.map((id) => byId.get(id));
  }

  if (!checkOnly) {
    const dirty = gitSync(['status', '--porcelain']);
    if (dirty) {
      throw new Error(
        `Working tree must be clean before running sync-modules.\nDirty files:\n${dirty}`,
      );
    }
  }

  console.log(
    `[sync] Checking ${targetModules.length} upstream module(s)${checkOnly ? ' (check-only)' : ''}...`,
  );

  const probeResults = await mapConcurrent(targetModules, 6, async (mod) => {
    try {
      const remoteSha = await resolveRemoteHead(mod);
      return { mod, remoteSha, error: null };
    } catch (error) {
      return {
        mod,
        remoteSha: null,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  });

  const pending = [];
  const updated = [];
  const failed = [];
  let unchangedCount = 0;

  for (const probe of probeResults) {
    if (probe.error) {
      console.error(`[sync] ERROR probing ${probe.mod.id} (${probe.mod.repo}): ${probe.error}`);
      failed.push({
        id: probe.mod.id,
        repo: probe.mod.repo,
        from: probe.mod.commit,
        to: null,
        error: probe.error,
      });
      continue;
    }

    if (probe.remoteSha === probe.mod.commit) {
      unchangedCount += 1;
      continue;
    }

    pending.push({
      id: probe.mod.id,
      repo: probe.mod.repo,
      branch: probe.mod.branch,
      prefix: probe.mod.prefix,
      from: probe.mod.commit,
      to: probe.remoteSha,
    });
  }

  if (pending.length === 0) {
    console.log(
      `[sync] All ${unchangedCount} checked module(s) are up to date (${failed.length} error(s)).`,
    );
  } else {
    console.log(`[sync] Found ${pending.length} module(s) with upstream updates:`);
    for (const item of pending) {
      console.log(`  - ${item.id} (${item.repo}): ${item.from.slice(0, 7)} -> ${item.to.slice(0, 7)}`);
    }
  }

  if (!checkOnly && pending.length > 0) {
    const manifestById = new Map(manifest.modules.map((mod) => [mod.id, mod]));

    for (const item of pending) {
      const beforeHead = gitSync(['rev-parse', 'HEAD']);
      const url = repoUrl(item.repo);
      const oldShort = item.from.slice(0, 7);
      const newShort = item.to.slice(0, 7);

      console.log(`\n[sync] Pulling ${item.id} from ${item.repo}@${item.branch} (${oldShort}..${newShort})...`);
      try {
        gitSync(['fetch', '--no-tags', url, item.branch]);
        const commits = getUpstreamCommitSummary(item.from, item.to);
        const commitMsg = `chore(sync): update ${item.id} (${oldShort}..${newShort})`;

        gitSync([
          'subtree',
          'pull',
          `--prefix=${item.prefix}`,
          url,
          item.branch,
          '-m',
          commitMsg,
        ]);

        const record = manifestById.get(item.id);
        record.commit = item.to;
        record.syncedAt = new Date().toISOString();

        updated.push({
          id: item.id,
          repo: item.repo,
          branch: item.branch,
          from: item.from,
          to: item.to,
          commits,
        });
        console.log(`[sync] OK: ${item.id} updated (${commits.length} commit(s)).`);
      } catch (error) {
        const stderr =
          error && typeof error === 'object' && 'stderr' in error && error.stderr
            ? String(error.stderr).trim()
            : '';
        const message = stderr || (error instanceof Error ? error.message : String(error));
        console.error(`[sync] FAILED pulling ${item.id}: ${message}`);

        // Cleanly roll back any partial merge state so other modules can still sync safely.
        try {
          execFileSync('git', ['merge', '--abort'], {
            cwd: ROOT,
            env: NON_INTERACTIVE_GIT_ENV,
            stdio: 'ignore',
          });
        } catch {
          // Not in a merge state
        }
        try {
          gitSync(['reset', '--hard', beforeHead]);
          gitSync(['clean', '-fd', '--', item.prefix]);
        } catch {
          // Best-effort cleanup
        }

        failed.push({
          id: item.id,
          repo: item.repo,
          from: item.from,
          to: item.to,
          error: message.split(/\r?\n/).slice(0, 6).join(' | '),
        });
      }
    }

    if (updated.length > 0) {
      fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
      gitSync(['add', 'upstream-modules.json']);
      const ids = updated.map((item) => item.id).join(', ');
      gitSync(['commit', '-m', `chore(sync): record upstream commits (${ids})`]);
      console.log(`\n[sync] Updated upstream-modules.json for ${updated.length} module(s).`);
    }
  }

  const summary = {
    checkedCount: targetModules.length,
    unchangedCount,
    pendingCount: pending.length,
    updatedCount: updated.length,
    failedCount: failed.length,
    pending,
    updated,
    failed,
    markdown: '',
  };
  summary.markdown = buildMarkdownReport(summary);
  writeSummaryFile(summaryFile, summary);

  if (failOnError && failed.length > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(`[sync] FATAL: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
