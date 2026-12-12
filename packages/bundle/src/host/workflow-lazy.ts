import type { Context } from '@deepseek-ai/cordis';

export const name = 'dsh-workflow';
export const inject = [
  'agents', 'subagents', 'sessionPersistence', 'sessionQuery', 'ptcRuntime', 'sandboxPolicy',
  'sandbox', 'subprocess', 'workingDirectory', 'fs', 'tools', 'skills', 'commands', 'llm',
  'typertGateway', 'approval',
] as const;

export async function apply(ctx: Context, config: { dataDir?: string }) {
  const mod = await import('./workflow.js');
  if (ctx.fiber.uid === null) return;
  return await mod.apply(ctx, config);
}
