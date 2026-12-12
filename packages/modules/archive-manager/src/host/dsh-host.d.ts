declare module '@deepseek-ai/dsh-typert-protocol' {
  export type RemoteErrorCode = string;

  export class RemoteError extends Error {
    readonly code: RemoteErrorCode;
    readonly details?: Record<string, unknown>;
    readonly isDSHRemoteError: true;
    constructor(
      code: RemoteErrorCode,
      message: string,
      details?: Record<string, unknown>,
      options?: { cause?: unknown },
    );
  }

  export class TypertRemoteService {
    protected readonly ctx: unknown;
    constructor(ctx: unknown, name: string);
  }

  export function Remote<This, Args extends unknown[], Return>(
    value: (this: This, ...args: Args) => Return,
    context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Return>,
  ): void;
}
