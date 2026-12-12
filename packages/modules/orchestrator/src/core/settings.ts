export const NAME = 'dsh-orchestrator';

export interface Route {
  provider: string;
  model: string;
  reasoningEffort?: string;
}

export interface Pair {
  planner: Route;
  executor: Route;
}

export type Phase = 'plan' | 'execute' | 'replan' | 'single';

export interface Snapshot {
  pair: Pair | null;
  enabled: boolean;
  phase: Phase | null;
}

export function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function identifier(value: unknown, limit: number): string {
  if (typeof value !== 'string' || !value || value.trim() !== value || value.length > limit || /[\r\n\t]/.test(value)) {
    throw new Error('Invalid model route.');
  }
  return value;
}

function parseRoute(value: unknown): Route {
  const input = record(value);
  const provider = identifier(input.provider, 128);
  const model = identifier(input.model, 512);
  return input.reasoningEffort === undefined
    ? { provider, model }
    : { provider, model, reasoningEffort: identifier(input.reasoningEffort, 64) };
}

export function parsePair(value: unknown): Pair {
  const input = record(value);
  return { planner: parseRoute(input.planner), executor: parseRoute(input.executor) };
}

export function sameRoute(first: Route | undefined, second: Route | undefined): boolean {
  return first !== undefined && second !== undefined && first.provider === second.provider
    && first.model === second.model && first.reasoningEffort === second.reasoningEffort;
}
