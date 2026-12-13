import { SessionId } from '@deepseek-ai/dsh-session';
import type { SessionEventRecord, SessionHeaderData } from './types.js';

function isMissingSessionStore(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error as NodeJS.ErrnoException).code === 'ERR_MODULE_NOT_FOUND' &&
    error.message.includes('@deepseek-ai/dsh-session-store')
  );
}

export async function validateDshSessionLog(
  header: SessionHeaderData,
  events: readonly SessionEventRecord[],
): Promise<void> {
  try {
    const store = await import('@deepseek-ai/dsh-session-store');
    store.validateSessionLog(header as any, events as any);
    return;
  } catch (error) {
    if (!isMissingSessionStore(error)) throw error;
  }

  const legacy = await import('@deepseek-ai/dsh-session');
  const session = (legacy as { Session?: { create?: (...args: any[]) => unknown } }).Session;
  if (typeof session?.create !== 'function') {
    throw new Error(
      'DSH session validation is unavailable. Install @deepseek-ai/dsh-session-store for DSH 0.3.x.',
    );
  }
  session.create(SessionId(header.id), events as any, header as any);
}
