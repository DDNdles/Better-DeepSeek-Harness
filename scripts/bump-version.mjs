import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)$/;

function parseArgs(argv) {
  let target = 'patch';
  let dryRun = false;
  let json = false;

  for (const arg of argv) {
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--json') {
      json = true;
    } else if (!arg.startsWith('-')) {
      target = arg;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return { target, dryRun, json };
}

export function computeNextVersion(current, target = 'patch') {
  const match = SEMVER_RE.exec(current);
  if (!match) {
    throw new Error(`Current version "${current}" is not strict x.y.z semver`);
  }
  const [major, minor, patch] = match.slice(1).map(Number);

  if (target === 'patch') return `${major}.${minor}.${patch + 1}`;
  if (target === 'minor') return `${major}.${minor + 1}.0`;
  if (target === 'major') return `${major + 1}.0.0`;
  if (SEMVER_RE.test(target)) return target;

  throw new Error(`Unsupported version bump target "${target}". Use patch|minor|major|x.y.z`);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function replaceVersionInMarkdown(content, oldVersion, newVersion) {
  const escaped = escapeRegExp(oldVersion);
  let next = content;

  // Replace tarball filenames without touching engine ranges like ">= 0.2.2-rc.1 < 0.3.0"
  next = next.replace(
    new RegExp(`better-deepseek-harness-${escaped}\\.tgz`, 'g'),
    `better-deepseek-harness-${newVersion}.tgz`,
  );
  // Replace explicit version callouts such as "(v0.3.0)" or "（v0.3.0）"
  next = next.replace(
    new RegExp(`([\\(\\（])v${escaped}([\\)\\）])`, 'g'),
    `$1v${newVersion}$2`,
  );

  return next;
}

function updateJsonVersion(filePath, newVersion, dryRun) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  const oldVersion = parsed.version;
  if (oldVersion === newVersion) return false;
  parsed.version = newVersion;
  if (!dryRun) {
    fs.writeFileSync(filePath, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
  }
  return true;
}

function main() {
  const { target, dryRun, json } = parseArgs(process.argv.slice(2));
  const rootPkgPath = path.join(ROOT, 'package.json');
  const bundlePkgPath = path.join(ROOT, 'packages', 'bundle', 'package.json');
  const rootPkg = JSON.parse(fs.readFileSync(rootPkgPath, 'utf8'));
  const oldVersion = rootPkg.version;
  const newVersion = computeNextVersion(oldVersion, target);

  const changedFiles = [];

  for (const pkgPath of [rootPkgPath, bundlePkgPath]) {
    if (updateJsonVersion(pkgPath, newVersion, dryRun)) {
      changedFiles.push(path.relative(ROOT, pkgPath).replace(/\\/g, '/'));
    }
  }

  const rootReadmePath = path.join(ROOT, 'README.md');
  const bundleReadmePath = path.join(ROOT, 'packages', 'bundle', 'README.md');
  const i18nDir = path.join(ROOT, '.github', 'i18n');

  const markdownFiles = [rootReadmePath];
  if (fs.existsSync(i18nDir)) {
    for (const entry of fs.readdirSync(i18nDir)) {
      if (entry.startsWith('README.') && entry.endsWith('.md')) {
        markdownFiles.push(path.join(i18nDir, entry));
      }
    }
  }

  let updatedRootReadme = fs.readFileSync(rootReadmePath, 'utf8');
  for (const mdPath of markdownFiles) {
    const raw = fs.readFileSync(mdPath, 'utf8');
    const next = replaceVersionInMarkdown(raw, oldVersion, newVersion);
    if (mdPath === rootReadmePath) {
      updatedRootReadme = next;
    }
    if (next !== raw) {
      if (!dryRun) {
        fs.writeFileSync(mdPath, next, 'utf8');
      }
      changedFiles.push(path.relative(ROOT, mdPath).replace(/\\/g, '/'));
    }
  }

  const currentBundleReadme = fs.existsSync(bundleReadmePath)
    ? fs.readFileSync(bundleReadmePath, 'utf8')
    : '';
  if (currentBundleReadme !== updatedRootReadme) {
    if (!dryRun) {
      fs.writeFileSync(bundleReadmePath, updatedRootReadme, 'utf8');
    }
    changedFiles.push(path.relative(ROOT, bundleReadmePath).replace(/\\/g, '/'));
  }

  const result = { oldVersion, newVersion, dryRun, changedFiles };
  if (json) {
    console.log(JSON.stringify(result));
  } else {
    const prefix = dryRun ? '[bump-version:dry-run]' : '[bump-version]';
    console.log(`${prefix} ${oldVersion} -> ${newVersion} (${changedFiles.length} files)`);
    for (const file of changedFiles) {
      console.log(`  - ${file}`);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
