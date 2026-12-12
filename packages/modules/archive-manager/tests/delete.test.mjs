import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { deleteArchivedSessions, encodeSessionSegment } from '../src/host/delete.ts';

test('encodeSessionSegment matches DSH JSONL segment encoding rules', () => {
  assert.equal(encodeSessionSegment('session-abc_1.2'), 'session-abc_1.2');
  assert.equal(encodeSessionSegment('.'), '~002E');
  assert.equal(encodeSessionSegment('..'), '~002E~002E');
  assert.equal(encodeSessionSegment('a/b~c'), 'a~002Fb~007Ec');
});

test('deleteArchivedSessions removes disk logs, projection cache, workspace membership, and archive entry', async () => {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'dam-delete-test-'));
  try {
    const sessionsRoot = path.join(tmpRoot, 'sessions');
    const storagesRoot = path.join(tmpRoot, 'storages');
    const projectDir = path.join(sessionsRoot, '--C-demo--');
    const sessionDir = path.join(projectDir, 'session-archived-1');
    const keepDir = path.join(projectDir, 'session-active-2');
    const projCacheDir = path.join(storagesRoot, 'session_projcache', 'sessions');

    await fs.mkdir(sessionDir, { recursive: true });
    await fs.mkdir(keepDir, { recursive: true });
    await fs.mkdir(projCacheDir, { recursive: true });
    await fs.writeFile(path.join(sessionDir, 'v4.jsonl.zst'), 'payload');
    await fs.writeFile(path.join(keepDir, 'v4.jsonl.zst'), 'keep');
    await fs.writeFile(path.join(projCacheDir, 'session-archived-1.json'), '{}');

    let archived = ['session-archived-1', 'session-missing-disk', 'session-busy'];
    const detached = [];
    const removedEvents = [];
    const memo = new Map([['session-archived-1', { cached: true }]]);
    const workspace = {
      id: 'ws-1',
      sessionIds: ['session-archived-1', 'session-active-2', 'session-missing-disk'],
      async detachSession(id) {
        detached.push(id);
        this.sessionIds = this.sessionIds.filter(item => item !== id);
      },
    };
    const registry = {
      get archivedSessionIds() { return archived; },
      pinnedSessionIds: [],
      list: () => [workspace],
      async unarchiveSession(id) {
        archived = archived.filter(item => item !== id);
      },
    };

    const result = await deleteArchivedSessions(
      ['session-archived-1', 'session-active-2', 'session-missing-disk', 'session-busy', 'session-archived-1'],
      {
        workspaceRegistry: registry,
        sessionPersistence: { root: sessionsRoot, coldLogMemo: memo },
        sessionsRoot,
        storagesRoot,
        checkActivity: async id => (id === 'session-busy' ? [{ kind: 'turn' }] : []),
        emitRemoved: id => removedEvents.push(id),
      },
    );

    assert.deepEqual(result, {
      deleted: 2,
      failed: 1,
      skipped: 1,
      deletedIds: ['session-archived-1', 'session-missing-disk'],
      failedIds: ['session-busy'],
    });
    assert.deepEqual(detached, ['session-archived-1', 'session-missing-disk']);
    assert.deepEqual(workspace.sessionIds, ['session-active-2']);
    assert.deepEqual(archived, ['session-busy']);
    assert.deepEqual(removedEvents, ['session-archived-1', 'session-missing-disk']);
    assert.equal(memo.has('session-archived-1'), false);

    // Verify deleted session directory and cache are gone while active session remains untouched.
    await assert.rejects(() => fs.stat(sessionDir));
    await assert.rejects(() => fs.stat(path.join(projCacheDir, 'session-archived-1.json')));
    assert.equal((await fs.stat(path.join(keepDir, 'v4.jsonl.zst'))).isFile(), true);
  } finally {
    await fs.rm(tmpRoot, { recursive: true, force: true });
  }
});
