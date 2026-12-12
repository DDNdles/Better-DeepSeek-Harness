import type { CompletedTaskInfo, NotificationPayload } from './types.js';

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
  const baseTitle = zh ? '任务已完成' : 'Task Completed';
  const title = sanitizeText(project ? `${baseTitle} · ${project}` : baseTitle, MAX_TITLE_CHARS);

  const duration = formatDuration(info.elapsedMs, zh);
  const snippet = sanitizeText(info.assistantText, MAX_BODY_CHARS - duration.length - 4);
  const body = snippet
    ? sanitizeText(`${snippet} · ${duration}`, MAX_BODY_CHARS)
    : sanitizeText(
        zh ? `DeepSeek Harness 会话已完成（${duration}）` : `DeepSeek Harness session finished (${duration})`,
        MAX_BODY_CHARS,
      );

  return { title, body, sound };
}

export function buildTestNotification(sound: boolean, locale?: string): NotificationPayload {
  const zh = isChineseLocale(locale);
  return {
    title: zh ? 'DeepSeek Harness · 通知已就绪' : 'DeepSeek Harness · Notifications Ready',
    body: zh
      ? '任务完成后将通过系统桌面通知提醒您。'
      : 'You will receive a desktop alert whenever a task completes.',
    sound,
  };
}
