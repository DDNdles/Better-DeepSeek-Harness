import { MODULE_BY_ID, type ModuleId } from '@bdsh/shared';
import pkg from '../../package.json' with { type: 'json' };
import type { ControlStatusResponse } from './rpc.js';

export const FEEDBACK_REPO = 'DDNdles/Better-DeepSeek-Harness';
export const FEEDBACK_NEW_ISSUE_BASE = `https://github.com/${FEEDBACK_REPO}/issues/new`;

export type FeedbackKind = 'bug' | 'enhancement' | 'question';

export const FEEDBACK_KINDS: readonly FeedbackKind[] = ['bug', 'enhancement', 'question'];

const KIND_LABELS: Record<FeedbackKind, string> = {
  bug: 'bug',
  enhancement: 'enhancement',
  question: 'question',
};

const KIND_TITLE_PREFIX: Record<FeedbackKind, string> = {
  bug: '[Bug]',
  enhancement: '[Feature]',
  question: '[Question]',
};

export interface FeedbackDraftInput {
  readonly kind: FeedbackKind;
  readonly moduleId?: ModuleId | 'all';
  readonly officialCategory?: string;
  readonly title?: string;
  readonly details: string;
  readonly includeDiagnostics?: boolean;
  readonly status?: ControlStatusResponse | null;
}

export interface FeedbackDraft {
  readonly title: string;
  readonly labels: string;
  readonly body: string;
  readonly url: string;
  readonly truncated: boolean;
}

const MAX_URL_LENGTH = 6000;
const TRUNCATION_NOTE = '\n\n_(Truncated for URL length — click "Copy Markdown" in DSH to paste full details.)_';

function summarizeTitle(input: FeedbackDraftInput): string {
  const custom = input.title?.trim();
  const prefix = KIND_TITLE_PREFIX[input.kind];
  const scope =
    input.moduleId && input.moduleId !== 'all' && input.moduleId in MODULE_BY_ID
      ? `[${input.moduleId}]`
      : '';
  const head = `${prefix}${scope}`;

  if (custom) {
    return custom.startsWith('[') ? custom.slice(0, 120) : `${head} ${custom}`.slice(0, 120);
  }

  const firstLine = input.details
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  if (firstLine) {
    const clipped = firstLine.length > 72 ? `${firstLine.slice(0, 72)}...` : firstLine;
    return `${head} ${clipped}`;
  }

  if (input.officialCategory?.trim()) {
    return `${head} ${input.officialCategory.trim()}`;
  }

  return `${head} Feedback from DeepSeek Harness`;
}

function buildDiagnosticsMarkdown(status?: ControlStatusResponse | null): string {
  const version = status?.diagnostics?.version ?? (typeof pkg.version === 'string' ? pkg.version : 'unknown');
  const lines: string[] = [
    '<details>',
    '<summary>Better DSH Diagnostics</summary>',
    '',
    `- **Better DSH**: \`v${version}\``,
  ];

  if (status?.diagnostics) {
    lines.push(
      `- **Host Runtime**: \`${status.diagnostics.platform}/${status.diagnostics.arch}\` · Node \`${status.diagnostics.nodeVersion}\``,
    );
  } else if (typeof navigator !== 'undefined' && navigator.userAgent) {
    lines.push(`- **Client**: \`${navigator.userAgent.slice(0, 140)}\``);
  }

  if (typeof status?.loaderManaged === 'boolean') {
    lines.push(`- **Loader Mode**: \`${status.loaderManaged ? 'dsh-loader-managed' : 'standalone'}\``);
  }

  if (status?.modules?.length) {
    let active = 0;
    let disabled = 0;
    let conflict = 0;
    let errored = 0;
    const notable: string[] = [];

    for (const mod of status.modules) {
      if (mod.status === 'active') {
        active += 1;
      } else if (mod.status === 'error') {
        errored += 1;
        notable.push(`  - \`${mod.id}\` (error): ${mod.message ?? 'unknown error'}`);
      } else if (mod.status === 'conflict') {
        conflict += 1;
        notable.push(`  - \`${mod.id}\` (conflict): ${mod.message ?? mod.legacyPackageName}`);
      } else {
        disabled += 1;
        notable.push(`  - \`${mod.id}\` (${mod.status})`);
      }
    }

    lines.push(
      `- **Modules (${status.modules.length})**: ${active} active · ${disabled} off · ${conflict} conflict · ${errored} error`,
    );
    if (status.legacyConflicts.length > 0) {
      lines.push(`- **Legacy Conflicts**: ${status.legacyConflicts.map((c) => `\`${c}\``).join(', ')}`);
    }
    if (notable.length > 0) {
      lines.push('- **Non-active Modules**:');
      lines.push(...notable.slice(0, 24));
    }
  }

  lines.push('', '</details>');
  return lines.join('\n');
}

export function buildFeedbackDraft(input: FeedbackDraftInput): FeedbackDraft {
  const title = summarizeTitle(input);
  const labels = KIND_LABELS[input.kind];

  const metaLines: string[] = [
    `- **Type**: \`${input.kind}\``,
    `- **Module**: ${
      input.moduleId && input.moduleId !== 'all' && input.moduleId in MODULE_BY_ID
        ? `\`${input.moduleId}\` (\`${MODULE_BY_ID[input.moduleId].legacyPackageName}\`)`
        : '`General / Suite`'
    }`,
  ];
  if (input.officialCategory?.trim()) {
    metaLines.push(`- **DSH Category**: ${input.officialCategory.trim()}`);
  }

  const sections: string[] = [
    '### Feedback',
    '',
    input.details.trim() || '_Please describe the issue or suggestion here._',
    '',
    '### Context',
    '',
    ...metaLines,
  ];

  if (input.includeDiagnostics !== false) {
    sections.push('', buildDiagnosticsMarkdown(input.status));
  }

  const fullBody = sections.join('\n');
  const buildUrl = (bodyText: string): string => {
    const params = new URLSearchParams();
    params.set('title', title);
    params.set('labels', labels);
    params.set('body', bodyText);
    return `${FEEDBACK_NEW_ISSUE_BASE}?${params.toString()}`;
  };

  let url = buildUrl(fullBody);
  let truncated = false;

  if (url.length > MAX_URL_LENGTH) {
    truncated = true;
    let low = 0;
    let high = fullBody.length;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      const candidate = buildUrl(fullBody.slice(0, mid) + TRUNCATION_NOTE);
      if (candidate.length <= MAX_URL_LENGTH) {
        low = mid;
      } else {
        high = mid - 1;
      }
    }
    url = buildUrl(fullBody.slice(0, low) + TRUNCATION_NOTE);
  }

  return { title, labels, body: fullBody, url, truncated };
}

export function openGitHubIssue(url: string): boolean {
  if (typeof window === 'undefined' || typeof window.open !== 'function') {
    return false;
  }
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  return win !== null;
}

export async function copyMarkdownToClipboard(markdown: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(markdown);
      return true;
    } catch {
      // fall through to execCommand fallback
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const el = document.createElement('textarea');
    el.value = markdown;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
    el.remove();
    return ok;
  } catch {
    return false;
  }
}

export interface OfficialDialogParts {
  readonly dialog: HTMLElement;
  readonly content: HTMLElement;
  readonly body: HTMLElement;
  readonly footer: HTMLElement | null;
}

/**
 * Identifies DSH's built-in FeedbackDialog modal (`@deepseek-ai/dsh-client-ui-message-feedback`)
 * without relying on hashed CSS module class names or a single locale string.
 */
export function isOfficialFeedbackDialog(el: unknown): el is HTMLElement {
  if (!el || typeof el !== 'object') return false;
  const node = el as Element;
  if (typeof node.getAttribute !== 'function' || typeof node.querySelector !== 'function') {
    return false;
  }
  if (node.getAttribute('role') !== 'dialog' || node.getAttribute('aria-modal') !== 'true') {
    return false;
  }
  const textarea = node.querySelector('textarea');
  if (!textarea) return false;
  const groups = node.querySelectorAll('[role="group"]');
  for (const group of groups) {
    if (group.closest?.('[data-bdsh-feedback-portal]')) continue;
    if (group.querySelectorAll('button[aria-pressed]').length >= 5) {
      return true;
    }
  }
  return false;
}

export function findOfficialFeedbackDialog(root: ParentNode = document): HTMLElement | null {
  const dialogs = root.querySelectorAll('[role="dialog"][aria-modal="true"]');
  for (const dialog of dialogs) {
    if (isOfficialFeedbackDialog(dialog)) {
      return dialog;
    }
  }
  return null;
}

/**
 * Resolves the structural containers of DSH's Modal (`content`, `body`, `footer`)
 * without depending on hashed CSS module class names.
 */
export function locateOfficialDialogParts(dialog: HTMLElement): OfficialDialogParts | null {
  const groups = dialog.querySelectorAll('[role="group"]');
  let officialGroup: Element | null = null;
  for (const group of groups) {
    if (group.closest?.('[data-bdsh-feedback-portal]')) continue;
    if (group.querySelectorAll('button[aria-pressed]').length >= 5) {
      officialGroup = group;
      break;
    }
  }
  if (!officialGroup) return null;

  const body = officialGroup.parentElement;
  const content = body?.parentElement;
  if (!body || !content || content === dialog) return null;

  const dialogChildren = Array.from(dialog.children);
  const footerCandidate = dialogChildren.find(
    (child) => child !== content && !child.hasAttribute('data-bdsh-feedback-portal'),
  );
  const footer =
    footerCandidate && typeof (footerCandidate as HTMLElement).style !== 'undefined'
      ? (footerCandidate as HTMLElement)
      : null;

  return { dialog, content, body, footer };
}

export function readOfficialFeedbackDraft(scope: ParentNode): {
  readonly category: string;
  readonly details: string;
} {
  const activeChip = scope.querySelector('[role="group"] button[aria-pressed="true"]');
  const category = activeChip?.textContent?.trim() ?? '';
  const textarea = scope.querySelector('textarea') as { value?: unknown } | null;
  const details = typeof textarea?.value === 'string' ? textarea.value : '';
  return { category, details };
}
