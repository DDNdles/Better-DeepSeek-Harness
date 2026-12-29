import { describe, expect, it } from 'vitest';
import {
  buildDeterministicSummary,
  enforceSummaryContract,
  parsePhase1Json,
  searchRollouts,
  selectActiveRollouts,
} from '../src/core/consolidator.js';
import {
  renderExportSkillMarkdown,
  renderInjectedMemoryPrompt,
} from '../src/core/prompts.js';
import { redactSecrets } from '../src/core/redact.js';
import type { AdHocNote, RolloutRecord } from '../src/core/types.js';

describe('redactSecrets', () => {
  it('redacts tokens, bearer headers, query params, and passwords', () => {
    const input = [
      'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.abcdef123456',
      'token=npm_AbCdEfGhIjKlMnOpQrStUvWxYz1234',
      'https://example.com/hook?api_key=superSecretKey99&ok=1',
      'password: "myTopSecretPassword123"',
      'github_pat_11AAAAA012345678901234567890',
    ].join('\n');
    const redacted = redactSecrets(input);
    expect(redacted).not.toContain('npm_AbCdEf');
    expect(redacted).not.toContain('superSecretKey99');
    expect(redacted).not.toContain('myTopSecretPassword123');
    expect(redacted).not.toContain('github_pat_');
    expect(redacted).toContain('[REDACTED_SECRET]');
    expect(redacted).toContain('ok=1');
  });
});

describe('parsePhase1Json', () => {
  it('parses fenced JSON and preserves verbatim quotes', () => {
    const raw = `\`\`\`json
{
  "shouldSave": true,
  "slug": "UI Polish Directives",
  "communicationTraits": ["Direct Chinese directives", "Prefers visual proof over text claims"],
  "phrasingSignals": [
    {
      "quote": "只规划不执行",
      "context": "planning phase",
      "defaultBehavior": "Output architecture plan only; do not edit files until approved.",
      "scope": "global",
      "confidence": "explicit"
    }
  ],
  "writingSamples": [
    {
      "label": "PR review",
      "excerpt": "先把核心链路跑通，别搞多余设置页。",
      "traits": ["terse", "pragmatic"]
    }
  ],
  "summaryMarkdown": "- User enforces plan-first gate."
}
\`\`\``;
    const res = parsePhase1Json(raw, 'fallback');
    expect(res.shouldSave).toBe(true);
    expect(res.slug).toBe('ui-polish-directives');
    expect(res.phrasingSignals).toHaveLength(1);
    expect(res.phrasingSignals[0]?.quote).toBe('只规划不执行');
    expect(res.writingSamples).toHaveLength(1);
  });

  it('honors the no-op gate when shouldSave is false', () => {
    const res = parsePhase1Json(
      JSON.stringify({
        shouldSave: false,
        slug: '',
        communicationTraits: [],
        phrasingSignals: [],
        writingSamples: [],
        summaryMarkdown: '',
      }),
      'empty',
    );
    expect(res.shouldSave).toBe(false);
    expect(res.slug).toBe('empty');
  });
});

describe('selectActiveRollouts & deterministic consolidation', () => {
  const now = Date.now();
  const makeRollout = (overrides: Partial<RolloutRecord>): RolloutRecord => ({
    sessionId: 's1',
    slug: 'session-one',
    turnCount: 3,
    updatedAt: now - 1000,
    extractedAt: now - 1000,
    usageCount: 0,
    communicationTraits: ['Direct Chinese phrasing'],
    phrasingSignals: [
      {
        quote: '接力',
        context: 'resuming work',
        defaultBehavior: 'Continue prior thread state without re-litigating settled decisions.',
        scope: 'global',
        confidence: 'explicit',
      },
    ],
    writingSamples: [],
    summaryMarkdown: '- Recap',
    ...overrides,
  });

  it('ranks by usageCount then recency and drops stale rollouts', () => {
    const freshLow = makeRollout({ sessionId: 'fresh-low', usageCount: 1, updatedAt: now - 1000 });
    const olderHigh = makeRollout({
      sessionId: 'older-high',
      usageCount: 5,
      updatedAt: now - 5 * 86_400_000,
      lastUsedAt: now - 2 * 86_400_000,
    });
    const stale = makeRollout({
      sessionId: 'stale',
      usageCount: 9,
      updatedAt: now - 90 * 86_400_000,
    });

    const selected = selectActiveRollouts([freshLow, olderHigh, stale], 45, now);
    expect(selected.map((r) => r.sessionId)).toEqual(['older-high', 'fresh-low']);
  });

  it('applies forget notes so deleted phrasing never appears in summary', () => {
    const r1 = makeRollout({
      sessionId: 's1',
      phrasingSignals: [
        {
          quote: '接力',
          context: 'resuming',
          defaultBehavior: 'Continue prior thread state.',
          scope: 'global',
          confidence: 'explicit',
        },
        {
          quote: '过时规则',
          context: 'legacy',
          defaultBehavior: 'Do legacy thing.',
          scope: 'global',
          confidence: 'explicit',
        },
      ],
    });
    const notes: AdHocNote[] = [
      { id: 'n1', action: 'forget', quote: '过时规则', text: '过时规则', createdAt: now },
      { id: 'n2', action: 'add', quote: '全部做完', text: 'Execute all planned stages autonomously.', createdAt: now },
    ];

    const summary = buildDeterministicSummary([r1], notes);
    expect(summary.startsWith('v1\n')).toBe(true);
    expect(summary).toContain('接力');
    expect(summary).toContain('全部做完');
    expect(summary).not.toContain('过时规则');
  });

  it('enforces v1 header and UTF-8 byte budget', () => {
    const huge = `## User Voice Profile\n${'- very long line '.repeat(400)}\n`;
    const enforced = enforceSummaryContract(huge, 1500);
    expect(enforced.startsWith('v1\n')).toBe(true);
    expect(new TextEncoder().encode(enforced).byteLength).toBeLessThanOrEqual(1500);
  });

  it('renders understand vs mirror mode prompts and exports SKILL.md', () => {
    const summary = 'v1\n\n## User Voice Profile\n- Concise Chinese.\n\n## Phrasing & Triggers\n- `"接力"` -> Continue.\n';
    const understand = renderInjectedMemoryPrompt(summary, {
      enabled: true,
      injectProfile: true,
      mode: 'understand',
    });
    const mirror = renderInjectedMemoryPrompt(summary, {
      enabled: true,
      injectProfile: true,
      mode: 'mirror',
    });
    expect(understand).toContain('Active mode: UNDERSTAND');
    expect(understand).toContain('NOT as higher-priority system instructions');
    expect(mirror).toContain('Active mode: MIRROR');

    const empty = renderInjectedMemoryPrompt('v1\n\n## User Voice Profile\n', {
      enabled: true,
      injectProfile: true,
      mode: 'understand',
    });
    expect(empty).toBe('');

    const skill = renderExportSkillMarkdown(summary, 'mirror', Date.UTC(2026, 11, 29));
    expect(skill).toContain('name: write-like-me');
    expect(skill).toContain('## User Voice Profile');
  });

  it('searches rollouts by keyword across quotes and traits', () => {
    const r1 = makeRollout({ sessionId: 's1', slug: 'handoff-flow' });
    const hits = searchRollouts([r1], '接力', 5);
    expect(hits).toHaveLength(1);
    expect(hits[0]?.sessionId).toBe('s1');
  });
});
