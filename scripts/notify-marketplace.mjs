import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_BASE_URL = 'https://dshmarketplace.dev';
const USER_AGENT = 'better-deepseek-harness-ci/1.0 (+https://github.com/DDNdles/Better-DeepSeek-Harness)';

export function normalizeRepoSpec(input, defaultOwner = 'DDNdles') {
  const cleaned = String(input || '')
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  if (!cleaned) {
    throw new Error('Repository name or URL is required');
  }
  const parts = cleaned.split('/');
  if (parts.length === 1) {
    return {
      owner: defaultOwner,
      repo: parts[0],
      fullName: `${defaultOwner}/${parts[0]}`,
      url: `https://github.com/${defaultOwner}/${parts[0]}`,
    };
  }
  if (parts.length === 2 && parts[0] && parts[1]) {
    return {
      owner: parts[0],
      repo: parts[1],
      fullName: `${parts[0]}/${parts[1]}`,
      url: `https://github.com/${parts[0]}/${parts[1]}`,
    };
  }
  throw new Error(`Invalid GitHub repository spec: "${input}"`);
}

export async function listIndexedMarketplaceRepos(
  owner,
  { baseUrl = DEFAULT_BASE_URL, fetchImpl = fetch, timeoutMs = 15_000 } = {},
) {
  const url = `${baseUrl}/api/v1/plugins?q=${encodeURIComponent(owner)}`;
  const res = await fetchImpl(url, {
    headers: { 'user-agent': USER_AGENT, accept: 'application/json' },
    signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(timeoutMs) : undefined,
  });
  if (!res.ok) {
    throw new Error(`GET ${url} failed with HTTP ${res.status}`);
  }
  const data = await res.json();
  const results = Array.isArray(data?.results) ? data.results : [];
  const indexed = new Set();
  for (const item of results) {
    const full = item?.fullName || (item?.owner && item?.repo ? `${item.owner}/${item.repo}` : '');
    if (full) indexed.add(full.toLowerCase());
  }
  return { total: Number(data?.total ?? results.length), indexed, results };
}

export async function submitToMarketplace(
  repoSpec,
  { action = 'submit', note = '', email = '', baseUrl = DEFAULT_BASE_URL, fetchImpl = fetch, timeoutMs = 20_000 } = {},
) {
  const { fullName, url } = normalizeRepoSpec(repoSpec);
  const endpoint = `${baseUrl}/api/v1/submissions`;
  let res;
  try {
    res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': USER_AGENT,
        accept: 'application/json',
      },
      body: JSON.stringify({ action, url, note, email }),
      signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(timeoutMs) : undefined,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const timedOut = err?.name === 'TimeoutError' || /timeout|aborted/i.test(msg);
    return {
      fullName,
      url,
      ok: false,
      status: 0,
      duplicate: false,
      rateLimited: false,
      timedOut,
      message: timedOut ? `timeout after ${timeoutMs}ms` : msg,
    };
  }
  let payload = {};
  try {
    payload = await res.json();
  } catch {
    payload = {};
  }
  const errMsg = typeof payload?.error === 'string' ? payload.error : '';
  const rateLimited = res.status === 429 || /rate[- ]?limit/i.test(errMsg);
  if (res.ok) {
    return {
      fullName,
      url,
      ok: true,
      status: res.status,
      duplicate: Boolean(payload?.duplicate),
      rateLimited: false,
      timedOut: false,
      message: payload?.duplicate ? 'already submitted' : 'submitted',
    };
  }
  return {
    fullName,
    url,
    ok: false,
    status: res.status,
    duplicate: /already/i.test(errMsg),
    rateLimited,
    timedOut: false,
    message: errMsg || `HTTP ${res.status}`,
  };
}

function parseArgs(argv) {
  const repos = [];
  let action = 'submit';
  let checkFirst = true;
  let soft = false;
  let json = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--inspect') action = 'inspect';
    else if (arg === '--no-check') checkFirst = false;
    else if (arg === '--soft') soft = true;
    else if (arg === '--json') json = true;
    else if (arg === '--repo' && argv[i + 1]) {
      repos.push(argv[i + 1]);
      i += 1;
    } else if (!arg.startsWith('-')) {
      repos.push(arg);
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  if (repos.length === 0) {
    repos.push('DDNdles/Better-DeepSeek-Harness');
  }
  return { repos, action, checkFirst, soft, json };
}

async function main() {
  const { repos, action, checkFirst, soft, json } = parseArgs(process.argv.slice(2));
  const specs = repos.map((r) => normalizeRepoSpec(r));
  const indexedByOwner = new Map();

  if (checkFirst) {
    const owners = [...new Set(specs.map((s) => s.owner))];
    for (const owner of owners) {
      try {
        const res = await listIndexedMarketplaceRepos(owner);
        indexedByOwner.set(owner.toLowerCase(), res.indexed);
      } catch (err) {
        console.warn(`[dshmarketplace] Could not pre-check ${owner}: ${err.message}`);
      }
    }
  }

  const outcomes = [];
  for (const spec of specs) {
    const indexedSet = indexedByOwner.get(spec.owner.toLowerCase());
    if (indexedSet?.has(spec.fullName.toLowerCase())) {
      outcomes.push({
        fullName: spec.fullName,
        url: spec.url,
        ok: true,
        skipped: true,
        rateLimited: false,
        message: 'already indexed',
      });
      continue;
    }
    const result = await submitToMarketplace(spec.fullName, { action });
    outcomes.push(result);
    if (result.rateLimited) {
      break;
    }
  }

  if (json) {
    console.log(JSON.stringify(outcomes, null, 2));
  } else {
    for (const item of outcomes) {
      const tag = item.skipped ? 'SKIP' : item.ok ? 'OK' : item.rateLimited ? 'RATE_LIMIT' : 'WARN';
      console.log(`[dshmarketplace] ${tag} ${item.fullName}: ${item.message}`);
    }
  }

  const hardFailure = outcomes.some((o) => !o.ok && !o.rateLimited && !o.duplicate);
  if (hardFailure && !soft) {
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`[dshmarketplace] ${err.message}`);
    process.exit(process.argv.includes('--soft') ? 0 : 1);
  });
}
