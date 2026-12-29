const REDACTED = '[REDACTED_SECRET]';

const SECRET_PATTERNS: ReadonlyArray<readonly [RegExp, string]> = [
  // PEM / private key blocks
  [/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g, REDACTED],
  // Authorization headers & bearer tokens
  [/(Authorization\s*:\s*Bearer\s+)[^\s"'`]+/gi, `$1${REDACTED}`],
  [/\b(Bearer\s+)[A-Za-z0-9._\-]{20,}\b/g, `$1${REDACTED}`],
  // Known token prefixes (OpenAI, GitHub, npm, Anthropic, Slack, AWS, Google)
  [/\b(?:sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|npm_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{16,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})\b/g, REDACTED],
  // Query params holding secrets/tokens
  [/([?&](?:token|access_token|api_key|apikey|key|secret|password|sig|signature|auth)=)[^&#\s"'`]+/gi, `$1${REDACTED}`],
  // Key-value assignments like password=..., api_key: "..."
  [/(\b(?:password|passwd|pwd|secret|api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret)\b\s*[:=]\s*["']?)[^\s"'`,;&]{6,}(["']?)/gi, `$1${REDACTED}$2`],
];

export function redactSecrets(input: string): string {
  if (!input) return '';
  let out = input;
  for (const [pattern, replacement] of SECRET_PATTERNS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function compactWhitespace(input: string): string {
  return input.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

export function clipText(input: string, maxChars: number): string {
  const clean = compactWhitespace(redactSecrets(input));
  if (clean.length <= maxChars) return clean;
  if (maxChars <= 3) return clean.slice(0, maxChars);
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

export function sanitizeSlug(input: string, fallback: string): string {
  const normalized = input
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return normalized || fallback;
}
