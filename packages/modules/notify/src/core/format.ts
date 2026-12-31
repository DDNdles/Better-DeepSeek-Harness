import type { ChoiceRequestInfo, CompletedTaskInfo, NotificationPayload } from './types.js';

export const MAX_TITLE_CHARS = 80;
export const MAX_BODY_CHARS = 180;

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  const cleaned = value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, Math.max(1, maxLength - 1)).trimEnd()}…`;
}

export function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function isChineseLocale(locale?: string): boolean {
  const candidate =
    (typeof locale === 'string' && locale.trim()) ||
    (typeof process !== 'undefined' && (process.env.LC_ALL || process.env.LANG)) ||
    Intl.DateTimeFormat().resolvedOptions().locale ||
    '';
  return candidate.toLowerCase().startsWith('zh');
}

export function extractProjectName(cwd?: string): string {
  if (typeof cwd !== 'string') return '';
  const trimmed = cwd.trim().replace(/[\\/]+$/, '');
  if (!trimmed) return '';
  const parts = trimmed.split(/[\\/]/).filter(Boolean);
  const last = parts[parts.length - 1] ?? '';
  if (!last || /^[A-Za-z]:$/.test(last)) return '';
  return sanitizeText(last, 40);
}

export function formatDuration(elapsedMs: number, zh: boolean): string {
  const safeMs = Number.isFinite(elapsedMs) && elapsedMs > 0 ? elapsedMs : 0;
  const totalSeconds = Math.round(safeMs / 1000);
  if (totalSeconds < 1) return zh ? '不到 1 秒' : '< 1s';
  if (totalSeconds < 60) return zh ? `${totalSeconds} 秒` : `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) {
    if (seconds === 0) return zh ? `${minutes} 分` : `${minutes}m`;
    return zh ? `${minutes} 分 ${seconds} 秒` : `${minutes}m ${seconds}s`;
  }
  const hours = Math.floor(minutes / 60);
  const remMinutes = minutes % 60;
  if (remMinutes === 0) return zh ? `${hours} 小时` : `${hours}h`;
  return zh ? `${hours} 小时 ${remMinutes} 分` : `${hours}h ${remMinutes}m`;
}

export function extractVisibleText(blocks: unknown, limit = 240): string {
  if (!Array.isArray(blocks)) return '';
  const parts: string[] = [];
  let remaining = limit;
  for (const block of blocks) {
    if (!block || typeof block !== 'object') continue;
    const record = block as Record<string, unknown>;
    if (record.type !== 'text' || typeof record.text !== 'string') continue;
    const part = sanitizeText(record.text, remaining);
    if (!part) continue;
    parts.push(part);
    remaining -= part.length + 1;
    if (remaining < 12) break;
  }
  return sanitizeText(parts.join(' '), limit);
}

export function buildCompletionNotification(
  info: CompletedTaskInfo,
  sound: boolean,
): NotificationPayload {
  const zh = isChineseLocale(info.locale);
  const project = extractProjectName(info.cwd);
  const baseTitle = zh ? '任务已全部完成' : 'All Tasks Completed';
  const title = sanitizeText(project ? `${baseTitle} · ${project}` : baseTitle, MAX_TITLE_CHARS);

  const duration = formatDuration(info.elapsedMs, zh);
  const snippet = sanitizeText(info.assistantText, MAX_BODY_CHARS - duration.length - 4);
  const body = snippet
    ? sanitizeText(`${snippet} · ${duration}`, MAX_BODY_CHARS)
    : sanitizeText(
        zh
          ? `DeepSeek Harness 会话已全部完成（${duration}）`
          : `DeepSeek Harness session completed (${duration})`,
        MAX_BODY_CHARS,
      );

  return { title, body, sound };
}

export function buildChoiceNotification(
  info: ChoiceRequestInfo,
  sound: boolean,
): NotificationPayload {
  const zh = isChineseLocale(info.locale);
  const project = extractProjectName(info.cwd);
  const baseTitle = zh ? '需要您的选择' : 'Action Needed';
  const title = sanitizeText(project ? `${baseTitle} · ${project}` : baseTitle, MAX_TITLE_CHARS);

  const toolName = sanitizeText(info.toolName, 48);
  const summary = sanitizeText(info.summary, MAX_BODY_CHARS);
  const count =
    typeof info.questionCount === 'number' && info.questionCount > 1
      ? Math.floor(info.questionCount)
      : 0;

  let rawBody: string;
  switch (info.kind) {
    case 'approval':
      if (toolName && summary) {
        rawBody = zh
          ? `请确认操作：${toolName}（${summary}）`
          : `Confirm action: ${toolName} (${summary})`;
      } else if (toolName) {
        rawBody = zh ? `请确认工具操作：${toolName}` : `Confirm tool action: ${toolName}`;
      } else if (summary) {
        rawBody = zh ? `请确认操作：${summary}` : `Confirm action: ${summary}`;
      } else {
        rawBody = zh ? '有一个操作正等待您的确认。' : 'An action is waiting for your approval.';
      }
      break;
    case 'plan-review':
      rawBody = summary
        ? zh
          ? `计划方案等待您确认：${summary}`
          : `Plan awaiting your confirmation: ${summary}`
        : zh
          ? '计划方案正等待您的确认。'
          : 'A plan is waiting for your confirmation.';
      break;
    case 'question':
      if (summary && count > 1) {
        rawBody = zh ? `${summary}（共 ${count} 项）` : `${summary} (${count} questions)`;
      } else if (summary) {
        rawBody = summary;
      } else if (count > 1) {
        rawBody = zh
          ? `有 ${count} 个问题正等待您选择。`
          : `${count} questions are waiting for your choice.`;
      } else {
        rawBody = zh ? '模型正在等待您的选择。' : 'DeepSeek Harness is waiting for your choice.';
      }
      break;
    case 'run-request':
      rawBody = summary
        ? zh
          ? `插件运行确认：${summary}`
          : `Confirm plugin run: ${summary}`
        : zh
          ? '有一个动态插件正等待您确认运行。'
          : 'A dynamic plugin is waiting for your confirmation.';
      break;
    case 'pause':
    default:
      rawBody = summary
        ? summary
        : zh
          ? '当前会话正在等待您的选择或确认。'
          : 'Current session is waiting for your decision.';
      break;
  }

  return {
    title,
    body: sanitizeText(rawBody, MAX_BODY_CHARS),
    sound,
  };
}

export function buildTestNotification(sound: boolean, locale?: string): NotificationPayload {
  const zh = isChineseLocale(locale);
  return {
    title: zh ? 'DeepSeek Harness · 通知已就绪' : 'DeepSeek Harness · Notifications Ready',
    body: zh
      ? '应用在后台时，需要您选择或任务全部完成将发送系统桌面通知。'
      : 'You will receive a desktop alert in the background when a choice is needed or all tasks complete.',
    sound,
  };
}
