import fs from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import {
  agentsHomeDisplay,
  dshHomeDisplay,
  resolveAgentsHome,
  resolveDshHome,
} from '@deepseek-ai/dsh-home-paths';
import {
  contentSha256,
  countLines,
  evaluateBudget,
  trimmedInstructionDigest,
  utf8ByteLength,
} from '../core/budget.js';
import {
  GLOBAL_AGENTS_TARGET_ID,
  GLOBAL_DSH_TARGET_ID,
  candidateTier,
  makeWorkspaceTargetId,
  parseTargetId,
} from '../core/targets.js';
import {
  ALL_WORKSPACE_CANDIDATES,
  DEFAULT_CHAIN_BUDGET_BYTES,
  DEFAULT_MAX_SOURCE_BYTES,
  USER_GLOBAL_FILE,
  type DeleteDocumentRequest,
  type DeleteDocumentResult,
  type InstructionDocument,
  type InstructionOverview,
  type InstructionScopeKind,
  type InstructionTargetSummary,
  type SaveDocumentRequest,
  type SaveDocumentResult,
  type WorkspaceCandidateName,
  type WorkspaceSummary,
} from '../core/types.js';

export interface HostWorkspaceLike {
  readonly id: string;
  readonly path: string;
  readonly title?: string;
}

export interface AgentMdServiceOptions {
  dshHome?: string;
  agentsHome?: string;
  chainMaxBytes?: number;
  maxSourceBytes?: number;
}

export class AgentMdError extends Error {
  constructor(
    readonly code: 'agentMd/invalid' | 'agentMd/not-found' | 'agentMd/conflict' | 'agentMd/too-large' | 'agentMd/io',
    message: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'AgentMdError';
  }
}

interface ResolvedTarget {
  id: string;
  scope: InstructionScopeKind;
  tier: 'base' | 'local';
  fileName: string;
  displayPath: string;
  absolutePath: string;
  workspaceId?: string;
  workspaceTitle?: string;
}

interface ProbedFile {
  exists: boolean;
  bytes: number;
  lines: number;
  mtimeMs: number | null;
  hash: string | null;
  trimmedDigest: string | null;
  content: string;
  exceedsSourceLimit: boolean;
}

function isMissingError(error: unknown): boolean {
  const code = (error as NodeJS.ErrnoException | undefined)?.code;
  return code === 'ENOENT' || code === 'ENOTDIR';
}

export class AgentMdService {
  readonly dshHome: string;
  readonly dshDisplay: string;
  readonly agentsHome: string;
  readonly agentsDisplay: string;
  readonly chainMaxBytes: number;
  readonly maxSourceBytes: number;

  constructor(
    private readonly ctx: any,
    options: AgentMdServiceOptions = {},
  ) {
    this.dshHome = resolveDshHome(options.dshHome?.trim() ? options.dshHome.trim() : undefined);
    this.agentsHome = resolveAgentsHome(options.agentsHome?.trim() ? options.agentsHome.trim() : undefined);
    this.dshDisplay = dshHomeDisplay(this.dshHome);
    this.agentsDisplay = agentsHomeDisplay(this.agentsHome);
    this.chainMaxBytes =
      typeof options.chainMaxBytes === 'number' && Number.isFinite(options.chainMaxBytes) && options.chainMaxBytes > 0
        ? Math.trunc(options.chainMaxBytes)
        : DEFAULT_CHAIN_BUDGET_BYTES;
    this.maxSourceBytes =
      typeof options.maxSourceBytes === 'number' && Number.isFinite(options.maxSourceBytes) && options.maxSourceBytes > 0
        ? Math.trunc(options.maxSourceBytes)
        : DEFAULT_MAX_SOURCE_BYTES;
  }

  private listHostWorkspaces(): HostWorkspaceLike[] {
    try {
      const registry = typeof this.ctx?.get === 'function' ? this.ctx.get('workspaces') : this.ctx?.workspaces;
      if (!registry || typeof registry.list !== 'function') return [];
      const items = registry.list();
      if (!Array.isArray(items)) return [];
      const out: HostWorkspaceLike[] = [];
      for (const item of items) {
        if (!item || typeof item.id !== 'string' || typeof item.path !== 'string') continue;
        const resolvedPath = path.resolve(item.path);
        const title =
          typeof item.title === 'string' && item.title.trim().length > 0
            ? item.title.trim()
            : path.basename(resolvedPath) || resolvedPath;
        out.push({ id: item.id, path: resolvedPath, title });
      }
      return out;
    } catch {
      return [];
    }
  }

  private buildGlobalTargets(): ResolvedTarget[] {
    return [
      {
        id: GLOBAL_DSH_TARGET_ID,
        scope: 'global-dsh',
        tier: 'base',
        fileName: USER_GLOBAL_FILE,
        displayPath: `${this.dshDisplay}/${USER_GLOBAL_FILE}`,
        absolutePath: path.join(this.dshHome, USER_GLOBAL_FILE),
      },
      {
        id: GLOBAL_AGENTS_TARGET_ID,
        scope: 'global-agents',
        tier: 'base',
        fileName: USER_GLOBAL_FILE,
        displayPath: `${this.agentsDisplay}/${USER_GLOBAL_FILE}`,
        absolutePath: path.join(this.agentsHome, USER_GLOBAL_FILE),
      },
    ];
  }

  private buildWorkspaceTarget(ws: HostWorkspaceLike, fileName: WorkspaceCandidateName): ResolvedTarget {
    return {
      id: makeWorkspaceTargetId(ws.id, fileName),
      scope: 'workspace',
      tier: candidateTier(fileName),
      fileName,
      displayPath: `${ws.title}/${fileName}`,
      absolutePath: path.join(ws.path, fileName),
      workspaceId: ws.id,
      workspaceTitle: ws.title,
    };
  }

  private resolveTarget(targetId: string): ResolvedTarget {
    const parsed = parseTargetId(targetId);
    if (!parsed) {
      throw new AgentMdError('agentMd/invalid', `Invalid instruction target id: "${String(targetId)}"`, { targetId });
    }
    if (parsed.kind === 'global-dsh') return this.buildGlobalTargets()[0];
    if (parsed.kind === 'global-agents') return this.buildGlobalTargets()[1];
    const ws = this.listHostWorkspaces().find((item) => item.id === parsed.workspaceId);
    if (!ws) {
      throw new AgentMdError('agentMd/not-found', `Workspace "${parsed.workspaceId}" was not found.`, {
        targetId,
        workspaceId: parsed.workspaceId,
      });
    }
    return this.buildWorkspaceTarget(ws, parsed.fileName);
  }

  private async probeFile(absolutePath: string): Promise<ProbedFile> {
    try {
      const info = await fs.stat(absolutePath);
      if (!info.isFile()) {
        return {
          exists: false,
          bytes: 0,
          lines: 0,
          mtimeMs: null,
          hash: null,
          trimmedDigest: null,
          content: '',
          exceedsSourceLimit: false,
        };
      }
      if (info.size > this.maxSourceBytes) {
        return {
          exists: true,
          bytes: info.size,
          lines: 0,
          mtimeMs: info.mtimeMs,
          hash: null,
          trimmedDigest: null,
          content: '',
          exceedsSourceLimit: true,
        };
      }
      const content = await fs.readFile(absolutePath, 'utf8');
      return {
        exists: true,
        bytes: utf8ByteLength(content),
        lines: countLines(content),
        mtimeMs: info.mtimeMs,
        hash: contentSha256(content),
        trimmedDigest: trimmedInstructionDigest(content),
        content,
        exceedsSourceLimit: false,
      };
    } catch (error) {
      if (isMissingError(error)) {
        return {
          exists: false,
          bytes: 0,
          lines: 0,
          mtimeMs: null,
          hash: null,
          trimmedDigest: null,
          content: '',
          exceedsSourceLimit: false,
        };
      }
      throw new AgentMdError(
        'agentMd/io',
        error instanceof Error ? error.message : 'Failed to inspect instruction file.',
        { absolutePath },
      );
    }
  }

  private summarizeGroup(
    entries: Array<{ resolved: ResolvedTarget; probed: ProbedFile }>,
  ): InstructionTargetSummary[] {
    const seenDigests = new Map<string, string>();
    return entries.map(({ resolved, probed }) => {
      let dedupedByDisplayPath: string | null = null;
      if (probed.exists && !probed.exceedsSourceLimit && probed.trimmedDigest !== null) {
        const earlier = seenDigests.get(probed.trimmedDigest);
        if (earlier !== undefined) {
          dedupedByDisplayPath = earlier;
        } else {
          seenDigests.set(probed.trimmedDigest, resolved.displayPath);
        }
      }
      return {
        id: resolved.id,
        scope: resolved.scope,
        tier: resolved.tier,
        fileName: resolved.fileName,
        displayPath: resolved.displayPath,
        absolutePath: resolved.absolutePath,
        ...(resolved.workspaceId ? { workspaceId: resolved.workspaceId } : {}),
        ...(resolved.workspaceTitle ? { workspaceTitle: resolved.workspaceTitle } : {}),
        exists: probed.exists,
        bytes: probed.bytes,
        lines: probed.lines,
        mtimeMs: probed.mtimeMs,
        hash: probed.hash,
        dedupedByDisplayPath,
        exceedsSourceLimit: probed.exceedsSourceLimit,
      };
    });
  }

  async getOverview(): Promise<InstructionOverview> {
    const globalResolved = this.buildGlobalTargets();
    const globalProbed = await Promise.all(
      globalResolved.map(async (resolved) => ({
        resolved,
        probed: await this.probeFile(resolved.absolutePath),
      })),
    );
    const globalSummaries = this.summarizeGroup(globalProbed);

    const hostWorkspaces = this.listHostWorkspaces();
    const workspaceSummaries: WorkspaceSummary[] = [];
    const workspaceTargetSummaries: InstructionTargetSummary[] = [];

    for (const ws of hostWorkspaces) {
      const candidateEntries = await Promise.all(
        ALL_WORKSPACE_CANDIDATES.map(async (fileName) => {
          const resolved = this.buildWorkspaceTarget(ws, fileName);
          return {
            resolved,
            probed: await this.probeFile(resolved.absolutePath),
          };
        }),
      );
      const summarized = this.summarizeGroup(candidateEntries);
      const existingFiles = summarized.filter((item) => item.exists).map((item) => item.fileName);
      workspaceSummaries.push({
        id: ws.id,
        title: ws.title ?? path.basename(ws.path),
        path: ws.path,
        existingFiles,
      });
      // Always expose AGENTS.md for every workspace plus any existing secondary/local files.
      for (const item of summarized) {
        if (item.fileName === 'AGENTS.md' || item.exists) {
          workspaceTargetSummaries.push(item);
        }
      }
    }

    const activeGlobalBytes = globalSummaries
      .filter((item) => item.exists && !item.exceedsSourceLimit && item.dedupedByDisplayPath === null)
      .reduce((sum, item) => sum + item.bytes, 0);
    const globalBudget = evaluateBudget(activeGlobalBytes, this.chainMaxBytes, this.maxSourceBytes);

    const targets = [...globalSummaries, ...workspaceTargetSummaries];
    const existingGlobalCount = globalSummaries.filter((item) => item.exists).length;
    const existingWorkspaceCount = workspaceTargetSummaries.filter((item) => item.exists).length;

    return {
      dshHome: this.dshHome,
      dshHomeDisplay: this.dshDisplay,
      agentsHome: this.agentsHome,
      agentsHomeDisplay: this.agentsDisplay,
      targets,
      workspaces: workspaceSummaries,
      budget: {
        chainMaxBytes: this.chainMaxBytes,
        maxSourceBytes: this.maxSourceBytes,
        globalBytes: activeGlobalBytes,
        globalPercent: globalBudget.percent,
        globalOverBudget: activeGlobalBytes > this.chainMaxBytes,
      },
      activeCount: targets.filter((item) => item.exists && item.dedupedByDisplayPath === null).length,
      existingGlobalCount,
      existingWorkspaceCount,
    };
  }

  private async computeChainBytesAndSummary(
    target: ResolvedTarget,
  ): Promise<{ summary: InstructionTargetSummary; probed: ProbedFile; chainBytes: number }> {
    if (target.scope === 'global-dsh' || target.scope === 'global-agents') {
      const groupResolved = this.buildGlobalTargets();
      const groupEntries = await Promise.all(
        groupResolved.map(async (resolved) => ({
          resolved,
          probed: await this.probeFile(resolved.absolutePath),
        })),
      );
      const summaries = this.summarizeGroup(groupEntries);
      const index = groupResolved.findIndex((item) => item.id === target.id);
      const chainBytes = summaries
        .filter((item) => item.exists && !item.exceedsSourceLimit && item.dedupedByDisplayPath === null)
        .reduce((sum, item) => sum + item.bytes, 0);
      return {
        summary: summaries[index],
        probed: groupEntries[index].probed,
        chainBytes,
      };
    }

    const ws = this.listHostWorkspaces().find((item) => item.id === target.workspaceId);
    if (!ws) {
      throw new AgentMdError('agentMd/not-found', `Workspace "${target.workspaceId ?? ''}" was not found.`, {
        targetId: target.id,
      });
    }
    const groupResolved = ALL_WORKSPACE_CANDIDATES.map((fileName) => this.buildWorkspaceTarget(ws, fileName));
    const groupEntries = await Promise.all(
      groupResolved.map(async (resolved) => ({
        resolved,
        probed: await this.probeFile(resolved.absolutePath),
      })),
    );
    const summaries = this.summarizeGroup(groupEntries);
    const index = groupResolved.findIndex((item) => item.id === target.id);
    const chainBytes = summaries
      .filter((item) => item.exists && !item.exceedsSourceLimit && item.dedupedByDisplayPath === null)
      .reduce((sum, item) => sum + item.bytes, 0);
    return {
      summary: summaries[index],
      probed: groupEntries[index].probed,
      chainBytes,
    };
  }

  async readDocument(targetId: string): Promise<InstructionDocument> {
    const resolved = this.resolveTarget(targetId);
    const { summary, probed, chainBytes } = await this.computeChainBytesAndSummary(resolved);
    if (probed.exceedsSourceLimit) {
      throw new AgentMdError(
        'agentMd/too-large',
        `Instruction file "${summary.displayPath}" exceeds the ${this.maxSourceBytes}-byte DSH source limit.`,
        { targetId, bytes: probed.bytes, maxSourceBytes: this.maxSourceBytes },
      );
    }
    return {
      target: summary,
      content: probed.content,
      chainBytes,
      chainMaxBytes: this.chainMaxBytes,
      maxSourceBytes: this.maxSourceBytes,
    };
  }

  async saveDocument(request: SaveDocumentRequest): Promise<SaveDocumentResult> {
    if (typeof request?.content !== 'string') {
      throw new AgentMdError('agentMd/invalid', 'Instruction content must be a string.');
    }
    const resolved = this.resolveTarget(request.targetId);
    const nextBytes = utf8ByteLength(request.content);
    if (nextBytes > this.maxSourceBytes) {
      throw new AgentMdError(
        'agentMd/too-large',
        `Content size (${nextBytes} bytes) exceeds DSH's ${this.maxSourceBytes}-byte per-file limit.`,
        { targetId: request.targetId, bytes: nextBytes, maxSourceBytes: this.maxSourceBytes },
      );
    }

    const current = await this.probeFile(resolved.absolutePath);
    if (request.force !== true && request.expectedHash !== undefined) {
      if (current.hash !== request.expectedHash) {
        throw new AgentMdError(
          'agentMd/conflict',
          `Instruction file "${resolved.displayPath}" was modified on disk since you opened it.`,
          {
            targetId: resolved.id,
            expectedHash: request.expectedHash,
            currentHash: current.hash,
            currentMtimeMs: current.mtimeMs,
          },
        );
      }
    }

    await this.writeFileAtomically(resolved.absolutePath, request.content);
    const document = await this.readDocument(resolved.id);
    return {
      document,
      created: !current.exists,
    };
  }

  async deleteDocument(request: DeleteDocumentRequest): Promise<DeleteDocumentResult> {
    const resolved = this.resolveTarget(request.targetId);
    const current = await this.probeFile(resolved.absolutePath);
    if (!current.exists) {
      const { summary } = await this.computeChainBytesAndSummary(resolved);
      return { deleted: false, target: summary };
    }
    if (request.force !== true && request.expectedHash !== undefined && current.hash !== request.expectedHash) {
      throw new AgentMdError(
        'agentMd/conflict',
        `Instruction file "${resolved.displayPath}" was modified on disk since you opened it.`,
        {
          targetId: resolved.id,
          expectedHash: request.expectedHash,
          currentHash: current.hash,
          currentMtimeMs: current.mtimeMs,
        },
      );
    }
    try {
      const lstat = await fs.lstat(resolved.absolutePath);
      if (lstat.isDirectory()) {
        throw new AgentMdError('agentMd/invalid', `Refusing to delete directory: ${resolved.displayPath}`);
      }
      await fs.unlink(resolved.absolutePath);
    } catch (error) {
      if (error instanceof AgentMdError) throw error;
      if (!isMissingError(error)) {
        throw new AgentMdError(
          'agentMd/io',
          error instanceof Error ? error.message : 'Failed to delete instruction file.',
          { targetId: resolved.id },
        );
      }
    }
    const { summary } = await this.computeChainBytesAndSummary(resolved);
    return { deleted: true, target: summary };
  }

  private async writeFileAtomically(filePath: string, content: string): Promise<void> {
    const dir = path.dirname(filePath);
    const base = path.basename(filePath);
    await fs.mkdir(dir, { recursive: true });
    const tempName = `.${base}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`;
    const tempPath = path.join(dir, tempName);
    try {
      await fs.writeFile(tempPath, content, { encoding: 'utf8', mode: 0o600 });
      try {
        await fs.rename(tempPath, filePath);
      } catch (renameError) {
        const code = (renameError as NodeJS.ErrnoException | undefined)?.code;
        if (code === 'EPERM' || code === 'EEXIST' || code === 'EACCES') {
          await fs.writeFile(filePath, content, 'utf8');
          await fs.unlink(tempPath).catch(() => undefined);
        } else {
          throw renameError;
        }
      }
    } catch (error) {
      await fs.unlink(tempPath).catch(() => undefined);
      throw new AgentMdError(
        'agentMd/io',
        error instanceof Error ? error.message : 'Failed to save instruction file.',
        { filePath },
      );
    }
  }
}
