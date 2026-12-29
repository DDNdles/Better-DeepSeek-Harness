import type { Session, SessionEvent, SessionId } from '@deepseek-ai/dsh-session';
import { clipText } from '../core/redact.js';
import type { SessionTurnPair } from '../core/types.js';

export type StyleMemorySession = Pick<Session, 'id'> &
  Partial<Pick<Session, 'header' | 'requestHeader'>>;

export interface SessionQuery {
  read(
    id: SessionId,
    options: { projectionMode: 'none'; signal?: AbortSignal },
  ): Promise<{
    events: readonly SessionEvent[];
    [Symbol.dispose](): void;
  }>;
}

export function isSubagentSession(session?: StyleMemorySession | null): boolean {
  if (!session) return false;
  return session.header?.origin === 'subagent' || (session.header?.delegationDepth ?? 0) > 0;
}

export function isSubagentScope(context: any): boolean {
  const header =
    context?.session?.header ?? context?.scope?.session?.header ?? context?.header;
  return header?.origin === 'subagent' || (header?.delegationDepth ?? 0) > 0;
}

function visibleText(blocks: readonly { type: string; text?: string }[], limit: number): string {
  const parts: string[] = [];
  let remaining = limit;
  for (const block of blocks) {
    if (block.type !== 'text' || typeof block.text !== 'string' || !block.text.trim()) continue;
    const part = clipText(block.text, remaining);
    if (!part) continue;
    parts.push(part);
    remaining -= part.length + 1;
    if (remaining < 16) break;
  }
  return parts.join('\n');
}

export function extractUserPrompt(event: SessionEvent<'user/message'>): string {
  const kind: string | undefined = event.data.source?.kind;
  if (event.surfaceOp !== 'append') return '';
  if (kind && kind !== 'user' && kind !== 'user-question-reply') return '';
  return visibleText(event.data.content, 1600);
}

export function extractAssistantReply(event: SessionEvent<'assistant/message'>): string {
  if (event.data.interrupted || event.surfaceOp !== 'append') return '';
  return visibleText(event.data.message.content, 1200);
}

export function collectTurnsFromEvents(events: readonly SessionEvent[]): SessionTurnPair[] {
  const turns: SessionTurnPair[] = [];
  let currentTurn = 0;
  let pendingUser = '';
  let pendingAssistant = '';

  const flush = () => {
    if (!pendingUser) return;
    turns.push({
      turn: currentTurn || turns.length + 1,
      userText: pendingUser,
      ...(pendingAssistant ? { assistantText: pendingAssistant } : {}),
    });
    pendingUser = '';
    pendingAssistant = '';
  };

  for (const event of events) {
    if (event.type === 'turn/start') {
      flush();
      currentTurn = event.data.turn;
      continue;
    }
    if (event.type === 'user/message') {
      const text = extractUserPrompt(event);
      if (text) pendingUser = pendingUser ? `${pendingUser}\n${text}` : text;
      continue;
    }
    if (event.type === 'assistant/message') {
      const text = extractAssistantReply(event);
      if (text) pendingAssistant = text;
      continue;
    }
    if (event.type === 'turn/end') {
      flush();
    }
  }
  flush();
  return turns;
}

export async function querySessionTurns(
  query: SessionQuery | undefined,
  sessionId: string,
  signal?: AbortSignal,
): Promise<SessionTurnPair[]> {
  if (typeof query?.read !== 'function') return [];
  const observation = await query.read(sessionId as SessionId, { projectionMode: 'none', signal });
  try {
    signal?.throwIfAborted();
    return collectTurnsFromEvents(observation.events);
  } finally {
    observation[Symbol.dispose]();
  }
}
