import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { GLOBAL_AGENTS_TARGET_ID, GLOBAL_DSH_TARGET_ID, makeWorkspaceTargetId } from '../src/core/targets.js';
import { AgentMdError, AgentMdService } from '../src/host/service.js';

let tempRoot: string;
let dshHome: string;
let agentsHome: string;
let wsAlpha: string;
let wsBeta: string;

function makeMockCtx() {
  const workspaces = [
    { id: 'ws-alpha', title: 'Alpha', path: wsAlpha },
    { id: 'ws-beta', title: 'Beta', path: wsBeta },
  ];
  return {
    get(service: string) {
      if (service === 'workspaces') {
        return { list: () => workspaces };
      }
      return undefined;
    },
  };
}

beforeEach(async () => {
  tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-agent-md-test-'));
  dshHome = path.join(tempRoot, 'dsh-home');
  agentsHome = path.join(tempRoot, 'agents-home');
  wsAlpha = path.join(tempRoot, 'workspace-alpha');
  wsBeta = path.join(tempRoot, 'workspace-beta');
  await fs.mkdir(dshHome, { recursive: true });
  await fs.mkdir(agentsHome, { recursive: true });
  await fs.mkdir(wsAlpha, { recursive: true });
  await fs.mkdir(wsBeta, { recursive: true });
});

afterEach(async () => {
  await fs.rm(tempRoot, { recursive: true, force: true });
});

describe('AgentMdService', () => {
  test('discovers global and workspace targets and flags trimmed duplicates like DSH', async () => {
    await fs.writeFile(path.join(dshHome, 'AGENTS.md'), '# Shared rule\n', 'utf8');
    await fs.writeFile(path.join(agentsHome, 'AGENTS.md'), '  # Shared rule\n\n', 'utf8');
    await fs.writeFile(path.join(wsAlpha, 'CLAUDE.md'), '# Alpha Claude\n', 'utf8');

    const service = new AgentMdService(makeMockCtx(), { dshHome, agentsHome });
    const overview = await service.getOverview();

    const primary = overview.targets.find((item) => item.id === GLOBAL_DSH_TARGET_ID);
    const shared = overview.targets.find((item) => item.id === GLOBAL_AGENTS_TARGET_ID);
    const alphaClaude = overview.targets.find((item) => item.id === makeWorkspaceTargetId('ws-alpha', 'CLAUDE.md'));

    expect(primary?.exists).toBe(true);
    expect(primary?.dedupedByDisplayPath).toBeNull();
    expect(shared?.exists).toBe(true);
    expect(shared?.dedupedByDisplayPath).toBe(primary?.displayPath);
    expect(alphaClaude?.exists).toBe(true);
    expect(overview.existingGlobalCount).toBe(2);
    expect(overview.existingWorkspaceCount).toBe(1);
    expect(overview.budget.globalBytes).toBe(primary?.bytes);
  });

  test('creates, updates, enforces optimistic concurrency, and deletes safely', async () => {
    const service = new AgentMdService(makeMockCtx(), { dshHome, agentsHome });

    const initial = await service.readDocument(GLOBAL_DSH_TARGET_ID);
    expect(initial.target.exists).toBe(false);
    expect(initial.content).toBe('');

    const created = await service.saveDocument({
      targetId: GLOBAL_DSH_TARGET_ID,
      content: '# First Version\n',
      expectedHash: initial.target.hash,
    });
    expect(created.created).toBe(true);
    expect(created.document.target.exists).toBe(true);
    expect(await fs.readFile(path.join(dshHome, 'AGENTS.md'), 'utf8')).toBe('# First Version\n');

    // Simulate external disk modification
    await fs.writeFile(path.join(dshHome, 'AGENTS.md'), '# External Edit\n', 'utf8');

    await expect(
      service.saveDocument({
        targetId: GLOBAL_DSH_TARGET_ID,
        content: '# Stale Save\n',
        expectedHash: created.document.target.hash,
      }),
    ).rejects.toMatchObject({ code: 'agentMd/conflict' });

    const forced = await service.saveDocument({
      targetId: GLOBAL_DSH_TARGET_ID,
      content: '# Forced Overwrite\n',
      expectedHash: created.document.target.hash,
      force: true,
    });
    expect(forced.created).toBe(false);
    expect(forced.document.content).toBe('# Forced Overwrite\n');

    const deleted = await service.deleteDocument({
      targetId: GLOBAL_DSH_TARGET_ID,
      expectedHash: forced.document.target.hash,
    });
    expect(deleted.deleted).toBe(true);
    expect(deleted.target.exists).toBe(false);
  });

  test('rejects unknown workspace targets and oversized payloads', async () => {
    const service = new AgentMdService(makeMockCtx(), { dshHome, agentsHome, maxSourceBytes: 64 });

    await expect(service.readDocument('workspace:unknown:AGENTS.md')).rejects.toBeInstanceOf(AgentMdError);
    await expect(service.readDocument('workspace:ws-alpha:../secret.md')).rejects.toMatchObject({
      code: 'agentMd/invalid',
    });
    await expect(
      service.saveDocument({
        targetId: GLOBAL_DSH_TARGET_ID,
        content: 'x'.repeat(128),
      }),
    ).rejects.toMatchObject({ code: 'agentMd/too-large' });
  });
});
