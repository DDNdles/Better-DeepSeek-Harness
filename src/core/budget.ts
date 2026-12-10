import { createHash } from 'node:crypto';
import { DEFAULT_CHAIN_BUDGET_BYTES, DEFAULT_MAX_SOURCE_BYTES } from './types.js';

export function utf8ByteLength(text: string): number {
  return Buffer.byteLength(text, 'utf8');
}

export function countLines(text: string): number {
  if (text.length === 0) return 0;
  let count = 1;
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) count += 1;
  }
  return count;
}

export function contentSha256(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

/**
 * Matches `@deepseek-ai/dsh-agent-instructions`'s trimmed-content deduplication digest.
 */
export function trimmedInstructionDigest(text: string): string {
  return createHash('sha256').update(text.trim(), 'utf8').digest('hex');
}

export interface BudgetStatus {
  bytes: number;
  maxBytes: number;
  percent: number;
  level: 'ok' | 'warning' | 'danger';
  overSourceLimit: boolean;
}

export function evaluateBudget(
  bytes: number,
  maxBytes: number = DEFAULT_CHAIN_BUDGET_BYTES,
  maxSourceBytes: number = DEFAULT_MAX_SOURCE_BYTES,
): BudgetStatus {
  const safeMax = Number.isFinite(maxBytes) && maxBytes > 0 ? maxBytes : DEFAULT_CHAIN_BUDGET_BYTES;
  const safeBytes = Math.max(0, Math.trunc(bytes));
  const percent = Math.round((safeBytes / safeMax) * 100);
  const overSourceLimit = safeBytes > maxSourceBytes;
  const level: BudgetStatus['level'] =
    overSourceLimit || safeBytes > safeMax ? 'danger' : percent >= 80 ? 'warning' : 'ok';
  return {
    bytes: safeBytes,
    maxBytes: safeMax,
    percent,
    level,
    overSourceLimit,
  };
}

export function formatBytes(bytes: number): string {
  const value = Math.max(0, bytes);
  if (value < 1024) return `${value} B`;
  const kb = value / 1024;
  if (kb < 1024) return `${kb >= 10 ? kb.toFixed(0) : kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
