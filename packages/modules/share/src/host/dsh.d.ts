import type { SessionStore } from '@deepseek-ai/dsh-session';
import type {
  FileAttachmentRefLike,
  ImageAttachmentRefLike,
  SessionEventRecord,
  SessionHeaderData,
} from '../core/types.js';

export interface HostFetchRoute {
  readonly path: string;
  readonly methods: readonly ('GET' | 'HEAD' | 'POST' | 'PUT' | 'DELETE')[];
  readonly requestBody: 'buffered' | 'streaming';
  readonly fetch: (request: Request) => Promise<Response>;
}

export interface HostConnectionService {
  readonly fetch: {
    register(route: HostFetchRoute): () => Promise<void> | void;
  };
}

export interface HostSessionHandle {
  readonly header: SessionHeaderData;
  read(offset?: number, length?: number, options?: { signal?: AbortSignal }): Promise<{
    readonly events: readonly SessionEventRecord[];
  }>;
  append(events: readonly SessionEventRecord[]): Promise<void>;
  flush(): Promise<void>;
  close(): Promise<void>;
}

export interface HostSessionPersistence {
  open(id: string, mode: 'read' | 'write', options?: { signal?: AbortSignal }): Promise<HostSessionHandle>;
  create(header: SessionHeaderData, options?: { signal?: AbortSignal }): Promise<HostSessionHandle>;
  stat?(id: string, options?: { signal?: AbortSignal }): Promise<unknown>;
}

export interface HostSessionLineageNode {
  readonly session: {
    readonly header: SessionHeaderData;
  };
  readonly descendants: readonly HostSessionLineageNode[];
}

export interface HostSessionQueryEngine {
  traceSession(id: string, signal?: AbortSignal): Promise<{
    readonly descendants: readonly HostSessionLineageNode[];
  }>;
}

export type HostSessionStore = Pick<SessionStore, 'get' | 'flush' | 'messageProjections'>;

export interface HostAttachmentStore {
  readImage(ref: ImageAttachmentRefLike, signal?: AbortSignal): Promise<{
    readonly ref: ImageAttachmentRefLike;
    readonly data: Uint8Array;
  }>;
  readFileStream?(ref: FileAttachmentRefLike, signal?: AbortSignal): AsyncIterable<Uint8Array>;
  saveImage(input: {
    readonly data: Uint8Array;
    readonly mediaType: ImageAttachmentRefLike['mediaType'];
    readonly name?: string;
  }): Promise<ImageAttachmentRefLike>;
  saveFile?(input: {
    readonly data: Uint8Array;
    readonly name?: string;
  }): Promise<FileAttachmentRefLike>;
}

export interface HostWorkspace {
  readonly id: string;
  readonly path: string;
  readonly title?: string;
  attachSession(id: string): Promise<void>;
}

export interface HostWorkspaceRegistry {
  get(id: string): HostWorkspace | undefined;
  list?(): readonly HostWorkspace[];
}
