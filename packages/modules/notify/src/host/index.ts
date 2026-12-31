import os from 'node:os';
import path from 'node:path';
import Schema from '@deepseek-ai/schemastery';
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths';
import { NotifyRpcService } from './rpc.js';
import { NotifyService, type NotifyAgentLike, type SessionActivityEntry } from './service.js';

export const name = 'dsh-notify';
export const inject = ['typertGateway'];
export const Config = Schema.object({
  dataDir: Schema.string().default(''),
  dshHome: Schema.string().default(''),
});

export interface NotifyPluginConfig {
  dataDir?: string;
  dshHome?: string;
}

function resolveEffectiveDshHome(config: NotifyPluginConfig): string {
  const explicit = typeof config?.dshHome === 'string' ? config.dshHome.trim() : '';
  if (explicit) return path.resolve(explicit);
  try {
    return resolveDshHome();
  } catch {
    const envHome = typeof process.env.DSH_HOME === 'string' ? process.env.DSH_HOME.trim() : '';
    return envHome ? path.resolve(envHome) : path.join(os.homedir(), '.dsh');
  }
}

function resolveDataDir(dshHome: string, config: NotifyPluginConfig): string {
  const configured = typeof config?.dataDir === 'string' ? config.dataDir.trim() : '';
  if (configured) return path.resolve(configured);
  return path.join(dshHome, 'dsh-notify');
}

function resolveLiveAgent(ctx: any, sessionId: string): NotifyAgentLike | undefined {
  try {
    const agents = typeof ctx?.get === 'function' ? ctx.get('agents') : ctx?.agents;
    if (agents && typeof agents.get === 'function') {
      return agents.get(sessionId) as NotifyAgentLike | undefined;
    }
  } catch {
    // Optional service absent in minimal contexts.
  }
  return undefined;
}

async function queryHostSessionActivity(
  ctx: any,
  sessionId: string,
): Promise<readonly SessionActivityEntry[]> {
  if (typeof ctx?.waterfall !== 'function') return [];
  try {
    const result = await ctx.waterfall(
      'workspace/session-activity',
      { sessionId },
      () => Promise.resolve([]),
    );
    return Array.isArray(result) ? (result as SessionActivityEntry[]) : [];
  } catch {
    return [];
  }
}

export function apply(ctx: any, config: NotifyPluginConfig = {}) {
  const dshHome = resolveEffectiveDshHome(config);
  const dataDir = resolveDataDir(dshHome, config);

  const service = new NotifyService({
    dataDir,
    logger: ctx.logger,
    getAgent: (sessionId) => resolveLiveAgent(ctx, sessionId),
    querySessionActivity: (sessionId) => queryHostSessionActivity(ctx, sessionId),
  });

  ctx.effect(() => () => service.dispose(), 'dsh-notify: service lifecycle');

  if (typeof ctx.on === 'function') {
    ctx.on('session/event', (session: unknown, event: unknown) => {
      service.onSessionEvent(session, event);
    });
    ctx.on('session/disposed', (session: unknown) => {
      service.onSessionDisposed(session);
    });

    // Agent loop & background work lifecycle hooks (DSH 0.4)
    ctx.on('agent/status', (payload: unknown) => {
      service.onAgentStatus(payload);
    });
    ctx.on('agent/inbox/inserted', (payload: unknown) => {
      service.onAgentInboxInserted(payload);
    });
    ctx.on('agent/error', (payload: unknown) => {
      service.onAgentError(payload);
    });
    ctx.on('subagent/start', (info: unknown) => {
      service.onSubagentStart(info);
    });
    ctx.on('subagent/end', (info: unknown) => {
      service.onSubagentEnd(info);
    });
    ctx.on('goal/activation-changed', (payload: unknown) => {
      service.onGoalActivationChanged(payload);
    });

    // User choice / confirmation hooks (pass-through observers, never intercepting decisions)
    ctx.on(
      'approval/request',
      async (req: unknown, next: () => Promise<unknown>) => {
        const stop = service.observeApprovalRequest(req);
        try {
          return await next();
        } finally {
          stop();
        }
      },
      { prepend: true },
    );
    ctx.on(
      'user-questions/request',
      async (req: unknown, next: () => Promise<unknown>) => {
        const stop = service.observeUserQuestionsRequest(req);
        try {
          return await next();
        } finally {
          stop();
        }
      },
      { prepend: true },
    );
    ctx.on('agent/paused', (payload: unknown) => {
      service.onAgentPaused(payload);
    });
    ctx.on('agent/resumed', (payload: unknown) => {
      service.onAgentResumed(payload);
    });
    ctx.on('cordis/request-run', (request: unknown) => {
      service.onCordisRequestRun(request);
    });
    ctx.on('cordis/request-run-resolved', (resolved: unknown) => {
      service.onCordisRequestRunResolved(resolved);
    });
  }

  new NotifyRpcService(ctx, service);

  ctx.logger?.info?.(`[dsh-notify] active (dataDir=${dataDir})`);
}
