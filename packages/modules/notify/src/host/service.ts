import {
  buildCompletionNotification,
  buildTestNotification,
  extractVisibleText,
} from '../core/format.js';
import { sendDesktopNotification } from '../core/notifier.js';
import type {
  NotificationPayload,
  NotifyResult,
  NotifySettings,
  NotifySettingsPatch,
} from '../core/types.js';
import { NotifySettingsStore } from './settings.js';

export interface NotifySessionLike {
  id: string;
  header?: {
    cwd?: string;
    origin?: string;
    delegationDepth?: number;
  };
}

export interface NotifyServiceOptions {
  dataDir: string;
  now?: () => number;
  locale?: string;
  send?: (payload: NotificationPayload) => Promise<NotifyResult>;
  logger?: {
    info?: (message: string) => void;
    warn?: (message: string) => void;
  };
}

interface ActiveTurn {
  turn: number;
  startedAt: number;
  assistantText: string;
}

export function isSubagentSession(session: NotifySessionLike | undefined): boolean {
  if (!session) return false;
  return session.header?.origin === 'subagent' || (session.header?.delegationDepth ?? 0) > 0;
}

export class NotifyService {
  private readonly store: NotifySettingsStore;
  private readonly now: () => number;
  private readonly sendImpl: (payload: NotificationPayload) => Promise<NotifyResult>;
  private readonly activeTurns = new Map<string, ActiveTurn>();
  private readonly lastNotifiedTurn = new Map<string, number>();
  private disposed = false;

  constructor(private readonly options: NotifyServiceOptions) {
    this.store = new NotifySettingsStore(options.dataDir);
    this.now = options.now ?? (() => Date.now());
    this.sendImpl = options.send ?? ((payload) => sendDesktopNotification(payload));
  }

  getSettings(): NotifySettings {
    return this.store.get();
  }

  updateSettings(patch: NotifySettingsPatch): NotifySettings {
    return this.store.update(patch);
  }

  async sendTest(locale?: string): Promise<NotifyResult> {
    const settings = this.store.get();
    const payload = buildTestNotification(settings.sound, locale ?? this.options.locale);
    return this.sendImpl(payload);
  }

  onSessionDisposed(session: unknown): void {
    const id = (session as NotifySessionLike | undefined)?.id;
    if (typeof id !== 'string' || !id) return;
    this.activeTurns.delete(id);
    this.lastNotifiedTurn.delete(id);
  }

  onSessionEvent(session: unknown, event: unknown): void {
    if (this.disposed || !session || typeof session !== 'object' || !event || typeof event !== 'object') {
      return;
    }
    const typedSession = session as NotifySessionLike;
    if (typeof typedSession.id !== 'string' || !typedSession.id || isSubagentSession(typedSession)) {
      return;
    }

    const record = event as Record<string, unknown>;
    const type = record.type;
    const data = (record.data && typeof record.data === 'object' ? record.data : {}) as Record<string, unknown>;

    if (type === 'turn/start') {
      const turn = typeof data.turn === 'number' ? data.turn : 0;
      this.activeTurns.set(typedSession.id, {
        turn,
        startedAt: this.now(),
        assistantText: '',
      });
      return;
    }

    if (type === 'assistant/message') {
      const active = this.activeTurns.get(typedSession.id);
      if (!active) return;
      if (typeof data.turn === 'number' && data.turn !== active.turn) return;
      if (data.interrupted === true) return;
      const message = (data.message && typeof data.message === 'object' ? data.message : {}) as Record<
        string,
        unknown
      >;
      const text = extractVisibleText(message.content, 240);
      if (text) active.assistantText = text;
      return;
    }

    if (type !== 'turn/end') return;

    const active = this.activeTurns.get(typedSession.id);
    this.activeTurns.delete(typedSession.id);

    const reason = (data.reason && typeof data.reason === 'object' ? data.reason : {}) as Record<
      string,
      unknown
    >;
    if (reason.kind !== 'completed') return;

    const turn = typeof data.turn === 'number' ? data.turn : (active?.turn ?? 0);
    if (this.lastNotifiedTurn.get(typedSession.id) === turn) return;
    this.lastNotifiedTurn.set(typedSession.id, turn);

    if (this.lastNotifiedTurn.size > 200) {
      const oldest = this.lastNotifiedTurn.keys().next().value;
      if (oldest !== undefined) this.lastNotifiedTurn.delete(oldest);
    }

    const settings = this.store.get();
    if (!settings.enabled) return;

    const elapsedMs = active ? Math.max(0, this.now() - active.startedAt) : 0;
    const payload = buildCompletionNotification(
      {
        sessionId: typedSession.id,
        turn,
        cwd: typedSession.header?.cwd,
        assistantText: active?.assistantText,
        elapsedMs,
        locale: this.options.locale,
      },
      settings.sound,
    );

    void this.sendImpl(payload)
      .then((result) => {
        if (!result.ok && result.error) {
          this.options.logger?.warn?.(`[dsh-notify] notification failed (${result.channel}): ${result.error}`);
        }
      })
      .catch((error) => {
        this.options.logger?.warn?.(
          `[dsh-notify] notification error: ${error instanceof Error ? error.message : String(error)}`,
        );
      });
  }

  dispose(): void {
    this.disposed = true;
    this.activeTurns.clear();
    this.lastNotifiedTurn.clear();
  }
}
