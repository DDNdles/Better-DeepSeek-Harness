import { spawn } from 'node:child_process';
import { escapeXml, MAX_BODY_CHARS, MAX_TITLE_CHARS, sanitizeText } from './format.js';
import type { NotificationPayload, NotifyChannel, NotifyResult } from './types.js';

export const WINDOWS_DSH_AUMID = 'electron.app.DeepSeek Harness';
export const WINDOWS_FALLBACK_AUMID =
  '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe';

export interface PlatformCommand {
  channel: NotifyChannel;
  command: string;
  args: string[];
}

export interface SendNotificationOptions {
  platform?: NodeJS.Platform;
  timeoutMs?: number;
}

export function buildWindowsToastScript(payload: NotificationPayload): string {
  const title = escapeXml(sanitizeText(payload.title, MAX_TITLE_CHARS) || 'DeepSeek Harness');
  const body = escapeXml(sanitizeText(payload.body, MAX_BODY_CHARS) || 'Task completed');
  const audioNode = payload.sound ? '' : '<audio silent="true"/>';
  const toastXml =
    `<toast><visual><binding template="ToastGeneric"><text>${title}</text><text>${body}</text></binding></visual>${audioNode}</toast>`;
  const psLiteral = toastXml.replaceAll("'", "''");
  return [
    "$ErrorActionPreference = 'Stop'",
    '[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null',
    '[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null',
    '$xml = New-Object Windows.Data.Xml.Dom.XmlDocument',
    `$xml.LoadXml('${psLiteral}')`,
    '$toast = [Windows.UI.Notifications.ToastNotification]::new($xml)',
    'try {',
    `  [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('${WINDOWS_DSH_AUMID}').Show($toast)`,
    '} catch {',
    `  [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('${WINDOWS_FALLBACK_AUMID}').Show($toast)`,
    '}',
  ].join('\n');
}

export function buildPlatformCommand(
  payload: NotificationPayload,
  platform: NodeJS.Platform = process.platform,
): PlatformCommand | null {
  const title = sanitizeText(payload.title, MAX_TITLE_CHARS) || 'DeepSeek Harness';
  const body = sanitizeText(payload.body, MAX_BODY_CHARS) || 'Task completed';
  const normalized: NotificationPayload = { title, body, sound: payload.sound === true };

  if (platform === 'win32') {
    const script = buildWindowsToastScript(normalized);
    const encoded = Buffer.from(script, 'utf16le').toString('base64');
    return {
      channel: 'windows-toast',
      command: 'powershell.exe',
      args: [
        '-NoProfile',
        '-NonInteractive',
        '-ExecutionPolicy',
        'Bypass',
        '-EncodedCommand',
        encoded,
      ],
    };
  }

  if (platform === 'darwin') {
    const script = normalized.sound
      ? 'on run argv\ndisplay notification (item 1 of argv) with title (item 2 of argv) sound name "Glass"\nend run'
      : 'on run argv\ndisplay notification (item 1 of argv) with title (item 2 of argv)\nend run';
    return {
      channel: 'macos-osascript',
      command: 'osascript',
      args: ['-e', script, '--', normalized.body, normalized.title],
    };
  }

  if (platform === 'linux') {
    return {
      channel: 'linux-notify-send',
      command: 'notify-send',
      args: ['--app-name=DeepSeek Harness', '--', normalized.title, normalized.body],
    };
  }

  return null;
}

export function sendDesktopNotification(
  payload: NotificationPayload,
  options: SendNotificationOptions = {},
): Promise<NotifyResult> {
  const spec = buildPlatformCommand(payload, options.platform ?? process.platform);
  if (!spec) {
    return Promise.resolve({
      ok: false,
      channel: 'unsupported',
      error: `Desktop notifications are not supported on ${options.platform ?? process.platform}.`,
    });
  }

  const timeoutMs = options.timeoutMs ?? 8000;

  return new Promise<NotifyResult>((resolve) => {
    let settled = false;
    let stderr = '';
    const finish = (result: NotifyResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    let child;
    try {
      child = spawn(spec.command, spec.args, {
        shell: false,
        windowsHide: true,
        stdio: ['ignore', 'ignore', 'pipe'],
      });
    } catch (error) {
      finish({
        ok: false,
        channel: spec.channel,
        error: error instanceof Error ? error.message : String(error),
      });
      return;
    }

    const timer = setTimeout(() => {
      try {
        child.kill();
      } catch {
        // Process already exited.
      }
      finish({
        ok: false,
        channel: spec.channel,
        error: `Notification command timed out after ${timeoutMs}ms.`,
      });
    }, timeoutMs);
    if (typeof timer.unref === 'function') timer.unref();

    child.stderr?.on('data', (chunk: Buffer | string) => {
      if (stderr.length < 2048) stderr += String(chunk);
    });

    child.once('error', (error) => {
      finish({
        ok: false,
        channel: spec.channel,
        error: error instanceof Error ? error.message : String(error),
      });
    });

    child.once('close', (code) => {
      if (code === 0) {
        finish({ ok: true, channel: spec.channel });
      } else {
        finish({
          ok: false,
          channel: spec.channel,
          error: stderr.trim() || `${spec.command} exited with code ${code ?? -1}`,
        });
      }
    });
  });
}
