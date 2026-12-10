import { describe, expect, test } from 'vitest';
import {
  contentSha256,
  countLines,
  evaluateBudget,
  formatBytes,
  trimmedInstructionDigest,
  utf8ByteLength,
} from '../src/core/budget.js';
import {
  GLOBAL_AGENTS_TARGET_ID,
  GLOBAL_DSH_TARGET_ID,
  candidateTier,
  isAllowedWorkspaceCandidate,
  makeWorkspaceTargetId,
  parseTargetId,
} from '../src/core/targets.js';
import { getStarterTemplate } from '../src/core/templates.js';

describe('core targets parser & validator', () => {
  test('parses valid global and workspace target IDs', () => {
    expect(parseTargetId(GLOBAL_DSH_TARGET_ID)).toEqual({ kind: 'global-dsh' });
    expect(parseTargetId(GLOBAL_AGENTS_TARGET_ID)).toEqual({ kind: 'global-agents' });
    expect(parseTargetId(makeWorkspaceTargetId('ws-123', 'AGENTS.md'))).toEqual({
      kind: 'workspace',
      workspaceId: 'ws-123',
      fileName: 'AGENTS.md',
    });
    expect(parseTargetId('workspace:ws-123:CLAUDE.local.md')).toEqual({
      kind: 'workspace',
      workspaceId: 'ws-123',
      fileName: 'CLAUDE.local.md',
    });
  });

  test('rejects path traversal and arbitrary file names', () => {
    expect(parseTargetId('')).toBeNull();
    expect(parseTargetId('workspace:../etc:AGENTS.md')).toBeNull();
    expect(parseTargetId('workspace:ws-1:../secret.md')).toBeNull();
    expect(parseTargetId('workspace:ws-1:README.md')).toBeNull();
    expect(parseTargetId('workspace:ws-1:.env')).toBeNull();
    expect(isAllowedWorkspaceCandidate('AGENTS.md')).toBe(true);
    expect(isAllowedWorkspaceCandidate('CLAUDE.md')).toBe(true);
    expect(isAllowedWorkspaceCandidate('AGENTS.local.md')).toBe(true);
    expect(isAllowedWorkspaceCandidate('CLAUDE.local.md')).toBe(true);
    expect(isAllowedWorkspaceCandidate('settings.yaml')).toBe(false);
    expect(candidateTier('AGENTS.md')).toBe('base');
    expect(candidateTier('AGENTS.local.md')).toBe('local');
  });
});

describe('core budget, hashing & templates', () => {
  test('counts UTF-8 bytes and lines accurately including CJK characters', () => {
    expect(utf8ByteLength('hello')).toBe(5);
    expect(utf8ByteLength('指令')).toBe(6);
    expect(countLines('')).toBe(0);
    expect(countLines('one')).toBe(1);
    expect(countLines('one\ntwo\n')).toBe(3);
  });

  test('matches trimmed deduplication semantics and budget thresholds', () => {
    expect(trimmedInstructionDigest('  # Rule\n')).toBe(trimmedInstructionDigest('# Rule'));
    expect(contentSha256('a')).not.toBe(contentSha256('b'));

    expect(evaluateBudget(1024, 65536).level).toBe('ok');
    expect(evaluateBudget(55000, 65536).level).toBe('warning');
    expect(evaluateBudget(70000, 65536).level).toBe('danger');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
  });

  test('returns localized starter templates', () => {
    expect(getStarterTemplate('global-dsh', 'zh-CN')).toContain('# 全局 Agent 指令');
    expect(getStarterTemplate('workspace', 'en-US')).toContain('# Project Agent Instructions');
  });
});
