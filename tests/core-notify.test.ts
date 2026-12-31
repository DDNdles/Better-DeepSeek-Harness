import { describe, expect, test } from 'vitest';
import { isDshProcessName } from '../src/core/foreground.js';
import {
  buildChoiceNotification,
  buildCompletionNotification,
  buildTestNotification,
  escapeXml,
  extractProjectName,
  extractVisibleText,
  formatDuration,
  sanitizeText,
} from '../src/core/format.js';
import {
  buildPlatformCommand,
  buildWindowsToastScript,
  FOREGROUND_SKIP_MARKER,
  sendDesktopNotification,
} from '../src/core/notifier.js';

describe('core formatting & escaping', () => {
  test('sanitizes control characters, collapses whitespace, and truncates cleanly', () => {
    expect(sanitizeText('  hello\x00\n\tworld  ', 40)).toBe('hello world');
    expect(sanitizeText('abcdefghij', 6)).toBe('abcde…');
  });

  test('escapes XML special characters', () => {
    expect(escapeXml(`<a & "b" 'c'>`)).toBe('&lt;a &amp; &quot;b&quot; &apos;c&apos;&gt;');
  });

  test('extracts project folder names for Windows and POSIX paths', () => {
    expect(extractProjectName('C:\\Users\\demo\\Better-DeepSeek-Harness\\')).toBe('Better-DeepSeek-Harness');
    expect(extractProjectName('/home/dev/dsh-notify/')).toBe('dsh-notify');
    expect(extractProjectName('C:\\')).toBe('');
  });

  test('formats durations cleanly in Chinese and English', () => {
    expect(formatDuration(400, true)).toBe('不到 1 秒');
    expect(formatDuration(18_200, true)).toBe('18 秒');
    expect(formatDuration(95_000, false)).toBe('1m 35s');
    expect(formatDuration(3_720_000, false)).toBe('1h 2m');
  });

  test('builds completion, choice, and test notifications', () => {
    const zh = buildCompletionNotification(
      {
        sessionId: 's1',
        turn: 1,
        cwd: 'C:\\work\\my-app',
        assistantText: '已完成重构并通过测试。',
        elapsedMs: 12_000,
        locale: 'zh-CN',
      },
      true,
    );
    expect(zh.title).toBe('任务已全部完成 · my-app');
    expect(zh.body).toBe('已完成重构并通过测试。 · 12 秒');
    expect(zh.sound).toBe(true);

    const fallbackEn = buildCompletionNotification(
      {
        sessionId: 's2',
        turn: 2,
        elapsedMs: 5_000,
        locale: 'en-US',
      },
      false,
    );
    expect(fallbackEn.title).toBe('All Tasks Completed');
    expect(fallbackEn.body).toBe('DeepSeek Harness session completed (5s)');
    expect(fallbackEn.sound).toBe(false);

    const approvalZh = buildChoiceNotification(
      {
        sessionId: 's1',
        kind: 'approval',
        cwd: 'C:\\work\\my-app',
        toolName: 'bash',
        summary: 'npm publish',
        locale: 'zh-CN',
      },
      true,
    );
    expect(approvalZh.title).toBe('需要您的选择 · my-app');
    expect(approvalZh.body).toBe('请确认操作：bash（npm publish）');

    const questionEn = buildChoiceNotification(
      {
        sessionId: 's1',
        kind: 'question',
        cwd: '/repo/demo',
        summary: 'Pick a deployment target',
        questionCount: 2,
        locale: 'en-US',
      },
      true,
    );
    expect(questionEn.title).toBe('Action Needed · demo');
    expect(questionEn.body).toBe('Pick a deployment target (2 questions)');

    const planZh = buildChoiceNotification(
      {
        sessionId: 's1',
        kind: 'plan-review',
        summary: '重构路由层',
        locale: 'zh-CN',
      },
      false,
    );
    expect(planZh.title).toBe('需要您的选择');
    expect(planZh.body).toBe('计划方案等待您确认：重构路由层');
    expect(planZh.sound).toBe(false);

    expect(extractVisibleText([{ type: 'thinking', text: 'skip' }, { type: 'text', text: 'Done!' }])).toBe('Done!');
    expect(buildTestNotification(true, 'en-US').title).toContain('Notifications Ready');
  });
});

describe('foreground process matching & platform command builder', () => {
  test('matches only real DeepSeek Harness process names, not editors with repo titles', () => {
    expect(isDshProcessName('C:\\Program Files\\DeepSeek Harness\\DeepSeek Harness.exe')).toBe(true);
    expect(isDshProcessName('DeepSeek Harness')).toBe(true);
    expect(isDshProcessName('deepseek-harness')).toBe(true);
    expect(isDshProcessName('C:\\Program Files\\Microsoft VS Code\\Code.exe')).toBe(false);
    expect(isDshProcessName('Antigravity.exe')).toBe(false);
    expect(isDshProcessName('')).toBe(false);
  });

  test('builds injection-safe Windows EncodedCommand toast script with optional foreground guard', () => {
    const plainScript = buildWindowsToastScript({
      title: `Done & <ok> '1'`,
      body: 'Body "text"',
      sound: false,
    });
    expect(plainScript).toContain('&amp;');
    expect(plainScript).toContain('&lt;ok&gt;');
    expect(plainScript).toContain('<audio silent="true"/>');
    expect(plainScript).toContain('electron.app.DeepSeek Harness');
    expect(plainScript).not.toContain('GetForegroundWindow');

    const guardedScript = buildWindowsToastScript(
      { title: 'Action', body: 'Choose', sound: true },
      { onlyWhenBackground: true },
    );
    expect(guardedScript).toContain('GetForegroundWindow');
    expect(guardedScript).toContain(FOREGROUND_SKIP_MARKER);

    const cmd = buildPlatformCommand({ title: 'Hi', body: 'Done', sound: true }, 'win32');
    expect(cmd?.channel).toBe('windows-toast');
    expect(cmd?.command).toBe('powershell.exe');
    expect(cmd?.args).toContain('-EncodedCommand');
  });

  test('builds safe macOS osascript (with optional frontmost guard) and Linux notify-send commands', () => {
    const macSound = buildPlatformCommand({ title: 'Title', body: 'Body', sound: true }, 'darwin');
    expect(macSound?.channel).toBe('macos-osascript');
    expect(macSound?.command).toBe('osascript');
    expect(macSound?.args[1]).toContain('sound name "Glass"');
    expect(macSound?.args[1]).not.toContain('frontmost');
    expect(macSound?.args.slice(-3)).toEqual(['--', 'Body', 'Title']);

    const macGuarded = buildPlatformCommand(
      { title: 'Title', body: 'Body', sound: false },
      'darwin',
      { onlyWhenBackground: true },
    );
    expect(macGuarded?.args[1]).toContain('frontmost');
    expect(macGuarded?.args[1]).toContain(FOREGROUND_SKIP_MARKER);
    expect(macGuarded?.args[1]).not.toContain('sound name');

    const linux = buildPlatformCommand({ title: '-n', body: 'Done', sound: true }, 'linux');
    expect(linux?.channel).toBe('linux-notify-send');
    expect(linux?.command).toBe('notify-send');
    expect(linux?.args).toEqual(['--app-name=DeepSeek Harness', '--', '-n', 'Done']);
  });

  test('short-circuits sendDesktopNotification when fast foreground probe detects foreground', async () => {
    const result = await sendDesktopNotification(
      { title: 'Hi', body: 'Done', sound: true },
      {
        platform: 'win32',
        onlyWhenBackground: true,
        probeBackground: () => 'foreground',
      },
    );
    expect(result).toEqual({
      ok: true,
      channel: 'windows-toast',
      skipped: 'foreground',
    });
  });
});
