import type {} from '@deepseek-ai/dsh-typert-protocol/types';

/**
 * Centralized Typert RemoteErrorDetailsMap declarations for the monorepo so
 * TypeScript merges all module error codes deterministically regardless of
 * module import order.
 */
declare module '@deepseek-ai/dsh-typert-protocol/types' {
  interface RemoteErrorDetailsMap {
    'bdsh/invalid': Record<string, unknown>;
    'bdsh/unauthorized': Record<string, unknown>;
    'bdsh/error': Record<string, unknown>;
    'notify/invalid': Record<string, unknown>;
    'notify/error': Record<string, unknown>;
    'notify/unauthorized': Record<string, unknown>;
    'side-question/unauthorized': { endpoint: string };
    'side-question/invalid': { endpoint: string };
    'side-question/error': { endpoint: string };
  }
}
