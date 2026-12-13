import { randomUUID } from 'node:crypto';
import { ToolExecutionPipeline } from '@deepseek-ai/dsh-tools/pipeline';
import { renderValidationCorrectionHint } from '../core/description.js';
import type { ToolSchemaLike } from '../core/types.js';

export interface DeferredExecutionResult {
  readonly isError: boolean;
  readonly content: readonly Record<string, unknown>[];
  readonly errorMessage?: string;
  readonly additionalContexts?: readonly unknown[];
  readonly concludesTurn?: boolean;
}

function isInvalidArgsResult(result: any): boolean {
  const code = result?.error?.info?.code ?? result?.error?.code;
  if (code === 'INVALID_TOOL_ARGUMENTS') return true;
  const msg = String(result?.error?.message ?? '');
  return /\binvalid arguments?\b|\bschema\b|\brequired\b/i.test(msg);
}

function extractTextFromBlocks(content: unknown): string {
  if (!Array.isArray(content)) return '';
  return content
    .filter((block: any) => block && block.type === 'text' && typeof block.text === 'string')
    .map((block: any) => block.text)
    .join('\n');
}

/**
 * Execute an unwrapped deferred tool through DSH's real `ToolExecutionPipeline`,
 * preserving pre-execute policies, user approval prompts, guards, signal fusion,
 * post-execute hooks, output schema validation, and result presentation.
 */
export async function executeDeferredTarget(params: {
  readonly ctx: any;
  readonly targetDef: any;
  readonly targetSchema: ToolSchemaLike;
  readonly targetInput: Record<string, unknown>;
  readonly outerExec: any;
  readonly wasDiscovered: boolean;
  readonly resolveTarget?: () => any;
}): Promise<DeferredExecutionResult> {
  const { ctx, targetDef, targetSchema, targetInput, outerExec, wasDiscovered, resolveTarget } = params;
  const nestedCallId = `${String(outerExec?.callId ?? 'deferred')}:${randomUUID().slice(0, 8)}`;

  if (!ctx?.tools || !ctx?.events) {
    throw new Error('Deferred execution requires the DSH 0.3 tool pipeline.');
  }
  const pipeline = new ToolExecutionPipeline(ctx, {
    get: (name, _agent, toolStep) => {
      if (name !== targetDef.name) return undefined;
      const current = resolveTarget ? resolveTarget() : targetDef;
      return toolStep?.declares(current) === false ? undefined : current;
    },
  });
  const rawExec = {
    callId: nestedCallId as any,
    rootCallId: outerExec?.rootCallId ?? outerExec?.callId ?? (nestedCallId as any),
    ...(outerExec?.token !== undefined
      ? { parent: { token: outerExec.token, host: outerExec.host } }
      : {}),
    name: targetDef.name,
    arguments: targetInput,
    ...(outerExec?.agent !== undefined ? { agent: outerExec.agent } : {}),
    signal: outerExec?.signal ?? new AbortController().signal,
  };

  const prepared = await pipeline.prepare(rawExec);
  const outcome = prepared.kind === 'dispatch'
    ? await pipeline.dispatch(prepared.exec)
    : prepared;
  const finalResult = await pipeline.complete(prepared.exec, outcome);

  const isError = finalResult?.isError === true;
  const rawContent: Record<string, unknown>[] = Array.isArray(finalResult?.content)
    ? finalResult.content.map((block: any) => ({ ...block }))
    : [];

  if (isError) {
    const baseError =
      typeof finalResult?.error?.message === 'string' && finalResult.error.message.length > 0
        ? finalResult.error.message
        : extractTextFromBlocks(rawContent) || `Deferred tool "${targetDef.name}" failed.`;
    const errorMessage =
      !wasDiscovered && isInvalidArgsResult(finalResult)
        ? renderValidationCorrectionHint(targetSchema, 'local', baseError)
        : baseError;
    return {
      isError: true,
      errorMessage,
      content: [{ type: 'text', text: errorMessage }],
      ...(Array.isArray(finalResult?.additionalContexts)
        ? { additionalContexts: finalResult.additionalContexts }
        : {}),
    };
  }

  return {
    isError: false,
    content: rawContent.length > 0 ? rawContent : [{ type: 'text', text: 'OK' }],
    ...(Array.isArray(finalResult?.additionalContexts)
      ? { additionalContexts: finalResult.additionalContexts }
      : {}),
    ...(finalResult?.concludesTurn === true ? { concludesTurn: true } : {}),
  };
}
