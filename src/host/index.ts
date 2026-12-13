import type { Context } from '@deepseek-ai/cordis';
import type { Session, SessionEvent } from '@deepseek-ai/dsh-session';
import z from '@deepseek-ai/schemastery';
import { SideQuestionRpcService } from './rpc.js';
import { SideQuestionContextService } from './service.js';

interface SystemPromptServiceLike {
  section(section: {
    readonly name: string;
    readonly order: number;
    readonly interpolate?: boolean;
    readonly text: (context: { session?: { id?: string } }) => string;
  }): () => void;
}

export const name = 'dsh-side-question';

/**
 * `systemPrompt` for scoped bounded-context injection and `typertGateway` for RPC.
 */
export const inject = ['systemPrompt', 'typertGateway'] as const;

export const Config = z.object({});

export function apply(ctx: Context): void {
  const service = new SideQuestionContextService(ctx);
  ctx.effect(() => () => service.dispose(), 'dsh-side-question: service');

  const systemPrompt = (ctx as Context & { systemPrompt?: SystemPromptServiceLike }).systemPrompt;
  if (typeof systemPrompt?.section === 'function') {
    ctx.effect(
      () =>
        systemPrompt.section({
          name: 'dsh-side-question:context',
          order: 950,
          interpolate: false,
          text: (assembleContext) => service.renderSystemSection(assembleContext.session?.id),
        }),
      'dsh-side-question: system prompt section',
    );
  }

  const events = ctx as unknown as {
    on(name: string, listener: (...args: unknown[]) => void): () => void;
  };
  events.on('session/event', (session, event) => {
    service.onSessionEvent(session as Session, event as SessionEvent);
  });
  events.on('session/disposed', (session) => {
    service.onSessionDisposed(session as Session);
  });

  ctx.plugin(SideQuestionRpcService, service);
}
