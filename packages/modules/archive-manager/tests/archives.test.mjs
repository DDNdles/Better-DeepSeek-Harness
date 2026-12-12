import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  archiveGroupKey,
  filterArchives,
  groupArchives,
  restoreArchived,
  updateSelection,
} from '../src/client/archives.ts';

const projects = [
  { workspaceId: 'one', title: 'Atlas', path: 'D:\\Atlas', sessionIds: ['alpha', 'beta', 'active'] },
  { workspaceId: 'two', title: 'Atlas', path: 'D:\\Legacy', sessionIds: ['old'] },
];
const archived = ['alpha', 'old', 'beta', 'loose', 'loose'];
const sessions = {
  alpha: { displayTitle: 'Ｖ２ upgrade', updatedAt: 900 },
  beta: { displayTitle: 'Release review', updatedAt: 50 },
  loose: { displayTitle: 'Scratch chat', cwd: 'D:\\Atlas', updatedAt: 400 },
};

test('groups by native membership and includes archives without catalog metadata', () => {
  const groups = groupArchives(projects, archived, sessions, 'newest');
  assert.deepEqual(groups.map(group => [group.project?.workspaceId, group.rows.map(row => row.id)]), [
    ['one', ['beta', 'alpha']], ['two', ['old']], [undefined, ['loose']],
  ]);
  assert.equal(groups[1].rows[0].title, 'old');
  assert.deepEqual(groupArchives(projects, archived, sessions, 'oldest')[0].rows.map(row => row.id), ['alpha', 'beta']);
});

test('search matches across project metadata and title while preserving ownership', () => {
  const groups = groupArchives(projects, archived, sessions, 'newest');
  assert.deepEqual(filterArchives(groups, 'atlas v2', '未分组')[0].rows.map(row => row.id), ['alpha']);
  assert.equal(filterArchives(groups, 'd:\\legacy', '未分组')[0].project.workspaceId, 'two');
  assert.equal(filterArchives(groups, '未分组 scratch', '未分组')[0].project, undefined);
  assert.deepEqual(filterArchives(groups, 'missing', '未分组'), []);
});

test('batch restore deduplicates and skips already restored rows, and continues after a refusal', async () => {
  const seen = [];
  const result = await restoreArchived(['gone', 'forbidden', 'fails', 'ok', 'ok'],
    id => id !== 'gone', id => id !== 'forbidden', async id => {
      seen.push(id);
      if (id === 'fails') throw new Error('Host rejected the request');
    });
  assert.deepEqual(seen, ['fails', 'ok']);
  assert.deepEqual(result, { restored: 1, failed: 2 });
});

test('selection and group keys support collapsible groups and multi-select', () => {
  const groups = groupArchives(projects, archived, sessions, 'newest');
  assert.deepEqual(groups.map(archiveGroupKey), ['project:one', 'project:two', 'ungrouped']);

  let selected = new Set();
  selected = updateSelection(selected, ['alpha', 'beta'], true);
  assert.deepEqual([...selected], ['alpha', 'beta']);
  selected = updateSelection(selected, ['alpha'], false);
  assert.deepEqual([...selected], ['beta']);
});
