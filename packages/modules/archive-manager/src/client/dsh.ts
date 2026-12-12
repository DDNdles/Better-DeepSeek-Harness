import type { ComponentType } from 'react';
import type { SessionSummary, Workspace } from './archives.js';

export type Translator = (key: string, params?: Record<string, string | number>) => string;

export interface Source<T> {
  getSnapshot(): T;
  subscribe(listener: () => void): () => void;
}

interface CatalogState {
  readonly phase: 'pending' | 'ready';
}

export interface RpcConnectionLike {
  readonly rpc?: {
    call(path: string, method: string, payload: Record<string, unknown>, signal?: AbortSignal): Promise<unknown>;
  };
}

export interface ArchiveServices {
  readonly locale: Source<{ active: string }>;
  readonly sessions: {
    readonly list: Source<CatalogState & { byId: Readonly<Partial<Record<string, SessionSummary>>> }>;
    refresh?(): void | Promise<void>;
  };
  readonly workspaces: {
    readonly list: Source<CatalogState & {
      items: readonly Workspace[];
      archivedSessionIds: readonly string[];
      state: 'idle' | 'loading' | 'error';
    }>;
    unarchiveSession(id: string): Promise<void>;
  };
  readonly remoteAccess: {
    source(kind: 'session', id: string, endpoint: 'workspace/unarchiveSession'): Source<boolean>;
  };
  readonly connection?: RpcConnectionLike;
  readonly remote?: {
    readonly dshArchiveManager?: {
      deleteSessions?(payload: Record<string, unknown>, signal?: AbortSignal): Promise<unknown>;
    };
  };
  get?(name: string): unknown;
}

interface SettingsSlot<P> {
  name: string;
  id: string;
  order?: number;
  label?: () => string;
  locale: string;
  inject?: () => P;
}

export interface ClientContext extends ArchiveServices {
  readonly locale: ArchiveServices['locale'] & {
    register(namespace: string, dictionaries: Record<string, Record<string, string>>): () => void;
    bind(namespace: string): Translator;
  };
  readonly slots: {
    inject(name: string, install: () => unknown): () => void;
    register<P extends object>(options: SettingsSlot<P>, component: ComponentType<P>): () => void;
  };
  effect(install: () => unknown): void;
}
