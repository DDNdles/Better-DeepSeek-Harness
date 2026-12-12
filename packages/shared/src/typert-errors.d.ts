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
    'agentMd/unauthorized': Record<string, unknown>;
    'agentMd/invalid': Record<string, unknown>;
    'agentMd/not-found': Record<string, unknown>;
    'agentMd/conflict': Record<string, unknown>;
    'agentMd/too-large': Record<string, unknown>;
    'agentMd/io': Record<string, unknown>;
    'agentMd/error': Record<string, unknown>;
    'archive-manager/unauthorized': { endpoint: string };
    'archive-manager/invalid': { endpoint: string };
    'archive-manager/unavailable': { endpoint: string };
    'archive-manager/error': { endpoint: string };
    'clean/unauthorized': Record<string, unknown>;
    'clean/invalid': Record<string, unknown>;
    'clean/error': Record<string, unknown>;
    'followups/unauthorized': { endpoint: string };
    'followups/invalid': { endpoint: string };
    'followups/error': { endpoint: string };
    'modelHub/unauthorized': Record<string, unknown>;
    'modelHub/invalid': Record<string, unknown>;
    'modelHub/error': Record<string, unknown>;
    'notify/invalid': Record<string, unknown>;
    'notify/error': Record<string, unknown>;
    'notify/unauthorized': Record<string, unknown>;
    'orchestrator/denied': Record<string, never>;
    'orchestrator/invalid': Record<string, never>;
    'outputStyle/unauthorized': Record<string, unknown>;
    'outputStyle/invalid': Record<string, unknown>;
    'outputStyle/error': Record<string, unknown>;
    'session-import/unauthorized': Record<string, unknown>;
    'session-import/invalid': Record<string, unknown>;
    'session-import/error': Record<string, unknown>;
    'share/unauthorized': Record<string, unknown>;
    'share/invalid': Record<string, unknown>;
    'share/not-found': Record<string, unknown>;
    'share/error': Record<string, unknown>;
    'side-question/unauthorized': { endpoint: string };
    'side-question/invalid': { endpoint: string };
    'side-question/error': { endpoint: string };
    'skill-manager/unauthorized': Record<string, unknown>;
    'skill-manager/invalid': Record<string, unknown>;
    'skill-manager/error': Record<string, unknown>;
    'toolsearch/unauthorized': Record<string, unknown>;
    'toolsearch/invalid': Record<string, unknown>;
    'toolsearch/error': Record<string, unknown>;
    'usage/invalid': Record<string, unknown>;
    'usage/error': Record<string, unknown>;
    'usage/unauthorized': Record<string, unknown>;
    'workflow/not-found': Record<string, unknown>;
    'workflow/conflict': Record<string, unknown>;
    'workflow/unauthorized': Record<string, unknown>;
    'workflow/error': Record<string, unknown>;
  }
}
