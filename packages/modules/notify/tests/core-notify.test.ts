import { describe, expect, test } from 'vitest';
import {
  buildCompletionNotification,
  buildTestNotification,
  escapeXml,
  extractProjectName,
  extractVisibleText,
  formatDuration,
  sanitizeText,
} from '../src/core/format.js';
import { buildPlatformCommand, buildWindowsToastScript } from '../src/core/notifier.js';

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

  test('builds completion and test notifications', () => {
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
    expect(zh.title).toBe('任务已完成 · my-app');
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
    expect(fallbackEn.title).toBe('Task Completed');
    expect(fallbackEn.body).toBe('DeepSeek Harness session finished (5s)');
    expect(fallbackEn.sound).toBe(false);

    expect(extractVisibleText([{ type: 'thinking', text: 'skip' }, { type: 'text', text: 'Done!' }])).toBe('Done!');
    expect(buildTestNotification(true, 'en-US').title).toContain('Notifications Ready');
  });
});

describe('platform command builder', () => {
  test('builds injection-safe Windows EncodedCommand toast script', () => {
    const script = buildWindowsToastScript({
      title: `Done & <ok> '1'`,
      body: 'Body "text"',
      sound: false,
    });
    expect(script).toContain('&amp;');
    expect(script).toContain('&lt;ok&gt;');
    expect(script).toContain('<audio silent="true"/>');
    expect(script).toContain('electron.app.DeepSeek Harness');

    const cmd = buildPlatformCommand({ title: 'Hi', body: 'Done', sound: true }, 'win32');
    expect(cmd?.channel).toBe('windows-toast');
    expect(cmd?.command).toBe('powershell.exe');
    expect(cmd?.args).toContain('-EncodedCommand');
  });

  test('builds safe macOS osascript and Linux notify-send commands', () => {
    const macSound = buildPlatformCommand({ title: 'Title', body: 'Body', sound: true }, 'darwin');
    expect(macSound?.channel).toBe('macos-osascript');
    expect(macSound?.command).toBe('osascript');
    expect(macSound?.args[1]).toContain('sound name "Glass"');
    expect(macSound?.args.slice(-3)).toEqual(['--', 'Body', 'Title']);

    const macSilent = buildPlatformCommand({ title: 'Title', body: 'Body', sound: false }, 'darwin');
    expect(macSilent?.args[1]).not.toContain('sound name');

    const linux = buildPlatformCommand({ title: '-n', body: 'Done', sound: true }, 'linux');
    expect(linux?.channel).toBe('linux-notify-send');
    expect(linux?.command).toBe('notify-send');
    expect(linux?.args).toEqual(['--app-name=DeepSeek Harness', '--', '-n', 'Done']);
  });
});
