export interface NotifySettings {
  enabled: boolean;
  sound: boolean;
}

export type NotifySettingsPatch = Partial<NotifySettings>;

export const DEFAULT_SETTINGS: Readonly<NotifySettings> = Object.freeze({
  enabled: true,
  sound: true,
});

export interface NotificationPayload {
  title: string;
  body: string;
  sound: boolean;
}

export type NotifyChannel =
  | 'windows-toast'
  | 'macos-osascript'
  | 'linux-notify-send'
  | 'unsupported';

export interface NotifyResult {
  ok: boolean;
  channel: NotifyChannel;
  error?: string;
}

export interface CompletedTaskInfo {
  sessionId: string;
  turn: number;
  cwd?: string;
  assistantText?: string;
  elapsedMs: number;
  locale?: string;
}
