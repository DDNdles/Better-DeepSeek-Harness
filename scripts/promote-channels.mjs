import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  listIndexedMarketplaceRepos,
  normalizeRepoSpec,
  submitToMarketplace,
} from './notify-marketplace.mjs';

const DEFAULT_OWNER = 'DDNdles';
const GITHUB_API = 'https://api.github.com';
const REQUIRED_TOPICS = ['dsh-plugin', 'deepseek-harness'];
const ALL_CHANNELS = [
  'topics',
  'awesome-dsh-plugin',
  'bruc3van',
  '0xsline',
  'beancookie',
  'kejixiaoliang',
  'dshmarketplace',
];

export const CATEGORY_PRESETS = {
  tools: {
    awesomeCat: 'tools',
    xslineHeading: '## Tools & Utilities',
    beancookieZh: '### 🛠️ 工具与能力',
    beancookieEn: '### Tools & Capabilities',
    kejiFile: 'tools.md',
  },
  bundle: {
    awesomeCat: 'tools',
    xslineHeading: '## Core & Bundles',
    beancookieZh: '### 🛠️ 工具与能力',
    beancookieEn: '### Tools & Capabilities',
    kejiFile: 'tools.md',
  },
  workflow: {
    awesomeCat: 'workflow',
    xslineHeading: '## Agents & Orchestration',
    beancookieZh: '### 🔁 工作流与自动化',
    beancookieEn: '### Workflow & Automation',
    kejiFile: 'workflow-automation.md',
  },
  agents: {
    awesomeCat: 'agi',
    xslineHeading: '## Agents & Orchestration',
    beancookieZh: '### 🔁 工作流与自动化',
    beancookieEn: '### Workflow & Automation',
    kejiFile: 'agent-orchestration.md',
  },
  model: {
    awesomeCat: 'model',
    xslineHeading: '## Models & Inference',
    beancookieZh: '### 🔌 模型与账号接入',
    beancookieEn: '### Models & Providers',
    kejiFile: 'infrastructure-dev.md',
  },
  memory: {
    awesomeCat: 'memory',
    xslineHeading: '## Context & Search',
    beancookieZh: '### 🧠 记忆',
    beancookieEn: '### Memory',
    kejiFile: 'context-memory.md',
  },
  ui: {
    awesomeCat: 'ui',
    xslineHeading: '## UI, Themes & Interaction',
    beancookieZh: '### 🎨 UI 增强',
    beancookieEn: '### UI Enhancements',
    kejiFile: 'ui-themes.md',
  },
  usage: {
    awesomeCat: 'usage',
    xslineHeading: '## Dashboards & Session UX',
    beancookieZh: '### 🎨 UI 增强',
    beancookieEn: '### UI Enhancements',
    kejiFile: 'ui-themes.md',
  },
  session: {
    awesomeCat: 'session',
    xslineHeading: '## Dashboards & Session UX',
    beancookieZh: '### 💬 会话与消息',
    beancookieEn: '### Sessions & Messages',
    kejiFile: 'context-memory.md',
  },
  skill: {
    awesomeCat: 'skill',
    xslineHeading: '## Plugin Ecosystem & Development',
    beancookieZh: '### 🧩 技能包',
    beancookieEn: '### Skills',
    kejiFile: 'skills.md',
  },
  dev: {
    awesomeCat: 'dev',
    xslineHeading: '## Input & Editing',
    beancookieZh: '### 🧑‍💻 开发与运行时',
    beancookieEn: '### Development & Runtime',
    kejiFile: 'infrastructure-dev.md',
  },
  notify: {
    awesomeCat: 'notify',
    xslineHeading: '## Notifications & Channels',
    beancookieZh: '### 🔔 通知与集成',
    beancookieEn: '### Notifications & Integrations',
    kejiFile: 'notifications-channels.md',
  },
  office: {
    awesomeCat: 'office',
    xslineHeading: '## Office & Documents',
    beancookieZh: '### 🛠️ 工具与能力',
    beancookieEn: '### Tools & Capabilities',
    kejiFile: 'multimodal.md',
  },
};

export function resolveCategoryMapping(presetName = 'tools') {
  const key = String(presetName || 'tools').trim().toLowerCase();
  const mapping = CATEGORY_PRESETS[key];
  if (!mapping) {
    throw new Error(
      `Unknown category preset "${presetName}". Valid presets: ${Object.keys(CATEGORY_PRESETS).join(', ')}`,
    );
  }
  return { preset: key, ...mapping };
}

function yamlScalar(value) {
  const clean = String(value || '').replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  if (/[:#[\]{}&*!|>'"%@`?-]|^\s|\s$/.test(clean)) {
    return `'${clean.replace(/'/g, "''")}'`;
  }
  return clean;
}

export function buildAwesomeDshPluginYaml({ owner, repo, category, en, zh, iconUrl }) {
  const lines = [
    `url: https://github.com/${owner}/${repo}`,
    `name: ${owner}/${repo}`,
    `category: ${category}`,
  ];
  if (iconUrl) {
    lines.push(`icon: ${iconUrl}`);
  }
  lines.push('description:');
  lines.push(`  en: ${yamlScalar(en)}`);
  lines.push(`  zh: ${yamlScalar(zh)}`);
  return `${lines.join('\n')}\n`;
}

export function updateBruc3vanShowcase(markdown, { owner, repo, zh, en }, dateStr, maxEntries = 30) {
  const repoUrl = `https://github.com/${owner}/${repo}`;
  const lowerUrl = repoUrl.toLowerCase();
  if (markdown.toLowerCase().includes(lowerUrl)) {
    return { changed: false, content: markdown, droppedZh: null, droppedEn: null };
  }

  const eol = markdown.includes('\r\n') ? '\r\n' : '\n';
  const lines = markdown.split(/\r?\n/);

  const zhHeadingIdx = lines.findIndex((l) => l.trim() === '## 📣 作者自荐');
  const enHeadingIdx = lines.findIndex((l) => l.trim() === '## 📣 Author showcase');
  if (zhHeadingIdx === -1 || enHeadingIdx === -1 || enHeadingIdx <= zhHeadingIdx) {
    throw new Error('Could not locate both "## 📣 作者自荐" and "## 📣 Author showcase" sections in SHOWCASE.md');
  }

  const cleanZh = String(zh).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  const cleanEn = String(en).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  const zhLine = `- **[${repo}](${repoUrl})**（[@${owner}](https://github.com/${owner}) · ${dateStr}）— ${cleanZh}`;
  const enLine = `- **[${repo}](${repoUrl})** ([@${owner}](https://github.com/${owner}) · ${dateStr}) — ${cleanEn}`;

  function updateRange(startIdx, endIdx, newLine) {
    const bulletIndices = [];
    for (let i = startIdx + 1; i < endIdx; i += 1) {
      if (lines[i].startsWith('- ')) bulletIndices.push(i);
    }
    const existing = bulletIndices.map((idx) => lines[idx]);
    let dropped = null;
    if (existing.length >= maxEntries) {
      dropped = existing.shift();
    }
    existing.push(newLine);
    return { existing, dropped };
  }

  const zhResult = updateRange(zhHeadingIdx, enHeadingIdx, zhLine);
  const enResult = updateRange(enHeadingIdx, lines.length, enLine);

  const rebuilt = [
    lines[zhHeadingIdx],
    '',
    ...zhResult.existing,
    '',
    lines[enHeadingIdx],
    '',
    ...enResult.existing,
    '',
  ].join(eol);

  return {
    changed: true,
    content: rebuilt,
    droppedZh: zhResult.dropped,
    droppedEn: enResult.dropped,
  };
}

export function insertIntoXslineReadme(markdown, heading, { owner, repo, en, zh }, lang = 'en') {
  const repoUrl = `https://github.com/${owner}/${repo}`;
  if (markdown.toLowerCase().includes(repoUrl.toLowerCase())) {
    return { changed: false, content: markdown };
  }
  const eol = markdown.includes('\r\n') ? '\r\n' : '\n';
  const lines = markdown.split(/\r?\n/);
  const headingIdx = lines.findIndex((l) => l.trim() === heading.trim());
  if (headingIdx === -1) {
    throw new Error(`Heading "${heading}" not found in 0xsline README (${lang})`);
  }
  let endIdx = lines.length;
  for (let i = headingIdx + 1; i < lines.length; i += 1) {
    if (/^##\s+/.test(lines[i])) {
      endIdx = i;
      break;
    }
  }
  let insertAt = endIdx;
  for (let i = endIdx - 1; i > headingIdx; i -= 1) {
    if (lines[i].startsWith('- [')) {
      insertAt = i + 1;
      break;
    }
  }
  const desc = String(lang === 'zh' ? zh : en).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  const entryLine = `- [${repo}](${repoUrl}) - ${desc}`;
  lines.splice(insertAt, 0, entryLine);
  return { changed: true, content: lines.join(eol) };
}

function extractBeancookieSortKey(line) {
  const m = /\(https:\/\/github\.com\/([^/\s)]+\/[^/\s)#?]+)\)/i.exec(line);
  return m ? m[1].toLowerCase() : '';
}

export function insertIntoBeancookieReadme(markdown, heading, { owner, repo, en, zh }, lang = 'zh') {
  const repoUrl = `https://github.com/${owner}/${repo}`;
  if (markdown.toLowerCase().includes(repoUrl.toLowerCase())) {
    return { changed: false, content: markdown };
  }
  const eol = markdown.includes('\r\n') ? '\r\n' : '\n';
  const lines = markdown.split(/\r?\n/);
  const headingIdx = lines.findIndex((l) => l.trim() === heading.trim());
  if (headingIdx === -1) {
    throw new Error(`Heading "${heading}" not found in beancookie README (${lang})`);
  }
  let endIdx = lines.length;
  for (let i = headingIdx + 1; i < lines.length; i += 1) {
    if (/^#{2,3}\s+/.test(lines[i])) {
      endIdx = i;
      break;
    }
  }
  const desc = String(lang === 'zh' ? zh : en).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  const entryLine = `- [${owner}/${repo}](${repoUrl}) - ${desc}`;
  const targetKey = `${owner}/${repo}`.toLowerCase();

  let firstBullet = -1;
  let lastBullet = -1;
  let insertAt = -1;
  for (let i = headingIdx + 1; i < endIdx; i += 1) {
    if (!lines[i].startsWith('- [')) continue;
    if (firstBullet === -1) firstBullet = i;
    lastBullet = i;
    const key = extractBeancookieSortKey(lines[i]);
    if (insertAt === -1 && key && targetKey.localeCompare(key, 'en') < 0) {
      insertAt = i;
    }
  }
  if (insertAt === -1) {
    insertAt = lastBullet !== -1 ? lastBullet + 1 : headingIdx + 2;
  }
  lines.splice(insertAt, 0, entryLine);
  return { changed: true, content: lines.join(eol) };
}

export function insertIntoKejixiaoliangCategory(markdown, { owner, repo, zh, npm }) {
  const repoUrl = `https://github.com/${owner}/${repo}`;
  if (markdown.toLowerCase().includes(repoUrl.toLowerCase())) {
    return { changed: false, content: markdown };
  }
  const eol = markdown.includes('\r\n') ? '\r\n' : '\n';
  const lines = markdown.split(/\r?\n/);
  const cleanZh = String(zh).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  const installSuffix = npm ? ` · \`dsh plugin add ${npm}\`` : '';
  const entryLine = `- [${repo}](${repoUrl}) — ${cleanZh}${installSuffix}`;

  const navIdx = lines.findIndex((l) => l.includes('<!-- nav:start -->'));
  const searchLimit = navIdx !== -1 ? navIdx : lines.length;
  let lastBullet = -1;
  for (let i = 0; i < searchLimit; i += 1) {
    if (lines[i].startsWith('- [')) lastBullet = i;
  }
  const insertAt = lastBullet !== -1 ? lastBullet + 1 : navIdx !== -1 ? navIdx : lines.length;
  lines.splice(insertAt, 0, entryLine);
  return { changed: true, content: lines.join(eol) };
}

export function upsertKejixiaoliangDescriptionsEn(rawJson, fullName, enDesc) {
  const data = JSON.parse(rawJson);
  const existingKey = Object.keys(data).find((k) => k.toLowerCase() === fullName.toLowerCase());
  const cleanEn = String(enDesc).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  if (existingKey && data[existingKey] === cleanEn) {
    return { changed: false, content: rawJson };
  }
  data[existingKey || fullName] = cleanEn;
  const indentMatch = /^\{\r?\n( +)"/m.exec(rawJson);
  const indent = indentMatch ? indentMatch[1] : '  ';
  const eol = rawJson.includes('\r\n') ? '\r\n' : '\n';
  const serialized = `${JSON.stringify(data, null, indent).replace(/\n/g, eol)}${eol}`;
  return { changed: true, content: serialized };
}

function getGithubToken() {
  const envToken = process.env.CHANNEL_PR_TOKEN || process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
  if (envToken.trim()) return envToken.trim();
  const res = spawnSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  if (res.status === 0 && res.stdout.trim()) return res.stdout.trim();
  return '';
}

async function ghApi(endpoint, { method = 'GET', token = '', body, timeoutMs = 30_000 } = {}) {
  const headers = {
    accept: 'application/vnd.github+json',
    'user-agent': 'better-deepseek-harness-promote/1.0',
    'x-github-api-version': '2022-11-28',
  };
  if (token) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const url = endpoint.startsWith('http') ? endpoint : `${GITHUB_API}${endpoint}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(timeoutMs) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  if (!res.ok) {
    const err = new Error(`GitHub API ${method} ${endpoint} failed (${res.status}): ${json?.message || text.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  return json;
}

export async function inspectTokenAuth(token, { fetchImpl = fetch, timeoutMs = 15_000 } = {}) {
  if (!token) return { valid: false, login: '', scopes: [], canCrossRepoPr: false, detail: 'not set' };
  try {
    const res = await fetchImpl(`${GITHUB_API}/user`, {
      headers: {
        accept: 'application/vnd.github+json',
        'user-agent': 'better-deepseek-harness-promote/1.0',
        'x-github-api-version': '2022-11-28',
        authorization: `Bearer ${token}`,
      },
      signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(timeoutMs) : undefined,
    });
    if (!res.ok) {
      return { valid: false, login: '', scopes: [], canCrossRepoPr: false, detail: `HTTP ${res.status}` };
    }
    const user = await res.json();
    const rawScopes = res.headers?.get?.('x-oauth-scopes') || '';
    const scopes = rawScopes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const canCrossRepoPr = scopes.includes('public_repo') || scopes.includes('repo');
    return {
      valid: true,
      login: String(user?.login || ''),
      scopes,
      canCrossRepoPr,
      detail: scopes.length > 0 ? `@${user?.login || '?'} (${scopes.join(', ')})` : `@${user?.login || '?'} (no classic scopes header)`,
    };
  } catch (err) {
    return {
      valid: false,
      login: '',
      scopes: [],
      canCrossRepoPr: false,
      detail: err instanceof Error ? err.message : String(err),
    };
  }
}

async function findExistingPr(upstreamFullName, author, matchSubstr, { state = 'open', token = '' } = {}) {
  const pulls = await ghApi(
    `/repos/${upstreamFullName}/pulls?state=${encodeURIComponent(state)}&per_page=100`,
    { token },
  );
  const needle = matchSubstr.toLowerCase();
  const authorLower = author.toLowerCase();
  return pulls.find((pr) => {
    const userMatch = pr?.user?.login?.toLowerCase() === authorLower;
    if (!userMatch) return false;
    const hay = `${pr.title || ''}\n${pr.body || ''}\n${pr.head?.ref || ''}`.toLowerCase();
    return hay.includes(needle);
  }) || null;
}

async function ensureFork(upstreamFullName, owner, token) {
  const [upOwner, upRepo] = upstreamFullName.split('/');
  const ownRepos = await ghApi(`/users/${owner}/repos?type=owner&per_page=100`, { token });
  for (const r of ownRepos) {
    if (!r.fork) continue;
    if (r.name.toLowerCase().startsWith(upRepo.toLowerCase())) {
      const detail = await ghApi(`/repos/${r.full_name}`, { token });
      if (detail?.parent?.full_name?.toLowerCase() === upstreamFullName.toLowerCase()) {
        return { forkFullName: detail.full_name, defaultBranch: detail.parent.default_branch || 'main' };
      }
    }
  }
  const created = await ghApi(`/repos/${upstreamFullName}/forks`, { method: 'POST', token, body: {} });
  for (let i = 0; i < 6; i += 1) {
    await new Promise((r) => setTimeout(r, 2500));
    try {
      const check = await ghApi(`/repos/${created.full_name}`, { token });
      if (check?.id) {
        return { forkFullName: check.full_name, defaultBranch: check.parent?.default_branch || 'main' };
      }
    } catch {
      // keep waiting for fork provisioning
    }
  }
  return { forkFullName: created.full_name, defaultBranch: 'main' };
}

function runGit(args, { cwd, token = '' } = {}) {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
  const finalArgs = token
    ? ['-c', `http.https://github.com/.extraheader=AUTHORIZATION: basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}`, ...args]
    : args;
  return execFileSync('git', finalArgs, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

async function cloneAndPrepareBranch(upstreamFullName, forkFullName, defaultBranch, branchName, tmpRoot, token) {
  const dir = path.join(tmpRoot, upstreamFullName.replace('/', '__'));
  fs.rmSync(dir, { recursive: true, force: true });
  runGit(['clone', '--depth', '1', '--branch', defaultBranch, `https://github.com/${upstreamFullName}.git`, dir], {
    cwd: tmpRoot,
    token,
  });
  runGit(['config', 'user.name', process.env.GIT_AUTHOR_NAME || 'DDNdles'], { cwd: dir });
  runGit(['config', 'user.email', process.env.GIT_AUTHOR_EMAIL || 'zzl_stella05@mail.ustc.edu.cn'], { cwd: dir });
  runGit(['remote', 'add', 'fork', `https://github.com/${forkFullName}.git`], { cwd: dir });
  runGit(['checkout', '-b', branchName], { cwd: dir });
  return dir;
}

async function inspectRepoMetadata(repoSpec, token) {
  const spec = normalizeRepoSpec(repoSpec, DEFAULT_OWNER);
  const info = await ghApi(`/repos/${spec.fullName}`, { token });
  const defaultBranch = info.default_branch || 'main';
  let pkg = null;
  for (const pkgPath of ['packages/bundle/package.json', 'package.json']) {
    try {
      const file = await ghApi(`/repos/${spec.fullName}/contents/${pkgPath}?ref=${encodeURIComponent(defaultBranch)}`, { token });
      if (file?.content) {
        pkg = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
        break;
      }
    } catch {
      // try next path
    }
  }
  let iconUrl = '';
  try {
    await ghApi(`/repos/${spec.fullName}/contents/assets/icon-180.png?ref=${encodeURIComponent(defaultBranch)}`, { token });
    iconUrl = `https://raw.githubusercontent.com/${spec.fullName}/${defaultBranch}/assets/icon-180.png`;
  } catch {
    iconUrl = '';
  }

  return {
    owner: spec.owner,
    repo: info.name || spec.repo,
    fullName: info.full_name || spec.fullName,
    url: info.html_url || spec.url,
    defaultBranch,
    private: Boolean(info.private),
    archived: Boolean(info.archived),
    stars: Number(info.stargazers_count || 0),
    topics: Array.isArray(info.topics) ? info.topics : [],
    description: String(info.description || pkg?.description || '').trim(),
    npm: typeof pkg?.name === 'string' && !pkg.private ? pkg.name : '',
    iconUrl,
  };
}

async function ensureTopics(meta, { token, dryRun }) {
  const current = new Set(meta.topics.map((t) => t.toLowerCase()));
  const missing = REQUIRED_TOPICS.filter((t) => !current.has(t));
  if (missing.length === 0) {
    return { channel: 'topics', status: 'skipped', detail: 'already has dsh-plugin & deepseek-harness' };
  }
  const merged = [...new Set([...meta.topics, ...REQUIRED_TOPICS])];
  if (dryRun) {
    return { channel: 'topics', status: 'dry-run', detail: `would add topics: ${missing.join(', ')}` };
  }
  if (!token) {
    return { channel: 'topics', status: 'blocked', detail: `missing token to add topics: ${missing.join(', ')}` };
  }
  await ghApi(`/repos/${meta.fullName}/topics`, {
    method: 'PUT',
    token,
    body: { names: merged },
  });
  return { channel: 'topics', status: 'updated', detail: `added topics: ${missing.join(', ')}` };
}

async function openUpstreamPr({ upstreamFullName, forkFullName, defaultBranch, branchName, title, body, token }) {
  const forkOwner = forkFullName.split('/')[0];
  const pr = await ghApi(`/repos/${upstreamFullName}/pulls`, {
    method: 'POST',
    token,
    body: {
      title,
      body,
      head: `${forkOwner}:${branchName}`,
      base: defaultBranch,
    },
  });
  return pr.html_url;
}

async function promoteToAwesomeDshPlugin(meta, mapping, { en, zh, token, dryRun, tmpRoot }) {
  const upstream = 'awesome-dsh-plugin/awesome-dsh-plugin';
  const existingPr = await findExistingPr(upstream, meta.owner, meta.repo, { state: 'open', token });
  if (existingPr) {
    return { channel: 'awesome-dsh-plugin', status: 'skipped', detail: `open PR already exists: ${existingPr.html_url}` };
  }
  const yamlName = `${meta.owner}__${meta.repo}.yml`;
  const branchName = `add-${meta.repo.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
  const { forkFullName, defaultBranch } = dryRun
    ? { forkFullName: `${meta.owner}/awesome-dsh-plugin`, defaultBranch: 'main' }
    : await ensureFork(upstream, meta.owner, token);

  const dir = await cloneAndPrepareBranch(upstream, forkFullName, defaultBranch, branchName, tmpRoot, token);
  const pluginsDir = path.join(dir, 'data', 'plugins');
  const existingFile = fs
    .readdirSync(pluginsDir)
    .find((f) => f.toLowerCase() === yamlName.toLowerCase());
  if (existingFile) {
    return { channel: 'awesome-dsh-plugin', status: 'skipped', detail: `already listed in data/plugins/${existingFile}` };
  }

  const yamlText = buildAwesomeDshPluginYaml({
    owner: meta.owner,
    repo: meta.repo,
    category: mapping.awesomeCat,
    en,
    zh,
    iconUrl: meta.iconUrl,
  });
  const targetPath = path.join(pluginsDir, yamlName);
  fs.writeFileSync(targetPath, yamlText, 'utf8');

  execFileSync('node', ['scripts/generate-readme.mjs'], { cwd: dir, stdio: 'pipe' });
  runGit(['checkout', '--', 'README.md', 'README.zh.md'], { cwd: dir });

  if (dryRun) {
    return { channel: 'awesome-dsh-plugin', status: 'dry-run', detail: `validated data/plugins/${yamlName} (category=${mapping.awesomeCat})` };
  }

  runGit(['add', `data/plugins/${yamlName}`], { cwd: dir });
  runGit(['commit', '-m', `Add ${meta.fullName}`], { cwd: dir });
  runGit(['push', '-f', 'fork', branchName], { cwd: dir, token });
  const prUrl = await openUpstreamPr({
    upstreamFullName: upstream,
    forkFullName,
    defaultBranch,
    branchName,
    title: `Add ${meta.fullName}`,
    body: `Add [${meta.fullName}](${meta.url}) under \`${mapping.awesomeCat}\`.\n\n- Validated locally with \`node scripts/generate-readme.mjs\`\n- Generated README files left untouched per \`contributing.md\``,
    token,
  });
  return { channel: 'awesome-dsh-plugin', status: 'opened', detail: prUrl };
}

async function promoteToBruc3vanShowcase(meta, { en, zh, token, dryRun, tmpRoot, dateStr }) {
  const upstream = 'bruc3van/awesome-dsh-plugin-pro';
  if (meta.private || meta.archived) {
    return { channel: 'bruc3van', status: 'skipped', detail: 'repo is private or archived' };
  }
  if (!meta.topics.map((t) => t.toLowerCase()).includes('dsh-plugin')) {
    return { channel: 'bruc3van', status: 'skipped', detail: 'missing dsh-plugin topic' };
  }
  if (!meta.description) {
    return { channel: 'bruc3van', status: 'skipped', detail: 'missing GitHub repository description' };
  }
  if (meta.stars <= 10) {
    return { channel: 'bruc3van', status: 'skipped', detail: `stars=${meta.stars} (requires > 10 for SHOWCASE.md)` };
  }

  // Strictly check ALL historical PRs (open + closed) to guarantee we NEVER re-submit after FIFO rotation.
  const priorPr = await findExistingPr(upstream, meta.owner, meta.fullName, { state: 'all', token })
    || await findExistingPr(upstream, meta.owner, meta.repo, { state: 'all', token });
  if (priorPr) {
    return {
      channel: 'bruc3van',
      status: 'skipped',
      detail: `historical PR already exists (${priorPr.state}): ${priorPr.html_url}`,
    };
  }

  const branchName = `showcase-${meta.repo.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
  const { forkFullName, defaultBranch } = dryRun
    ? { forkFullName: `${meta.owner}/awesome-dsh-plugin-pro`, defaultBranch: 'main' }
    : await ensureFork(upstream, meta.owner, token);
  const dir = await cloneAndPrepareBranch(upstream, forkFullName, defaultBranch, branchName, tmpRoot, token);

  for (const checkFile of ['SHOWCASE.md', 'README.md', 'README_EN.md']) {
    const fullPath = path.join(dir, checkFile);
    if (fs.existsSync(fullPath) && fs.readFileSync(fullPath, 'utf8').toLowerCase().includes(meta.url.toLowerCase())) {
      return { channel: 'bruc3van', status: 'skipped', detail: `already listed in ${checkFile}` };
    }
  }

  const showcasePath = path.join(dir, 'SHOWCASE.md');
  const updated = updateBruc3vanShowcase(
    fs.readFileSync(showcasePath, 'utf8'),
    { owner: meta.owner, repo: meta.repo, zh, en },
    dateStr,
  );
  if (!updated.changed) {
    return { channel: 'bruc3van', status: 'skipped', detail: 'already in SHOWCASE.md' };
  }
  fs.writeFileSync(showcasePath, updated.content, 'utf8');
  execFileSync('node', ['scripts/validate-curated.mjs', '--from-snapshot'], { cwd: dir, stdio: 'pipe' });

  if (dryRun) {
    return { channel: 'bruc3van', status: 'dry-run', detail: `validated SHOWCASE.md update (stars=${meta.stars})` };
  }

  runGit(['add', 'SHOWCASE.md'], { cwd: dir });
  runGit(['commit', '-m', `docs(showcase): add ${meta.repo}`], { cwd: dir });
  runGit(['push', '-f', 'fork', branchName], { cwd: dir, token });
  const prUrl = await openUpstreamPr({
    upstreamFullName: upstream,
    forkFullName,
    defaultBranch,
    branchName,
    title: `docs(showcase): add ${meta.repo}`,
    body: [
      `作者自荐 [${meta.fullName}](${meta.url})：`,
      '',
      `- 解决什么问题：${zh}`,
      `- English: ${en}`,
      `- 当前 Star 数：${meta.stars}（满足 \`stargazers_count > 10\` 门槛）`,
      '- 仅编辑 `SHOWCASE.md`（满足 30 条 FIFO 上限，未触碰生成区），已通过 `node scripts/validate-curated.mjs --from-snapshot` 校验。',
    ].join('\n'),
    token,
  });
  return { channel: 'bruc3van', status: 'opened', detail: prUrl };
}

async function promoteToXsline(meta, mapping, { en, zh, token, dryRun, tmpRoot }) {
  const upstream = '0xsline/awesome-deepseek-harness';
  const existingPr = await findExistingPr(upstream, meta.owner, meta.repo, { state: 'open', token });
  if (existingPr) {
    return { channel: '0xsline', status: 'skipped', detail: `open PR already exists: ${existingPr.html_url}` };
  }
  const branchName = `add-${meta.repo.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
  const { forkFullName, defaultBranch } = dryRun
    ? { forkFullName: `${meta.owner}/awesome-deepseek-harness`, defaultBranch: 'main' }
    : await ensureFork(upstream, meta.owner, token);
  const dir = await cloneAndPrepareBranch(upstream, forkFullName, defaultBranch, branchName, tmpRoot, token);

  const enPath = path.join(dir, 'README.md');
  const zhPath = path.join(dir, 'README.zh-CN.md');
  const rEn = insertIntoXslineReadme(fs.readFileSync(enPath, 'utf8'), mapping.xslineHeading, { owner: meta.owner, repo: meta.repo, en, zh }, 'en');
  const rZh = insertIntoXslineReadme(fs.readFileSync(zhPath, 'utf8'), mapping.xslineHeading, { owner: meta.owner, repo: meta.repo, en, zh }, 'zh');
  if (!rEn.changed && !rZh.changed) {
    return { channel: '0xsline', status: 'skipped', detail: 'already listed in README.md and README.zh-CN.md' };
  }
  if (rEn.changed) fs.writeFileSync(enPath, rEn.content, 'utf8');
  if (rZh.changed) fs.writeFileSync(zhPath, rZh.content, 'utf8');

  if (dryRun) {
    return { channel: '0xsline', status: 'dry-run', detail: `would add under "${mapping.xslineHeading}"` };
  }

  runGit(['add', 'README.md', 'README.zh-CN.md'], { cwd: dir });
  runGit(['commit', '-m', `docs: add ${meta.repo}`], { cwd: dir });
  runGit(['push', '-f', 'fork', branchName], { cwd: dir, token });
  const prUrl = await openUpstreamPr({
    upstreamFullName: upstream,
    forkFullName,
    defaultBranch,
    branchName,
    title: `docs: add ${meta.repo}`,
    body: `Add [${meta.fullName}](${meta.url}) to \`README.md\` and \`README.zh-CN.md\` under **${mapping.xslineHeading.replace(/^##\s+/, '')}**.`,
    token,
  });
  return { channel: '0xsline', status: 'opened', detail: prUrl };
}

async function promoteToBeancookie(meta, mapping, { en, zh, token, dryRun, tmpRoot }) {
  const upstream = 'beancookie/awesome-dsh-plugin';
  const existingPr = await findExistingPr(upstream, meta.owner, meta.repo, { state: 'open', token });
  if (existingPr) {
    return { channel: 'beancookie', status: 'skipped', detail: `open PR already exists: ${existingPr.html_url}` };
  }
  const branchName = `add-${meta.repo.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
  const { forkFullName, defaultBranch } = dryRun
    ? { forkFullName: `${meta.owner}/awesome-dsh-plugin-1`, defaultBranch: 'main' }
    : await ensureFork(upstream, meta.owner, token);
  const dir = await cloneAndPrepareBranch(upstream, forkFullName, defaultBranch, branchName, tmpRoot, token);

  const zhPath = path.join(dir, 'README.md');
  const enPath = path.join(dir, 'README.en.md');
  const rZh = insertIntoBeancookieReadme(fs.readFileSync(zhPath, 'utf8'), mapping.beancookieZh, { owner: meta.owner, repo: meta.repo, en, zh }, 'zh');
  const rEn = insertIntoBeancookieReadme(fs.readFileSync(enPath, 'utf8'), mapping.beancookieEn, { owner: meta.owner, repo: meta.repo, en, zh }, 'en');
  if (!rZh.changed && !rEn.changed) {
    return { channel: 'beancookie', status: 'skipped', detail: 'already listed in README.md and README.en.md' };
  }
  if (rZh.changed) fs.writeFileSync(zhPath, rZh.content, 'utf8');
  if (rEn.changed) fs.writeFileSync(enPath, rEn.content, 'utf8');

  execFileSync('node', ['scripts/check-order.mjs'], { cwd: dir, stdio: 'pipe' });

  if (dryRun) {
    return { channel: 'beancookie', status: 'dry-run', detail: `validated alphabetical order under "${mapping.beancookieEn}"` };
  }

  runGit(['add', 'README.md', 'README.en.md'], { cwd: dir });
  runGit(['commit', '-m', `docs: add ${meta.repo}`], { cwd: dir });
  runGit(['push', '-f', 'fork', branchName], { cwd: dir, token });
  const prUrl = await openUpstreamPr({
    upstreamFullName: upstream,
    forkFullName,
    defaultBranch,
    branchName,
    title: `docs: add ${meta.repo}`,
    body: `Add [${meta.fullName}](${meta.url}) to \`README.md\` and \`README.en.md\`, verified with \`node scripts/check-order.mjs\`.`,
    token,
  });
  return { channel: 'beancookie', status: 'opened', detail: prUrl };
}

async function promoteToKejixiaoliang(meta, mapping, { en, zh, token, dryRun, tmpRoot }) {
  const upstream = 'kejixiaoliang/awesome-dsh-plugins';
  const existingPr = await findExistingPr(upstream, meta.owner, meta.repo, { state: 'open', token });
  if (existingPr) {
    return { channel: 'kejixiaoliang', status: 'skipped', detail: `open PR already exists: ${existingPr.html_url}` };
  }
  const branchName = `add-${meta.repo.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
  const { forkFullName, defaultBranch } = dryRun
    ? { forkFullName: `${meta.owner}/awesome-dsh-plugins`, defaultBranch: 'main' }
    : await ensureFork(upstream, meta.owner, token);
  const dir = await cloneAndPrepareBranch(upstream, forkFullName, defaultBranch, branchName, tmpRoot, token);

  const pluginsDir = path.join(dir, 'plugins');
  for (const file of fs.readdirSync(pluginsDir)) {
    if (!file.endsWith('.md')) continue;
    if (fs.readFileSync(path.join(pluginsDir, file), 'utf8').toLowerCase().includes(meta.url.toLowerCase())) {
      return { channel: 'kejixiaoliang', status: 'skipped', detail: `already listed in plugins/${file}` };
    }
  }

  const catPath = path.join(pluginsDir, mapping.kejiFile);
  const descEnPath = path.join(dir, 'data', 'descriptions-en.json');
  const rCat = insertIntoKejixiaoliangCategory(fs.readFileSync(catPath, 'utf8'), {
    owner: meta.owner,
    repo: meta.repo,
    zh,
    npm: meta.npm,
  });
  const rEn = upsertKejixiaoliangDescriptionsEn(fs.readFileSync(descEnPath, 'utf8'), meta.fullName, en);
  if (!rCat.changed) {
    return { channel: 'kejixiaoliang', status: 'skipped', detail: `already in plugins/${mapping.kejiFile}` };
  }
  fs.writeFileSync(catPath, rCat.content, 'utf8');
  if (rEn.changed) fs.writeFileSync(descEnPath, rEn.content, 'utf8');

  execFileSync('node', ['scripts/validate.mjs'], { cwd: dir, stdio: 'pipe' });

  if (dryRun) {
    return { channel: 'kejixiaoliang', status: 'dry-run', detail: `validated plugins/${mapping.kejiFile} + data/descriptions-en.json` };
  }

  runGit(['add', `plugins/${mapping.kejiFile}`, 'data/descriptions-en.json'], { cwd: dir });
  runGit(['commit', '-m', `Add ${meta.repo} (${mapping.kejiFile.replace(/\.md$/, '')})`], { cwd: dir });
  runGit(['push', '-f', 'fork', branchName], { cwd: dir, token });
  const prUrl = await openUpstreamPr({
    upstreamFullName: upstream,
    forkFullName,
    defaultBranch,
    branchName,
    title: `Add ${meta.repo} (${mapping.kejiFile.replace(/\.md$/, '')})`,
    body: `Add [${meta.fullName}](${meta.url}) to \`plugins/${mapping.kejiFile}\` and \`data/descriptions-en.json\` (verified with \`node scripts/validate.mjs\`).`,
    token,
  });
  return { channel: 'kejixiaoliang', status: 'opened', detail: prUrl };
}

async function runPromote(opts) {
  const token = getGithubToken();
  const channels = opts.channels === 'all'
    ? ALL_CHANNELS
    : opts.channels.split(/[,\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
  const mapping = resolveCategoryMapping(opts.category);
  const meta = await inspectRepoMetadata(opts.repo, token);
  const en = (opts.enDesc || meta.description || `${meta.repo} plugin for DeepSeek Harness.`).trim();
  const zh = (opts.zhDesc || en).trim();
  const dateStr = new Date().toISOString().slice(0, 10);

  const needsExternalPr = channels.some((c) => ['awesome-dsh-plugin', 'bruc3van', '0xsline', 'beancookie', 'kejixiaoliang'].includes(c));
  const hasCrossRepoToken = process.env.GITHUB_ACTIONS === 'true'
    ? Boolean(process.env.CHANNEL_PR_TOKEN)
    : Boolean(token);
  if (needsExternalPr && !opts.dryRun && !hasCrossRepoToken) {
    throw new Error('CHANNEL_PR_TOKEN (PAT with public_repo scope) is required to open cross-repo PRs in GitHub Actions.');
  }

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bdsh-promote-'));
  const results = [];
  try {
    for (const ch of channels) {
      try {
        if (ch === 'topics') {
          results.push(await ensureTopics(meta, { token, dryRun: opts.dryRun }));
        } else if (ch === 'awesome-dsh-plugin') {
          results.push(await promoteToAwesomeDshPlugin(meta, mapping, { en, zh, token, dryRun: opts.dryRun, tmpRoot }));
        } else if (ch === 'bruc3van') {
          results.push(await promoteToBruc3vanShowcase(meta, { en, zh, token, dryRun: opts.dryRun, tmpRoot, dateStr }));
        } else if (ch === '0xsline') {
          results.push(await promoteToXsline(meta, mapping, { en, zh, token, dryRun: opts.dryRun, tmpRoot }));
        } else if (ch === 'beancookie') {
          results.push(await promoteToBeancookie(meta, mapping, { en, zh, token, dryRun: opts.dryRun, tmpRoot }));
        } else if (ch === 'kejixiaoliang') {
          results.push(await promoteToKejixiaoliang(meta, mapping, { en, zh, token, dryRun: opts.dryRun, tmpRoot }));
        } else if (ch === 'dshmarketplace') {
          if (opts.dryRun) {
            const { indexed } = await listIndexedMarketplaceRepos(meta.owner);
            results.push({
              channel: 'dshmarketplace',
              status: indexed.has(meta.fullName.toLowerCase()) ? 'skipped' : 'dry-run',
              detail: indexed.has(meta.fullName.toLowerCase()) ? 'already indexed' : `would submit ${meta.url}`,
            });
          } else {
            const r = await submitToMarketplace(meta.fullName, { action: 'submit' });
            results.push({
              channel: 'dshmarketplace',
              status: r.ok ? 'submitted' : r.rateLimited ? 'rate-limited' : 'warn',
              detail: r.message,
            });
          }
        } else {
          results.push({ channel: ch, status: 'skipped', detail: 'unknown channel' });
        }
      } catch (err) {
        results.push({ channel: ch, status: 'error', detail: err.message });
      }
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }

  const lines = [
    `## Channel Promotion Report · \`${meta.fullName}\``,
    '',
    `- Mode: \`promote\` (${opts.dryRun ? 'dry-run' : 'live'})`,
    `- Preset: \`${mapping.preset}\` · Stars: ${meta.stars} · npm: ${meta.npm || '(none)'}`,
    '',
    '| Channel | Status | Detail |',
    '| --- | --- | --- |',
    ...results.map((r) => `| \`${r.channel}\` | ${r.status} | ${String(r.detail).replace(/\|/g, '\\|')} |`),
  ];
  writeSummary(lines.join('\n'));
  if (results.some((r) => r.status === 'error')) {
    process.exitCode = 1;
  }
}

async function runPatrol(opts) {
  const token = getGithubToken();
  const prToken = (process.env.CHANNEL_PR_TOKEN || '').trim();
  const tokenCheck = prToken ? await inspectTokenAuth(prToken) : null;
  const hasPrToken = Boolean(prToken && tokenCheck?.valid && tokenCheck?.canCrossRepoPr);
  const owner = opts.owner || DEFAULT_OWNER;
  const dateStr = new Date().toISOString().slice(0, 10);

  const repos = await ghApi(`/users/${owner}/repos?type=owner&per_page=100`, { token });
  const dshRepos = repos
    .filter((r) => !r.private && !r.fork && !r.archived)
    .filter((r) => Array.isArray(r.topics) && r.topics.map((t) => t.toLowerCase()).includes('dsh-plugin'))
    .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));

  let indexedSet = new Set();
  let marketplaceLookupOk = true;
  try {
    const mp = await listIndexedMarketplaceRepos(owner);
    indexedSet = mp.indexed;
  } catch (err) {
    marketplaceLookupOk = false;
    console.warn(`[patrol] dshmarketplace.dev lookup skipped: ${err.message}`);
  }

  // Fetch current bruc3van SHOWCASE.md & READMEs + all DDNdles PRs once
  const bruc3Upstream = 'bruc3van/awesome-dsh-plugin-pro';
  let showcaseText = '';
  for (const f of ['SHOWCASE.md', 'README.md', 'README_EN.md']) {
    try {
      const res = await ghApi(`/repos/${bruc3Upstream}/contents/${f}`, { token });
      if (res?.content) showcaseText += `\n${Buffer.from(res.content, 'base64').toString('utf8')}`;
    } catch {
      // ignore
    }
  }
  const showcaseTextLower = showcaseText.toLowerCase();
  const bruc3Prs = await ghApi(`/repos/${bruc3Upstream}/pulls?state=all&per_page=100`, { token });
  const ownBruc3Prs = bruc3Prs.filter((p) => p?.user?.login?.toLowerCase() === owner.toLowerCase());

  const auditRows = [];
  const actions = [];
  let showcasePrOpened = 0;
  let marketplacePings = 0;
  let marketplaceRateLimited = false;

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bdsh-patrol-'));
  try {
    for (const r of dshRepos) {
      const fullName = r.full_name;
      const url = r.html_url;
      const stars = Number(r.stargazers_count || 0);
      const hasDesc = Boolean(r.description && r.description.trim());
      const inMarketplace = indexedSet.has(fullName.toLowerCase());
      const inShowcase = showcaseTextLower.includes(url.toLowerCase());
      const priorPr = ownBruc3Prs.find((p) =>
        `${p.title || ''}\n${p.body || ''}\n${p.head?.ref || ''}`.toLowerCase().includes(r.name.toLowerCase()),
      );

      let showcaseState = inShowcase ? 'listed' : priorPr ? `PR #${priorPr.number} (${priorPr.state})` : stars > 10 ? 'eligible!' : `${stars}/11★`;

      if (!inShowcase && !priorPr && stars > 10 && hasDesc && showcasePrOpened < 1) {
        if (opts.dryRun || !hasPrToken) {
          actions.push({
            repo: fullName,
            action: 'bruc3van SHOWCASE.md',
            result: opts.dryRun ? 'dry-run (eligible)' : 'needs CHANNEL_PR_TOKEN secret to auto-open PR',
          });
        } else {
          const meta = await inspectRepoMetadata(fullName, token);
          const prRes = await promoteToBruc3vanShowcase(meta, {
            en: meta.description,
            zh: meta.description,
            token,
            dryRun: false,
            tmpRoot,
            dateStr,
          });
          actions.push({ repo: fullName, action: 'bruc3van SHOWCASE.md', result: `${prRes.status}: ${prRes.detail}` });
          if (prRes.status === 'opened') {
            showcasePrOpened += 1;
            showcaseState = 'opened now';
          }
        }
      }

      // Gently nudge up to 2 unindexed repos per daily patrol to dshmarketplace.dev
      if (marketplaceLookupOk && !inMarketplace && !marketplaceRateLimited && marketplacePings < 2) {
        if (opts.dryRun) {
          actions.push({ repo: fullName, action: 'dshmarketplace.dev', result: 'dry-run (unindexed)' });
          marketplacePings += 1;
        } else {
          const mpRes = await submitToMarketplace(fullName, { action: 'submit' });
          marketplacePings += 1;
          actions.push({
            repo: fullName,
            action: 'dshmarketplace.dev',
            result: mpRes.ok ? mpRes.message : mpRes.rateLimited ? `rate-limited (${mpRes.message})` : mpRes.message,
          });
          if (mpRes.rateLimited || mpRes.timedOut) marketplaceRateLimited = true;
        }
      }

      auditRows.push(
        `| [${r.name}](${url}) | ${stars} | ${hasDesc ? 'OK' : 'MISSING'} | ${!marketplaceLookupOk ? 'unavailable' : inMarketplace ? 'indexed' : 'pending'} | ${showcaseState} |`,
      );
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }

  const tokenStatusLabel = !prToken
    ? 'not set (read-only audit)'
    : tokenCheck?.valid && tokenCheck?.canCrossRepoPr
      ? `verified · ${tokenCheck.detail}`
      : `invalid or missing public_repo scope (${tokenCheck?.detail || 'unknown'})`;

  const summary = [
    `## DSH Plugin Channel Patrol · ${dateStr}`,
    '',
    `- Scanned public \`dsh-plugin\` repos under \`${owner}\`: **${dshRepos.length}**`,
    `- Indexed on \`dshmarketplace.dev\`: **${marketplaceLookupOk ? indexedSet.size : 'unavailable (timeout/error)'}**`,
    `- Cross-repo PR token (\`CHANNEL_PR_TOKEN\`): **${tokenStatusLabel}**`,
    '',
    ...(actions.length > 0
      ? [
          '### Actions Taken',
          '',
          '| Repo | Channel | Result |',
          '| --- | --- | --- |',
          ...actions.map((a) => `| \`${a.repo}\` | ${a.action} | ${String(a.result).replace(/\|/g, '\\|')} |`),
          '',
        ]
      : ['### Actions Taken', '', '_No new eligible showcase PRs or marketplace pings needed._', '']),
    '### Repository Discovery Audit',
    '',
    '| Repo | Stars | Description | dshmarketplace.dev | bruc3van SHOWCASE |',
    '| --- | ---: | --- | --- | --- |',
    ...auditRows,
  ].join('\n');

  writeSummary(summary);
}

function writeSummary(markdown) {
  console.log(markdown);
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) {
    fs.appendFileSync(summaryFile, `${markdown}\n`, 'utf8');
  }
}

function parseCliArgs(argv) {
  const mode = argv[0] && !argv[0].startsWith('-') ? argv[0] : 'patrol';
  const opts = {
    mode,
    owner: DEFAULT_OWNER,
    repo: '',
    category: 'tools',
    channels: 'all',
    enDesc: '',
    zhDesc: '',
    dryRun: false,
  };
  for (let i = argv[0] && !argv[0].startsWith('-') ? 1 : 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--owner' && argv[i + 1]) opts.owner = argv[++i];
    else if (arg === '--repo' && argv[i + 1]) opts.repo = argv[++i];
    else if (arg === '--category' && argv[i + 1]) opts.category = argv[++i];
    else if (arg === '--channels' && argv[i + 1]) opts.channels = argv[++i];
    else if (arg === '--en' && argv[i + 1]) opts.enDesc = argv[++i];
    else if (arg === '--zh' && argv[i + 1]) opts.zhDesc = argv[++i];
    else throw new Error(`Unknown option: ${arg}`);
  }
  return opts;
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.mode === 'patrol') {
    await runPatrol(opts);
  } else if (opts.mode === 'promote') {
    if (!opts.repo) throw new Error('promote mode requires --repo <owner/repo>');
    await runPromote(opts);
  } else {
    throw new Error(`Unknown mode "${opts.mode}". Expected "patrol" or "promote".`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`[promote-channels] ${err.message}`);
    process.exit(1);
  });
}
