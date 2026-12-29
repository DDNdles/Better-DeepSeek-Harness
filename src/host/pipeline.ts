import crypto from 'node:crypto';
import type { Context } from '@deepseek-ai/cordis';
import { BlockAssembler, type GenerateOptions, type LlmRuntime } from '@deepseek-ai/dsh-llm';
import type { SessionEvent, SessionId, SessionStore } from '@deepseek-ai/dsh-session';
import {
  buildDeterministicSummary,
  buildHandbookMarkdown,
  enforceSummaryContract,
  parsePhase1Json,
  searchRollouts,
  selectActiveRollouts,
} from '../core/consolidator.js';
import {
  buildPhase1Prompt,
  buildPhase2Prompt,
  buildSampleAnalysisPrompt,
  renderExportSkillMarkdown,
  renderInjectedMemoryPrompt,
} from '../core/prompts.js';
import { clipText, sanitizeSlug } from '../core/redact.js';
import {
  MAX_SAMPLE_CHARS,
  type AdHocNote,
  type AdHocNoteAction,
  type LookupHit,
  type Phase1ExtractionResult,
  type RolloutRecord,
  type SessionTurnPair,
  type StyleMemorySettings,
  type StyleMemorySettingsPatch,
  type StyleMemorySnapshot,
  type WritingSample,
} from '../core/types.js';
import {
  extractAssistantReply,
  extractUserPrompt,
  isSubagentScope,
  isSubagentSession,
  type StyleMemorySession,
} from './session.js';
import { StyleMemoryStorage } from './storage.js';

declare module '@deepseek-ai/dsh-llm/types' {
  interface LlmRequestPurposeMap {
    styleMemory: true;
  }
}

export const LLM_TIMEOUT_MS = 25_000;

type HostContext = Pick<Context, 'get'> & {
  emit?: (name: string, ...args: unknown[]) => void;
  logger?: { info?: (msg: string) => void; warn?: (msg: string) => void };
};
type Llm = Pick<LlmRuntime, 'stream'>;
type Route = { provider: string; model: string };

interface ActiveTurnBuffer {
  turn: number;
  userText: string;
  assistantText: string;
}

async function streamText(llm: Llm, request: GenerateOptions, lifetime?: AbortSignal): Promise<string> {
  const timeout = new AbortController();
  const signal = lifetime ? AbortSignal.any([lifetime, timeout.signal]) : timeout.signal;
  const timer = setTimeout(() => timeout.abort(new Error('Style memory LLM request timed out.')), LLM_TIMEOUT_MS);
  try {
    const assembler = new BlockAssembler();
    for await (const chunk of llm.stream({ ...request, signal })) {
      signal.throwIfAborted();
      assembler.push(chunk);
    }
    const finish = assembler.finish;
    if (finish.kind === 'error' || finish.kind === 'aborted') {
      throw new Error(finish.failure?.message ?? `Style memory LLM stream ${finish.kind}.`);
    }
    return assembler
      .blocks()
      .flatMap((block) => (block.type === 'text' ? [block.text] : []))
      .join('\n')
      .trim();
  } finally {
    clearTimeout(timer);
  }
}

function heuristicAnalyzeSample(label: string, sampleText: string): Phase1ExtractionResult {
  const clean = clipText(sampleText, 240);
  const sentences = sampleText.split(/[。！？!?\n]+/).map((s) => s.trim()).filter(Boolean);
  const avgLen =
    sentences.length > 0
      ? Math.round(sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length)
      : clean.length;
  const hasCjk = /[\u4e00-\u9fff]/.test(sampleText);
  const hasBullets = /^\s*[-*•\d]+[.)]?\s+/m.test(sampleText);

  const traits: string[] = [];
  traits.push(hasCjk ? 'Primarily Chinese expression' : 'Primarily English/Latin expression');
  traits.push(avgLen <= 28 ? 'Concise, short-sentence cadence' : 'Detailed multi-clause explanations');
  if (hasBullets) traits.push('Prefers structured bullet lists');

  return {
    shouldSave: clean.length > 0,
    slug: sanitizeSlug(label, 'writing-sample'),
    communicationTraits: traits,
    phrasingSignals: [],
    writingSamples: clean ? [{ label: clipText(label, 60) || 'Writing Sample', excerpt: clean, traits }] : [],
    summaryMarkdown: `- Imported writing sample "${clipText(label, 60)}" (${sampleText.length} chars).`,
  };
}

export class StyleMemoryService {
  private readonly activeTurns = new Map<string, ActiveTurnBuffer>();
  private readonly sessionTurns = new Map<string, SessionTurnPair[]>();
  private readonly sessionCwds = new Map<string, string>();
  private readonly extractedTurnCount = new Map<string, number>();
  private readonly scheduled = new Map<string, NodeJS.Immediate>();
  private readonly activeAbort = new AbortController();
  private queue: Promise<void> = Promise.resolve();
  private pendingJobs = 0;
  private lastError: string | null = null;
  private disposed = false;

  constructor(
    private readonly ctx: HostContext,
    readonly storage: StyleMemoryStorage,
  ) {}

  dispose(): void {
    this.disposed = true;
    this.activeAbort.abort();
    for (const handle of this.scheduled.values()) clearImmediate(handle);
    this.scheduled.clear();
    this.activeTurns.clear();
    this.sessionTurns.clear();
    this.sessionCwds.clear();
  }

  private warn(msg: string): void {
    this.ctx.logger?.warn?.(`[dsh-style-memory] ${msg}`);
  }

  private enqueue<T>(work: () => Promise<T>): Promise<T> {
    this.pendingJobs += 1;
    const next = this.queue.then(work, work);
    this.queue = next.then(
      () => undefined,
      () => undefined,
    );
    return next.finally(() => {
      this.pendingJobs = Math.max(0, this.pendingJobs - 1);
    });
  }

  private resolveRoute(session?: StyleMemorySession): Route | null {
    const active = session?.requestHeader?.()?.config;
    const agents =
      session && !active
        ? (this.ctx.get('agents') as { get(id: SessionId): { options?: Partial<Route> } | undefined } | undefined)
        : undefined;
    const current = active ?? (session && agents?.get(session.id)?.options);
    const defaults = this.ctx.get('agentDefaultModel') as { currentSelection(): Route } | undefined;
    const selected = current?.provider && current.model ? current : defaults?.currentSelection?.();
    if (!selected?.provider || !selected.model) return null;
    return { provider: selected.provider, model: selected.model };
  }

  private resolveLlm(): Llm | null {
    const llm = this.ctx.get('llm') as Llm | undefined;
    return typeof llm?.stream === 'function' ? llm : null;
  }

  private liveSession(sessionId: string): StyleMemorySession | undefined {
    const sessions = this.ctx.get('sessions') as Pick<SessionStore, 'get'> | undefined;
    return sessions?.get?.(sessionId as SessionId);
  }

  renderSystemPrompt(scope?: any): string {
    const settings = this.storage.getSettings();
    if (!settings.applyToSubagents && isSubagentScope(scope)) return '';
    return renderInjectedMemoryPrompt(this.storage.getSummaryMarkdown(), settings);
  }

  getSettings(): StyleMemorySettings {
    return this.storage.getSettings();
  }

  updateSettings(patch: StyleMemorySettingsPatch): StyleMemorySnapshot {
    this.storage.updateSettings(patch);
    this.ctx.emit?.('system-prompt/change');
    return this.getSnapshot();
  }

  getSnapshot(): StyleMemorySnapshot {
    const settings = this.storage.getSettings();
    const rollouts = this.storage.getRollouts();
    const notes = this.storage.getNotes();
    const summaryMarkdown = this.storage.getSummaryMarkdown();
    const handbookMarkdown = this.storage.getHandbookMarkdown();
    const signalCount = rollouts.reduce((sum, r) => sum + r.phrasingSignals.length, 0);
    const sampleCount = rollouts.reduce((sum, r) => sum + r.writingSamples.length, 0);
    const summaryBytes = new TextEncoder().encode(summaryMarkdown).byteLength;

    return {
      settings,
      summaryMarkdown,
      handbookMarkdown,
      rollouts,
      notes,
      lastConsolidatedAt: this.storage.getLastConsolidatedAt(),
      lastError: this.lastError,
      busy: this.pendingJobs > 0,
      stats: {
        rolloutCount: rollouts.length,
        signalCount,
        sampleCount,
        noteCount: notes.length,
        summaryBytes,
        totalLookups: this.storage.getTotalLookups(),
      },
    };
  }

  onSessionDisposed(session: StyleMemorySession): void {
    const handle = this.scheduled.get(session.id);
    if (handle) clearImmediate(handle);
    this.scheduled.delete(session.id);
    this.activeTurns.delete(session.id);
    this.sessionTurns.delete(session.id);
    this.sessionCwds.delete(session.id);
  }

  onSessionEvent(session: StyleMemorySession, event: SessionEvent): void {
    if (this.disposed || isSubagentSession(session)) return;
    const settings = this.storage.getSettings();
    if (!settings.enabled || !settings.autoLearn) return;

    if (session.header?.cwd) {
      this.sessionCwds.set(session.id, session.header.cwd);
    }

    if (event.type === 'turn/start') {
      const handle = this.scheduled.get(session.id);
      if (handle) clearImmediate(handle);
      this.scheduled.delete(session.id);
      this.activeTurns.set(session.id, { turn: event.data.turn, userText: '', assistantText: '' });
      return;
    }

    const active = this.activeTurns.get(session.id);
    if (!active) return;

    if (event.type === 'user/message') {
      const text = extractUserPrompt(event);
      if (text) active.userText = active.userText ? `${active.userText}\n${text}` : text;
      return;
    }

    if (event.type === 'assistant/message') {
      if (active.turn === event.data.turn) {
        active.assistantText = extractAssistantReply(event) || active.assistantText;
      }
      return;
    }

    if (event.type !== 'turn/end') return;
    this.activeTurns.delete(session.id);
    if (event.data.reason.kind !== 'completed' || !active.userText) return;

    const history = (this.sessionTurns.get(session.id) ?? []).filter((t) => t.turn !== active.turn);
    const updated = [
      ...history,
      {
        turn: active.turn,
        userText: active.userText,
        ...(active.assistantText ? { assistantText: active.assistantText } : {}),
      },
    ].slice(-20);
    this.sessionTurns.set(session.id, updated);

    const lastExtracted = this.extractedTurnCount.get(session.id) ?? 0;
    const enoughTurns = updated.length >= settings.minTurnsPerSession;
    const hasNewTurns = updated.length >= lastExtracted + settings.minTurnsPerSession || lastExtracted === 0;
    if (!enoughTurns || !hasNewTurns) return;

    const existingHandle = this.scheduled.get(session.id);
    if (existingHandle) clearImmediate(existingHandle);
    const snapshotTurns = updated.map((t) => ({ ...t }));
    const cwd = this.sessionCwds.get(session.id);
    const handle = setImmediate(() => {
      this.scheduled.delete(session.id);
      if (this.disposed) return;
      void this.extractSessionAndConsolidate(session.id, snapshotTurns, cwd, session).catch((err) => {
        this.lastError = err instanceof Error ? err.message : String(err);
        this.warn(`background extraction failed: ${this.lastError}`);
      });
    });
    this.scheduled.set(session.id, handle);
  }

  extractSessionAndConsolidate(
    sessionId: string,
    turns: readonly SessionTurnPair[],
    cwd?: string,
    session?: StyleMemorySession,
    signal?: AbortSignal,
  ): Promise<StyleMemorySnapshot> {
    return this.enqueue(async () => {
      if (this.disposed) return this.getSnapshot();
      const llm = this.resolveLlm();
      const route = this.resolveRoute(session ?? this.liveSession(sessionId));
      if (!llm || !route) {
        return this.getSnapshot();
      }
      const prompt = buildPhase1Prompt(sessionId, turns, cwd);
      const raw = await streamText(
        llm,
        {
          ...route,
          ...prompt,
          temperature: 0.2,
          maxTokens: 1200,
          purpose: 'styleMemory',
          sessionId: sessionId as SessionId,
        },
        signal ?? this.activeAbort.signal,
      );
      const extracted = parsePhase1Json(raw, `session-${sessionId.slice(0, 8)}`);
      this.extractedTurnCount.set(sessionId, turns.length);
      this.lastError = null;

      if (!extracted.shouldSave) {
        return this.getSnapshot();
      }

      const now = Date.now();
      const samples: WritingSample[] = extracted.writingSamples.map((s, idx) => ({
        id: `sample-${now.toString(36)}-${idx}`,
        label: s.label,
        excerpt: s.excerpt,
        traits: s.traits,
        source: 'conversation',
        createdAt: now,
      }));

      const record: RolloutRecord = {
        sessionId,
        slug: extracted.slug,
        ...(cwd ? { cwd } : {}),
        turnCount: turns.length,
        updatedAt: now,
        extractedAt: now,
        usageCount: this.storage.getRollout(sessionId)?.usageCount ?? 0,
        lastUsedAt: this.storage.getRollout(sessionId)?.lastUsedAt,
        communicationTraits: extracted.communicationTraits,
        phrasingSignals: extracted.phrasingSignals,
        writingSamples: samples,
        summaryMarkdown: extracted.summaryMarkdown,
      };
      this.storage.upsertRollout(record);
      await this.runPhase2Unlocked(signal ?? this.activeAbort.signal);
      return this.getSnapshot();
    });
  }

  consolidateNow(signal?: AbortSignal): Promise<StyleMemorySnapshot> {
    return this.enqueue(async () => {
      if (this.disposed) return this.getSnapshot();
      await this.runPhase2Unlocked(signal ?? this.activeAbort.signal);
      return this.getSnapshot();
    });
  }

  private async runPhase2Unlocked(signal?: AbortSignal): Promise<void> {
    const settings = this.storage.getSettings();
    const allRollouts = this.storage.getRollouts();
    const activeRollouts = selectActiveRollouts(allRollouts, settings.maxUnusedDays);
    const notes = this.storage.getNotes();
    const handbook = buildHandbookMarkdown(activeRollouts, notes);

    if (activeRollouts.length === 0 && notes.length === 0) {
      this.storage.saveConsolidated('', handbook);
      this.lastError = null;
      this.ctx.emit?.('system-prompt/change');
      return;
    }

    const llm = this.resolveLlm();
    const route = this.resolveRoute();
    let summary: string;
    if (llm && route) {
      try {
        const prompt = buildPhase2Prompt(activeRollouts, notes, this.storage.getSummaryMarkdown());
        const raw = await streamText(
          llm,
          {
            ...route,
            ...prompt,
            temperature: 0.2,
            maxTokens: 1600,
            purpose: 'styleMemory',
          },
          signal,
        );
        summary = enforceSummaryContract(raw, settings.maxSummaryBytes);
        this.lastError = null;
      } catch (err) {
        this.lastError = err instanceof Error ? err.message : String(err);
        this.warn(`Phase 2 LLM fallback to deterministic merge: ${this.lastError}`);
        summary = buildDeterministicSummary(activeRollouts, notes, settings.maxSummaryBytes);
      }
    } else {
      summary = buildDeterministicSummary(activeRollouts, notes, settings.maxSummaryBytes);
      this.lastError = null;
    }

    this.storage.saveConsolidated(summary, handbook);
    this.ctx.emit?.('system-prompt/change');
  }

  analyzeSample(input: { label?: string; text: string }, signal?: AbortSignal): Promise<StyleMemorySnapshot> {
    return this.enqueue(async () => {
      const text = (input.text ?? '').trim();
      if (!text) throw new Error('Writing sample text cannot be empty.');
      const clipped = text.slice(0, MAX_SAMPLE_CHARS);
      const label = clipText(input.label || 'Writing Sample', 60) || 'Writing Sample';

      const llm = this.resolveLlm();
      const route = this.resolveRoute();
      let extracted: Phase1ExtractionResult;
      if (llm && route) {
        try {
          const prompt = buildSampleAnalysisPrompt(label, clipped);
          const raw = await streamText(
            llm,
            {
              ...route,
              ...prompt,
              temperature: 0.2,
              maxTokens: 1000,
              purpose: 'styleMemory',
            },
            signal ?? this.activeAbort.signal,
          );
          extracted = parsePhase1Json(raw, sanitizeSlug(label, 'writing-sample'));
          if (!extracted.shouldSave) {
            extracted = heuristicAnalyzeSample(label, clipped);
          }
        } catch {
          extracted = heuristicAnalyzeSample(label, clipped);
        }
      } else {
        extracted = heuristicAnalyzeSample(label, clipped);
      }

      const now = Date.now();
      const sessionId = `sample-${now.toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
      const samples: WritingSample[] = (
        extracted.writingSamples.length > 0
          ? extracted.writingSamples
          : [{ label, excerpt: clipText(clipped, 240), traits: extracted.communicationTraits.slice(0, 3) }]
      ).map((s, idx) => ({
        id: `sample-${now.toString(36)}-${idx}`,
        label: s.label || label,
        excerpt: s.excerpt,
        traits: s.traits,
        source: 'imported',
        createdAt: now,
      }));

      this.storage.upsertRollout({
        sessionId,
        slug: extracted.slug || sanitizeSlug(label, 'writing-sample'),
        turnCount: 1,
        updatedAt: now,
        extractedAt: now,
        usageCount: 1,
        lastUsedAt: now,
        communicationTraits: extracted.communicationTraits,
        phrasingSignals: extracted.phrasingSignals,
        writingSamples: samples,
        summaryMarkdown: extracted.summaryMarkdown || `- Imported writing sample: ${label}`,
      });

      await this.runPhase2Unlocked(signal ?? this.activeAbort.signal);
      return this.getSnapshot();
    });
  }

  addNote(input: { action: AdHocNoteAction; quote?: string; text: string }): Promise<{
    note: AdHocNote;
    snapshot: StyleMemorySnapshot;
  }> {
    return this.enqueue(async () => {
      const note = this.storage.addNote(input);
      await this.runPhase2Unlocked(this.activeAbort.signal);
      return { note, snapshot: this.getSnapshot() };
    });
  }

  removeNote(id: string): Promise<StyleMemorySnapshot> {
    return this.enqueue(async () => {
      this.storage.removeNote(id);
      await this.runPhase2Unlocked(this.activeAbort.signal);
      return this.getSnapshot();
    });
  }

  deleteRollout(sessionId: string): Promise<StyleMemorySnapshot> {
    return this.enqueue(async () => {
      this.storage.deleteRollout(sessionId);
      await this.runPhase2Unlocked(this.activeAbort.signal);
      return this.getSnapshot();
    });
  }

  resetAll(): Promise<StyleMemorySnapshot> {
    return this.enqueue(async () => {
      this.storage.resetAll();
      this.extractedTurnCount.clear();
      this.lastError = null;
      this.ctx.emit?.('system-prompt/change');
      return this.getSnapshot();
    });
  }

  lookup(query: string, limit = 5): LookupHit[] {
    const rollouts = this.storage.getRollouts();
    const hits = searchRollouts(rollouts, query, limit);
    if (hits.length > 0) {
      this.storage.recordLookupHits(hits.map((h) => h.sessionId));
      for (const hit of hits) {
        hit.usageCount += 1;
      }
    }
    return hits;
  }

  exportSkill(): { filename: string; content: string } {
    const settings = this.storage.getSettings();
    const summary = this.storage.getSummaryMarkdown();
    const content = renderExportSkillMarkdown(
      summary,
      settings.mode,
      this.storage.getLastConsolidatedAt() ?? Date.now(),
    );
    return { filename: 'write-like-me/SKILL.md', content };
  }
}
