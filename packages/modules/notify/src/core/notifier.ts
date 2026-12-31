import { spawn } from 'node:child_process';
import { probeAppBackgroundState } from './foreground.js';
import { escapeXml, MAX_BODY_CHARS, MAX_TITLE_CHARS, sanitizeText } from './format.js';
import type { BackgroundState, NotificationPayload, NotifyChannel, NotifyResult } from './types.js';

export const WINDOWS_DSH_AUMID = 'electron.app.DeepSeek Harness';
export const WINDOWS_FALLBACK_AUMID =
  '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe';
export const FOREGROUND_SKIP_MARKER = 'DSH_NOTIFY_SKIPPED_FOREGROUND';

export interface PlatformCommand {
  channel: NotifyChannel;
  command: string;
  args: string[];
}

export interface PlatformCommandOptions {
  onlyWhenBackground?: boolean;
}

export interface SendNotificationOptions {
  platform?: NodeJS.Platform;
  timeoutMs?: number;
  onlyWhenBackground?: boolean;
  probeBackground?: () => BackgroundState | Promise<BackgroundState>;
}

const WINDOWS_FOREGROUND_GUARD = [
  'try {',
  "  Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public static class DshNotifyFg { [DllImport(\"user32.dll\")] public static extern IntPtr GetForegroundWindow(); [DllImport(\"user32.dll\")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid); }'",
  '  $hwnd = [DshNotifyFg]::GetForegroundWindow()',
  '  if ($hwnd -ne [IntPtr]::Zero) {',
  '    [uint32]$fgPid = 0',
  '    [void][DshNotifyFg]::GetWindowThreadProcessId($hwnd, [ref]$fgPid)',
  '    if ($fgPid -gt 0) {',
  '      $fgProc = Get-Process -Id $fgPid -ErrorAction SilentlyContinue',
  "      if ($fgProc -and ($fgProc.ProcessName -ieq 'DeepSeek Harness' -or $fgProc.ProcessName -ieq 'deepseek-harness')) {",
  `        Write-Output '${FOREGROUND_SKIP_MARKER}'`,
  '        exit 0',
  '      }',
  '    }',
  '  }',
  '} catch {}',
].join('\n');

export function buildWindowsToastScript(
  payload: NotificationPayload,
  options: PlatformCommandOptions = {},
): string {
  const title = escapeXml(sanitizeText(payload.title, MAX_TITLE_CHARS) || 'DeepSeek Harness');
  const body = escapeXml(sanitizeText(payload.body, MAX_BODY_CHARS) || 'Task completed');
  const audioNode = payload.sound ? '' : '<audio silent="true"/>';
  const toastXml =
    `<toast><visual><binding template="ToastGeneric"><text>${title}</text><text>${body}</text></binding></visual>${audioNode}</toast>`;
  const psLiteral = toastXml.replaceAll("'", "''");
  const lines = ["$ErrorActionPreference = 'Stop'"];
  if (options.onlyWhenBackground) {
    lines.push(WINDOWS_FOREGROUND_GUARD);
  }
  lines.push(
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
  );
  return lines.join('\n');
}

export function buildPlatformCommand(
  payload: NotificationPayload,
  platform: NodeJS.Platform = process.platform,
  options: PlatformCommandOptions = {},
): PlatformCommand | null {
  const title = sanitizeText(payload.title, MAX_TITLE_CHARS) || 'DeepSeek Harness';
  const body = sanitizeText(payload.body, MAX_BODY_CHARS) || 'Task completed';
  const normalized: NotificationPayload = { title, body, sound: payload.sound === true };

  if (platform === 'win32') {
    const script = buildWindowsToastScript(normalized, options);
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
    const notifyLine = normalized.sound
      ? 'display notification (item 1 of argv) with title (item 2 of argv) sound name "Glass"'
      : 'display notification (item 1 of argv) with title (item 2 of argv)';
    const script = options.onlyWhenBackground
      ? [
          'on run argv',
          '  try',
          '    tell application "System Events"',
          '      set frontApp to name of first application process whose frontmost is true',
          '    end tell',
          `    if frontApp is "DeepSeek Harness" then return "${FOREGROUND_SKIP_MARKER}"`,
          '  end try',
          `  ${notifyLine}`,
          'end run',
        ].join('\n')
      : `on run argv\n${notifyLine}\nend run`;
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

function channelForPlatform(platform: NodeJS.Platform): NotifyChannel {
  if (platform === 'win32') return 'windows-toast';
  if (platform === 'darwin') return 'macos-osascript';
  if (platform === 'linux') return 'linux-notify-send';
  return 'unsupported';
}

export async function sendDesktopNotification(
  payload: NotificationPayload,
  options: SendNotificationOptions = {},
): Promise<NotifyResult> {
  const platform = options.platform ?? process.platform;
  const channel = channelForPlatform(platform);
  if (channel === 'unsupported') {
    return {
      ok: false,
      channel: 'unsupported',
      error: `Desktop notifications are not supported on ${platform}.`,
    };
  }

  let inlineBackgroundGuard = false;
  if (options.onlyWhenBackground) {
    const probe = options.probeBackground ?? (() => probeAppBackgroundState(platform));
    const state = await probe();
    if (state === 'foreground') {
      return { ok: true, channel, skipped: 'foreground' };
    }
    if (state === 'unknown') {
      inlineBackgroundGuard = true;
    }
  }

  const spec = buildPlatformCommand(payload, platform, {
    onlyWhenBackground: inlineBackgroundGuard,
  });
  if (!spec) {
    return {
      ok: false,
      channel: 'unsupported',
      error: `Desktop notifications are not supported on ${platform}.`,
    };
  }

  const timeoutMs = options.timeoutMs ?? 8000;

  return new Promise<NotifyResult>((resolve) => {
    let settled = false;
    let stdout = '';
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
        stdio: ['ignore', 'pipe', 'pipe'],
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

    child.stdout?.on('data', (chunk: Buffer | string) => {
      if (stdout.length < 1024) stdout += String(chunk);
    });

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
        if (stdout.includes(FOREGROUND_SKIP_MARKER)) {
          finish({ ok: true, channel: spec.channel, skipped: 'foreground' });
        } else {
          finish({ ok: true, channel: spec.channel });
        }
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
