import {
  buildChoiceNotification,
  buildCompletionNotification,
  buildTestNotification,
  extractVisibleText,
  sanitizeText,
} from '../core/format.js';
import { sendDesktopNotification, type SendNotificationOptions } from '../core/notifier.js';
import type {
  ChoiceKind,
  ChoiceRequestInfo,
  NotificationPayload,
  NotifyResult,
  NotifySettings,
  NotifySettingsPatch,
} from '../core/types.js';
import { NotifySettingsStore } from './settings.js';

export const DEFAULT_COMPLETION_SETTLE_MS = 800;
export const DEFAULT_CHOICE_DELAY_MS = 250;
export const DEFAULT_PAUSE_FALLBACK_EXTRA_MS = 150;
export const DEFAULT_CHOICE_COOLDOWN_MS = 2000;

export interface NotifySessionLike {
  id: string;
  header?: {
    cwd?: string;
    origin?: string;
    delegationDepth?: number;
    parentSession?: string;
  };
}

export interface NotifyAgentLike {
  id?: string;
  status?: string;
  session?: NotifySessionLike;
  inbox?: {
    hasPending?: boolean;
    nextTurn?: readonly unknown[];
    nextStep?: readonly unknown[];
  };
}

export interface SessionActivityEntry {
  kind?: string;
}

export interface NotifyServiceOptions {
  dataDir: string;
  now?: () => number;
  locale?: string;
  send?: (payload: NotificationPayload, options?: SendNotificationOptions) => Promise<NotifyResult>;
  isBackground?: () => boolean | Promise<boolean>;
  getAgent?: (sessionId: string) => NotifyAgentLike | undefined;
  querySessionActivity?: (sessionId: string) => Promise<readonly SessionActivityEntry[]>;
  completionSettleMs?: number;
  choiceDelayMs?: number;
  choiceCooldownMs?: number;
  logger?: {
    info?: (message: string) => void;
    warn?: (message: string) => void;
  };
}

interface ActiveTurn {
  turn: number;
  startedAt: number;
  taskStartedAt: number;
  assistantText: string;
  hasStep: boolean;
  hasAssistantMessage: boolean;
  interrupted: boolean;
  hadError: boolean;
  hasPendingQuestion: boolean;
}

interface PendingCompletion {
  timer: ReturnType<typeof setTimeout>;
  sessionId: string;
  turn: number;
  cwd?: string;
  assistantText: string;
  elapsedMs: number;
}

interface PendingChoice {
  timer: ReturnType<typeof setTimeout>;
  sessionId: string;
  kind: ChoiceKind;
  isFallbackPause: boolean;
}

const BLOCKING_ACTIVITY_KINDS = new Set(['turn', 'subagent', 'job']);

export function isSubagentSession(session: NotifySessionLike | undefined): boolean {
  if (!session) return false;
  return session.header?.origin === 'subagent' || (session.header?.delegationDepth ?? 0) > 0;
}

function unrefTimer(timer: ReturnType<typeof setTimeout>): void {
  if (typeof (timer as { unref?: () => void }).unref === 'function') {
    (timer as { unref: () => void }).unref();
  }
}

function extractSessionFromAgent(agent: unknown): NotifySessionLike | undefined {
  if (!agent || typeof agent !== 'object') return undefined;
  const typed = agent as NotifyAgentLike;
  if (typed.session && typeof typed.session.id === 'string' && typed.session.id) {
    return typed.session;
  }
  if (typeof typed.id === 'string' && typed.id) {
    return { id: typed.id };
  }
  return undefined;
}

function hasPendingInbox(agent: NotifyAgentLike | undefined): boolean {
  const inbox = agent?.inbox;
  if (!inbox) return false;
  if (inbox.hasPending === true) return true;
  if (Array.isArray(inbox.nextTurn) && inbox.nextTurn.length > 0) return true;
  if (Array.isArray(inbox.nextStep) && inbox.nextStep.length > 0) return true;
  return false;
}

function isPendingAskUserResult(data: Record<string, unknown>): boolean {
  const message =
    data.message && typeof data.message === 'object'
      ? (data.message as Record<string, unknown>)
      : undefined;
  const toolName =
    (typeof message?.toolName === 'string' && message.toolName) ||
    (typeof message?.name === 'string' && message.name) ||
    (typeof data.toolName === 'string' && data.toolName) ||
    '';
  if (toolName !== 'ask_user_question') return false;
  const text = extractVisibleText(message?.content, 512);
  if (!text) return false;
  try {
    const parsed = JSON.parse(text) as Record<string, unknown>;
    return parsed?.pending === true;
  } catch {
    return /"pending"\s*:\s*true\b/.test(text);
  }
}

function extractQuestionChoiceSummary(questions: unknown): {
  kind: ChoiceKind;
  summary?: string;
  questionCount?: number;
} {
  if (!Array.isArray(questions) || questions.length === 0) {
    return { kind: 'question' };
  }
  const first =
    questions[0] && typeof questions[0] === 'object'
      ? (questions[0] as Record<string, unknown>)
      : undefined;
  const intent =
    first?.intent && typeof first.intent === 'object'
      ? (first.intent as Record<string, unknown>)
      : undefined;
  const intentKind = typeof intent?.kind === 'string' ? intent.kind : '';
  const kind: ChoiceKind =
    intentKind === 'plan-review'
      ? 'plan-review'
      : intentKind === 'approval'
        ? 'approval'
        : 'question';

  const header = typeof first?.header === 'string' ? sanitizeText(first.header, 60) : '';
  const question = typeof first?.question === 'string' ? sanitizeText(first.question, 140) : '';
  const summary =
    header && question && !question.startsWith(header)
      ? `${header}：${question}`
      : question || header || undefined;

  return {
    kind,
    summary,
    questionCount: questions.length,
  };
}

export class NotifyService {
  private readonly store: NotifySettingsStore;
  private readonly now: () => number;
  private readonly sendImpl: (
    payload: NotificationPayload,
    options?: SendNotificationOptions,
  ) => Promise<NotifyResult>;
  private readonly completionSettleMs: number;
  private readonly choiceDelayMs: number;
  private readonly choiceCooldownMs: number;

  private readonly activeTurns = new Map<string, ActiveTurn>();
  private readonly taskStartTimes = new Map<string, number>();
  private readonly pendingCompletions = new Map<string, PendingCompletion>();
  private readonly lastNotifiedTurn = new Map<string, number>();

  private readonly activeJobs = new Map<string, Set<string>>();
  private readonly activeWorkflows = new Map<string, Set<string>>();
  private readonly activeSubagents = new Map<string, Set<string>>();
  private readonly subagentParents = new Map<string, string>();
  private readonly activeGoals = new Set<string>();
  private readonly activePauses = new Map<string, Set<string>>();
  private readonly knownSessions = new Map<string, NotifySessionLike>();

  private readonly pendingChoices = new Map<string, PendingChoice>();
  private readonly lastChoiceNotifiedAt = new Map<string, number>();
  private choiceSeq = 0;
  private disposed = false;

  constructor(private readonly options: NotifyServiceOptions) {
    this.store = new NotifySettingsStore(options.dataDir);
    this.now = options.now ?? (() => Date.now());
    this.sendImpl =
      options.send ?? ((payload, sendOpts) => sendDesktopNotification(payload, sendOpts));
    this.completionSettleMs = Math.max(0, options.completionSettleMs ?? DEFAULT_COMPLETION_SETTLE_MS);
    this.choiceDelayMs = Math.max(0, options.choiceDelayMs ?? DEFAULT_CHOICE_DELAY_MS);
    this.choiceCooldownMs = Math.max(0, options.choiceCooldownMs ?? DEFAULT_CHOICE_COOLDOWN_MS);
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
    return this.sendImpl(payload, { onlyWhenBackground: false });
  }

  onSessionDisposed(session: unknown): void {
    const id = (session as NotifySessionLike | undefined)?.id;
    if (typeof id !== 'string' || !id) return;
    this.cancelPendingCompletion(id);
    this.cancelSessionChoices(id);
    this.activeTurns.delete(id);
    this.taskStartTimes.delete(id);
    this.lastNotifiedTurn.delete(id);
    this.activeJobs.delete(id);
    this.activeWorkflows.delete(id);
    this.activeSubagents.delete(id);
    this.activeGoals.delete(id);
    this.activePauses.delete(id);
    this.knownSessions.delete(id);
    this.lastChoiceNotifiedAt.delete(id);
    this.subagentParents.delete(id);
  }

  onAgentStatus(payload: unknown): void {
    if (this.disposed || !payload || typeof payload !== 'object') return;
    const record = payload as Record<string, unknown>;
    const session = extractSessionFromAgent(record.agent);
    if (!session || isSubagentSession(session)) return;
    this.rememberSession(session);
    if (record.status === 'running') {
      this.cancelPendingCompletion(session.id);
    }
  }

  onAgentInboxInserted(payload: unknown): void {
    if (this.disposed || !payload || typeof payload !== 'object') return;
    const record = payload as Record<string, unknown>;
    const session = extractSessionFromAgent(record.agent);
    if (!session || isSubagentSession(session)) return;
    this.rememberSession(session);
    this.cancelPendingCompletion(session.id);
  }

  onAgentError(payload: unknown): void {
    if (this.disposed || !payload || typeof payload !== 'object') return;
    const record = payload as Record<string, unknown>;
    const session = extractSessionFromAgent(record.agent);
    if (!session || isSubagentSession(session)) return;
    this.cancelPendingCompletion(session.id);
    const active = this.activeTurns.get(session.id);
    if (active) {
      active.hadError = true;
    } else {
      this.taskStartTimes.delete(session.id);
    }
  }

  onSubagentStart(info: unknown): void {
    if (this.disposed || !info || typeof info !== 'object') return;
    const record = info as Record<string, unknown>;
    const childId = typeof record.id === 'string' ? record.id : '';
    const parentId = typeof record.parentSessionId === 'string' ? record.parentSessionId : '';
    const runKey =
      (typeof record.runId === 'string' && record.runId) || childId;
    if (!parentId || !runKey) return;
    if (childId) this.subagentParents.set(childId, parentId);
    const rootId = this.resolveRootSessionId(parentId);
    this.addTrackedId(this.activeSubagents, rootId, runKey);
    this.cancelPendingCompletion(rootId);
  }

  onSubagentEnd(info: unknown): void {
    if (this.disposed || !info || typeof info !== 'object') return;
    const record = info as Record<string, unknown>;
    const childId = typeof record.id === 'string' ? record.id : '';
    const parentId = typeof record.parentSessionId === 'string' ? record.parentSessionId : '';
    const runKey =
      (typeof record.runId === 'string' && record.runId) || childId;
    if (!runKey) return;
    const rootId = parentId
      ? this.resolveRootSessionId(parentId)
      : childId
        ? this.resolveRootSessionId(childId)
        : '';
    if (rootId) {
      this.removeTrackedId(this.activeSubagents, rootId, runKey);
    } else {
      for (const [owner, set] of this.activeSubagents.entries()) {
        if (set.delete(runKey) && set.size === 0) this.activeSubagents.delete(owner);
      }
    }
  }

  onGoalActivationChanged(payload: unknown): void {
    if (this.disposed || !payload || typeof payload !== 'object') return;
    const record = payload as Record<string, unknown>;
    const sessionId = typeof record.sessionId === 'string' ? record.sessionId : '';
    if (!sessionId) return;
    const goal =
      record.goal && typeof record.goal === 'object'
        ? (record.goal as Record<string, unknown>)
        : undefined;
    const activation = typeof goal?.activation === 'string' ? goal.activation : '';
    if (activation && activation !== 'disarmed' && activation !== 'completed' && activation !== 'stopped') {
      this.activeGoals.add(sessionId);
      this.cancelPendingCompletion(sessionId);
    } else {
      this.activeGoals.delete(sessionId);
    }
  }

  onAgentPaused(payload: unknown): void {
    if (this.disposed || !payload || typeof payload !== 'object') return;
    const record = payload as Record<string, unknown>;
    const session = extractSessionFromAgent(record.agent);
    const pauseId = typeof record.id === 'string' ? record.id : '';
    if (!session || !pauseId) return;
    this.rememberSession(session);
    const rootId = this.resolveRootSessionId(session.id);
    this.addTrackedId(this.activePauses, rootId, pauseId);
    this.cancelPendingCompletion(rootId);

    const requestKey = `pause:${session.id}:${pauseId}`;
    this.scheduleChoiceNotification(
      requestKey,
      {
        sessionId: rootId,
        kind: 'pause',
        cwd: this.resolveSessionCwd(session),
        locale: this.options.locale,
      },
      {
        delayMs: this.choiceDelayMs + DEFAULT_PAUSE_FALLBACK_EXTRA_MS,
        isFallbackPause: true,
      },
    );
  }

  onAgentResumed(payload: unknown): void {
    if (this.disposed || !payload || typeof payload !== 'object') return;
    const record = payload as Record<string, unknown>;
    const session = extractSessionFromAgent(record.agent);
    const pauseId = typeof record.id === 'string' ? record.id : '';
    if (!session || !pauseId) return;
    const rootId = this.resolveRootSessionId(session.id);
    this.removeTrackedId(this.activePauses, rootId, pauseId);
    this.cancelPendingChoice(`pause:${session.id}:${pauseId}`);
  }

  /**
   * Non-blocking observer for `approval/request` waterfall.
   * Returns a cleanup function that must be invoked when `next()` settles.
   */
  observeApprovalRequest(req: unknown): () => void {
    if (this.disposed || !req || typeof req !== 'object') return () => undefined;
    const record = req as Record<string, unknown>;
    const signal = record.signal as AbortSignal | undefined;
    if (signal?.aborted) return () => undefined;

    const session = extractSessionFromAgent(record.agent);
    const sessionId = session ? this.resolveRootSessionId(session.id) : 'global';
    if (session) this.rememberSession(session);
    this.cancelPendingCompletion(sessionId);
    this.cancelFallbackPauses(sessionId);

    const key = `approval:${++this.choiceSeq}`;
    const toolName = typeof record.toolName === 'string' ? record.toolName : undefined;
    const reason = typeof record.reason === 'string' ? record.reason : undefined;

    this.scheduleChoiceNotification(key, {
      sessionId,
      kind: 'approval',
      cwd: this.resolveSessionCwd(session),
      toolName,
      summary: reason,
      locale: this.options.locale,
    });

    const cancel = () => {
      this.cancelPendingChoice(key);
    };
    if (signal && typeof signal.addEventListener === 'function') {
      signal.addEventListener('abort', cancel, { once: true });
      return () => {
        signal.removeEventListener('abort', cancel);
        cancel();
      };
    }
    return cancel;
  }

  /**
   * Non-blocking observer for `user-questions/request` waterfall.
   * Returns a cleanup function that must be invoked when `next()` settles.
   */
  observeUserQuestionsRequest(req: unknown): () => void {
    if (this.disposed || !req || typeof req !== 'object') return () => undefined;
    const record = req as Record<string, unknown>;
    const signal = record.signal as AbortSignal | undefined;
    if (signal?.aborted) return () => undefined;

    const session = extractSessionFromAgent(record.agent);
    const sessionId = session ? this.resolveRootSessionId(session.id) : 'global';
    if (session) this.rememberSession(session);
    this.cancelPendingCompletion(sessionId);
    this.cancelFallbackPauses(sessionId);

    const extracted = extractQuestionChoiceSummary(record.questions);
    const key = `question:${++this.choiceSeq}`;

    this.scheduleChoiceNotification(key, {
      sessionId,
      kind: extracted.kind,
      cwd: this.resolveSessionCwd(session),
      summary: extracted.summary,
      questionCount: extracted.questionCount,
      locale: this.options.locale,
    });

    const cancel = () => {
      this.cancelPendingChoice(key);
    };
    if (signal && typeof signal.addEventListener === 'function') {
      signal.addEventListener('abort', cancel, { once: true });
      return () => {
        signal.removeEventListener('abort', cancel);
        cancel();
      };
    }
    return cancel;
  }

  onCordisRequestRun(request: unknown): void {
    if (this.disposed || !request || typeof request !== 'object') return;
    const record = request as Record<string, unknown>;
    if (record.requiresApproval !== true) return;
    const requestId = typeof record.requestId === 'string' ? record.requestId : '';
    if (!requestId) return;
    const agentId = typeof record.agentId === 'string' ? record.agentId : 'global';
    const sessionId = this.resolveRootSessionId(agentId);
    const name = typeof record.name === 'string' ? record.name : '';
    const purpose = typeof record.purpose === 'string' ? record.purpose : '';
    const summary = name && purpose ? `${name} — ${purpose}` : name || purpose || undefined;
    this.cancelPendingCompletion(sessionId);
    this.scheduleChoiceNotification(`cordis-run:${requestId}`, {
      sessionId,
      kind: 'run-request',
      cwd: this.resolveSessionCwd(this.knownSessions.get(sessionId)),
      summary,
      locale: this.options.locale,
    });
  }

  onCordisRequestRunResolved(resolved: unknown): void {
    if (this.disposed || !resolved || typeof resolved !== 'object') return;
    const record = resolved as Record<string, unknown>;
    const requestId = typeof record.requestId === 'string' ? record.requestId : '';
    if (!requestId) return;
    this.cancelPendingChoice(`cordis-run:${requestId}`);
  }

  onSessionEvent(session: unknown, event: unknown): void {
    if (
      this.disposed ||
      !session ||
      typeof session !== 'object' ||
      !event ||
      typeof event !== 'object'
    ) {
      return;
    }
    const typedSession = session as NotifySessionLike;
    if (typeof typedSession.id !== 'string' || !typedSession.id) {
      return;
    }
    this.rememberSession(typedSession);
    if (isSubagentSession(typedSession)) {
      if (typedSession.header?.parentSession) {
        this.subagentParents.set(typedSession.id, typedSession.header.parentSession);
      }
      return;
    }

    const record = event as Record<string, unknown>;
    const type = record.type;
    const data = (
      record.data && typeof record.data === 'object' ? record.data : {}
    ) as Record<string, unknown>;

    if (type === 'job/registered') {
      const jobId =
        (typeof data.jobId === 'string' && data.jobId) ||
        (typeof data.id === 'string' && data.id) ||
        '';
      if (jobId) {
        this.addTrackedId(this.activeJobs, typedSession.id, jobId);
        this.cancelPendingCompletion(typedSession.id);
      }
      return;
    }

    if (type === 'job/settled') {
      const jobId =
        (typeof data.jobId === 'string' && data.jobId) ||
        (typeof data.id === 'string' && data.id) ||
        '';
      if (jobId) this.removeTrackedId(this.activeJobs, typedSession.id, jobId);
      return;
    }

    if (type === 'tool-workflow/run-start') {
      const runId = typeof data.runId === 'string' ? data.runId : '';
      if (runId) {
        this.addTrackedId(this.activeWorkflows, typedSession.id, runId);
        this.cancelPendingCompletion(typedSession.id);
      }
      return;
    }

    if (type === 'tool-workflow/run-end') {
      const runId = typeof data.runId === 'string' ? data.runId : '';
      if (runId) this.removeTrackedId(this.activeWorkflows, typedSession.id, runId);
      return;
    }

    if (type === 'turn/start') {
      this.cancelPendingCompletion(typedSession.id);
      const turn = typeof data.turn === 'number' ? data.turn : 0;
      const now = this.now();
      const taskStartedAt = this.taskStartTimes.get(typedSession.id) ?? now;
      this.taskStartTimes.set(typedSession.id, taskStartedAt);
      this.activeTurns.set(typedSession.id, {
        turn,
        startedAt: now,
        taskStartedAt,
        assistantText: '',
        hasStep: false,
        hasAssistantMessage: false,
        interrupted: false,
        hadError: false,
        hasPendingQuestion: false,
      });
      return;
    }

    if (type === 'step/start') {
      const active = this.activeTurns.get(typedSession.id);
      if (active) {
        active.hasStep = true;
      }
      return;
    }

    if (type === 'tool/result') {
      const active = this.activeTurns.get(typedSession.id);
      if (active && isPendingAskUserResult(data)) {
        active.hasPendingQuestion = true;
      }
      return;
    }

    if (type === 'assistant/message') {
      const active = this.activeTurns.get(typedSession.id);
      if (!active) return;
      if (typeof data.turn === 'number' && data.turn !== active.turn) return;
      if (data.interrupted === true) {
        active.interrupted = true;
        return;
      }
      active.interrupted = false;
      active.hasAssistantMessage = true;
      const message = (
        data.message && typeof data.message === 'object' ? data.message : {}
      ) as Record<string, unknown>;
      const text = extractVisibleText(message.content, 240);
      if (text) active.assistantText = text;
      return;
    }

    if (type !== 'turn/end') return;

    const active = this.activeTurns.get(typedSession.id);
    this.activeTurns.delete(typedSession.id);
    this.cancelPendingCompletion(typedSession.id);

    const reason = (
      data.reason && typeof data.reason === 'object' ? data.reason : {}
    ) as Record<string, unknown>;

    // Any non-completed turn (aborted, error, max-tokens, blocked, interrupted, etc.)
    // is a mid-way stop: clear task state and never notify.
    if (reason.kind !== 'completed') {
      this.taskStartTimes.delete(typedSession.id);
      return;
    }

    // Reject empty/errored/interrupted/question-pending turns.
    if (
      !active ||
      active.hadError ||
      active.interrupted ||
      active.hasPendingQuestion ||
      (!active.hasStep && !active.hasAssistantMessage)
    ) {
      if (!active || active.hadError || active.interrupted) {
        this.taskStartTimes.delete(typedSession.id);
      }
      return;
    }

    const turn = typeof data.turn === 'number' ? data.turn : active.turn;
    if (this.lastNotifiedTurn.get(typedSession.id) === turn) return;

    const elapsedMs = Math.max(0, this.now() - active.taskStartedAt);
    const pending: PendingCompletion = {
      timer: setTimeout(() => {
        void this.finalizeCompletion(typedSession.id, pending);
      }, this.completionSettleMs),
      sessionId: typedSession.id,
      turn,
      cwd: this.resolveSessionCwd(typedSession),
      assistantText: active.assistantText,
      elapsedMs,
    };
    unrefTimer(pending.timer);
    this.pendingCompletions.set(typedSession.id, pending);
  }

  private async finalizeCompletion(sessionId: string, pending: PendingCompletion): Promise<void> {
    if (this.disposed) return;
    if (this.pendingCompletions.get(sessionId) !== pending) return;
    this.pendingCompletions.delete(sessionId);

    // If a new turn started or another blocker became active, this was not final completion.
    if (this.activeTurns.has(sessionId)) return;
    if (this.hasLocalBlockingWork(sessionId)) return;

    const agent = this.options.getAgent?.(sessionId);
    if (agent?.status === 'running' || hasPendingInbox(agent)) return;

    if (await this.hasHostBlockingActivity(sessionId)) return;

    // Re-check after awaiting async host activity query.
    if (this.disposed || this.activeTurns.has(sessionId) || this.hasLocalBlockingWork(sessionId)) {
      return;
    }

    // All work for this session has finished.
    this.taskStartTimes.delete(sessionId);

    if (this.lastNotifiedTurn.get(sessionId) === pending.turn) return;
    this.lastNotifiedTurn.set(sessionId, pending.turn);
    if (this.lastNotifiedTurn.size > 200) {
      const oldest = this.lastNotifiedTurn.keys().next().value;
      if (oldest !== undefined) this.lastNotifiedTurn.delete(oldest);
    }

    const settings = this.store.get();
    if (!settings.enabled) return;

    const payload = buildCompletionNotification(
      {
        sessionId,
        turn: pending.turn,
        cwd: pending.cwd,
        assistantText: pending.assistantText,
        elapsedMs: pending.elapsedMs,
        locale: this.options.locale,
      },
      settings.sound,
    );
    await this.dispatchBackgroundNotification(payload);
  }

  private scheduleChoiceNotification(
    key: string,
    info: ChoiceRequestInfo,
    options: { delayMs?: number; isFallbackPause?: boolean } = {},
  ): void {
    this.cancelPendingChoice(key);
    const delayMs = options.delayMs ?? this.choiceDelayMs;
    const isFallbackPause = options.isFallbackPause === true;
    const timer = setTimeout(() => {
      void this.fireChoiceNotification(key, info, isFallbackPause);
    }, delayMs);
    unrefTimer(timer);
    this.pendingChoices.set(key, {
      timer,
      sessionId: info.sessionId,
      kind: info.kind,
      isFallbackPause,
    });
  }

  private async fireChoiceNotification(
    key: string,
    info: ChoiceRequestInfo,
    isFallbackPause: boolean,
  ): Promise<void> {
    if (this.disposed) return;
    if (!this.pendingChoices.has(key)) return;
    this.pendingChoices.delete(key);

    // If a richer approval/question notification is pending or just fired for this session,
    // skip the generic agent/paused fallback.
    if (isFallbackPause && this.hasSpecificPendingChoice(info.sessionId)) {
      return;
    }

    const now = this.now();
    const lastSent = this.lastChoiceNotifiedAt.get(info.sessionId);
    if (lastSent !== undefined && now - lastSent < this.choiceCooldownMs) {
      return;
    }

    const settings = this.store.get();
    if (!settings.enabled) return;

    this.lastChoiceNotifiedAt.set(info.sessionId, now);
    if (this.lastChoiceNotifiedAt.size > 200) {
      const oldest = this.lastChoiceNotifiedAt.keys().next().value;
      if (oldest !== undefined) this.lastChoiceNotifiedAt.delete(oldest);
    }

    const payload = buildChoiceNotification(info, settings.sound);
    await this.dispatchBackgroundNotification(payload);
  }

  private async dispatchBackgroundNotification(payload: NotificationPayload): Promise<void> {
    let onlyWhenBackground = true;
    if (this.options.isBackground) {
      try {
        const background = await this.options.isBackground();
        if (!background) return;
        onlyWhenBackground = false;
      } catch {
        // Fall through to platform-level background guard.
      }
    }

    try {
      const result = await this.sendImpl(payload, { onlyWhenBackground });
      if (!result.ok && result.error) {
        this.options.logger?.warn?.(
          `[dsh-notify] notification failed (${result.channel}): ${result.error}`,
        );
      }
    } catch (error) {
      this.options.logger?.warn?.(
        `[dsh-notify] notification error: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private hasLocalBlockingWork(sessionId: string): boolean {
    if ((this.activeJobs.get(sessionId)?.size ?? 0) > 0) return true;
    if ((this.activeWorkflows.get(sessionId)?.size ?? 0) > 0) return true;
    if ((this.activeSubagents.get(sessionId)?.size ?? 0) > 0) return true;
    if (this.activeGoals.has(sessionId)) return true;
    if ((this.activePauses.get(sessionId)?.size ?? 0) > 0) return true;
    return false;
  }

  private async hasHostBlockingActivity(sessionId: string): Promise<boolean> {
    if (!this.options.querySessionActivity) return false;
    try {
      const entries = await this.options.querySessionActivity(sessionId);
      if (!Array.isArray(entries)) return false;
      return entries.some(
        (entry) => typeof entry?.kind === 'string' && BLOCKING_ACTIVITY_KINDS.has(entry.kind),
      );
    } catch {
      return false;
    }
  }

  private hasSpecificPendingChoice(sessionId: string): boolean {
    for (const pending of this.pendingChoices.values()) {
      if (pending.sessionId === sessionId && !pending.isFallbackPause) return true;
    }
    return false;
  }

  private cancelFallbackPauses(sessionId: string): void {
    for (const [key, pending] of this.pendingChoices.entries()) {
      if (pending.sessionId === sessionId && pending.isFallbackPause) {
        clearTimeout(pending.timer);
        this.pendingChoices.delete(key);
      }
    }
  }

  private cancelPendingChoice(key: string): void {
    const existing = this.pendingChoices.get(key);
    if (!existing) return;
    clearTimeout(existing.timer);
    this.pendingChoices.delete(key);
  }

  private cancelSessionChoices(sessionId: string): void {
    for (const [key, pending] of this.pendingChoices.entries()) {
      if (pending.sessionId === sessionId) {
        clearTimeout(pending.timer);
        this.pendingChoices.delete(key);
      }
    }
  }

  private cancelPendingCompletion(sessionId: string): void {
    const existing = this.pendingCompletions.get(sessionId);
    if (!existing) return;
    clearTimeout(existing.timer);
    this.pendingCompletions.delete(sessionId);
  }

  private rememberSession(session: NotifySessionLike): void {
    const prev = this.knownSessions.get(session.id);
    if (!prev || (session.header?.cwd && !prev.header?.cwd)) {
      this.knownSessions.set(session.id, session);
    }
  }

  private resolveSessionCwd(session: NotifySessionLike | undefined): string | undefined {
    if (!session) return undefined;
    if (session.header?.cwd) return session.header.cwd;
    const rootId = this.resolveRootSessionId(session.id);
    return this.knownSessions.get(session.id)?.header?.cwd ?? this.knownSessions.get(rootId)?.header?.cwd;
  }

  private resolveRootSessionId(sessionId: string): string {
    let current = sessionId;
    const seen = new Set<string>();
    while (this.subagentParents.has(current) && !seen.has(current)) {
      seen.add(current);
      const parent = this.subagentParents.get(current);
      if (!parent) break;
      current = parent;
    }
    return current;
  }

  private addTrackedId(map: Map<string, Set<string>>, owner: string, itemId: string): void {
    let set = map.get(owner);
    if (!set) {
      set = new Set<string>();
      map.set(owner, set);
    }
    set.add(itemId);
  }

  private removeTrackedId(map: Map<string, Set<string>>, owner: string, itemId: string): void {
    const set = map.get(owner);
    if (!set) return;
    set.delete(itemId);
    if (set.size === 0) map.delete(owner);
  }

  dispose(): void {
    this.disposed = true;
    for (const pending of this.pendingCompletions.values()) {
      clearTimeout(pending.timer);
    }
    this.pendingCompletions.clear();
    for (const pending of this.pendingChoices.values()) {
      clearTimeout(pending.timer);
    }
    this.pendingChoices.clear();
    this.activeTurns.clear();
    this.taskStartTimes.clear();
    this.lastNotifiedTurn.clear();
    this.activeJobs.clear();
    this.activeWorkflows.clear();
    this.activeSubagents.clear();
    this.subagentParents.clear();
    this.activeGoals.clear();
    this.activePauses.clear();
    this.knownSessions.clear();
    this.lastChoiceNotifiedAt.clear();
  }
}
