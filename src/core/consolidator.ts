import { clipText, redactSecrets, sanitizeSlug } from './redact.js';
import {
  MAX_PHASE2_ROLLOUTS,
  MAX_SUMMARY_BYTES,
  type AdHocNote,
  type LookupHit,
  type Phase1ExtractionResult,
  type PhrasingSignal,
  type RolloutRecord,
  type WritingSample,
} from './types.js';

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fence = trimmed.match(/^```(?:json|markdown|md)?\s*\r?\n([\s\S]*?)\r?\n```\s*$/i);
  return fence ? fence[1].trim() : trimmed;
}

function extractFirstJsonObject(raw: string): string {
  const clean = stripCodeFences(raw);
  const start = clean.indexOf('{');
  const end = clean.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return clean;
  return clean.slice(start, end + 1);
}

function asStringArray(value: unknown, maxItems: number, maxChars: number): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const text = clipText(item, maxChars);
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text);
    if (out.length >= maxItems) break;
  }
  return out;
}

function parsePhrasingSignals(value: unknown): PhrasingSignal[] {
  if (!Array.isArray(value)) return [];
  const out: PhrasingSignal[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const quote = typeof rec.quote === 'string' ? clipText(rec.quote, 140) : '';
    const defaultBehavior = typeof rec.defaultBehavior === 'string' ? clipText(rec.defaultBehavior, 220) : '';
    if (!quote || !defaultBehavior) continue;
    const context = typeof rec.context === 'string' ? clipText(rec.context, 120) : 'general';
    const scope = rec.scope === 'global' ? 'global' : 'task';
    const confidence = rec.confidence === 'explicit' ? 'explicit' : 'inferred';
    const key = `${quote.toLowerCase()}|${defaultBehavior.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ quote, context, defaultBehavior, scope, confidence });
    if (out.length >= 12) break;
  }
  return out;
}

function parseWritingSamples(value: unknown): Array<{ label: string; excerpt: string; traits: string[] }> {
  if (!Array.isArray(value)) return [];
  const out: Array<{ label: string; excerpt: string; traits: string[] }> = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const excerpt = typeof rec.excerpt === 'string' ? clipText(rec.excerpt, 240) : '';
    if (!excerpt) continue;
    const label = typeof rec.label === 'string' ? clipText(rec.label, 60) : 'Sample';
    const traits = asStringArray(rec.traits, 5, 48);
    out.push({ label, excerpt, traits });
    if (out.length >= 4) break;
  }
  return out;
}

export function parsePhase1Json(raw: string, fallbackSlug: string): Phase1ExtractionResult {
  const jsonText = extractFirstJsonObject(raw);
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  const communicationTraits = asStringArray(parsed.communicationTraits, 8, 120);
  const phrasingSignals = parsePhrasingSignals(parsed.phrasingSignals);
  const writingSamples = parseWritingSamples(parsed.writingSamples);
  const summaryMarkdown =
    typeof parsed.summaryMarkdown === 'string' ? clipText(parsed.summaryMarkdown, 1400) : '';
  const hasContent =
    communicationTraits.length > 0 || phrasingSignals.length > 0 || writingSamples.length > 0;
  const shouldSave =
    typeof parsed.shouldSave === 'boolean' ? parsed.shouldSave && hasContent : hasContent;
  const slug = sanitizeSlug(typeof parsed.slug === 'string' ? parsed.slug : '', fallbackSlug);

  return {
    shouldSave,
    slug,
    communicationTraits,
    phrasingSignals,
    writingSamples,
    summaryMarkdown,
  };
}

/**
 * Select top-N active rollouts using Codex's usage-weighted retention strategy:
 * drop rollouts whose last activity (lastUsedAt ?? updatedAt) is older than `maxUnusedDays`,
 * then rank by usageCount descending, then recency descending.
 */
export function selectActiveRollouts(
  rollouts: readonly RolloutRecord[],
  maxUnusedDays: number,
  now = Date.now(),
  limit = MAX_PHASE2_ROLLOUTS,
): RolloutRecord[] {
  const cutoff = now - Math.max(1, maxUnusedDays) * 86_400_000;
  return rollouts
    .filter((r) => (r.lastUsedAt ?? r.updatedAt) >= cutoff)
    .sort((a, b) => {
      if (b.usageCount !== a.usageCount) return b.usageCount - a.usageCount;
      const aTime = a.lastUsedAt ?? a.updatedAt;
      const bTime = b.lastUsedAt ?? b.updatedAt;
      if (bTime !== aTime) return bTime - aTime;
      return a.sessionId.localeCompare(b.sessionId);
    })
    .slice(0, limit);
}

export function enforceSummaryContract(rawMarkdown: string, maxBytes = MAX_SUMMARY_BYTES): string {
  let clean = stripCodeFences(redactSecrets(rawMarkdown));
  if (!clean.startsWith('v1\n') && clean !== 'v1') {
    clean = `v1\n\n${clean.replace(/^v1\s*/i, '')}`;
  }
  const encoder = new TextEncoder();
  if (encoder.encode(clean).byteLength <= maxBytes) {
    return clean.trimEnd() + '\n';
  }
  // Truncate cleanly along line boundaries to stay strictly within UTF-8 byte cap
  const lines = clean.split('\n');
  const kept: string[] = [];
  let bytes = 0;
  const reserve = 64;
  for (const line of lines) {
    const lineBytes = encoder.encode(`${line}\n`).byteLength;
    if (bytes + lineBytes > maxBytes - reserve) break;
    kept.push(line);
    bytes += lineBytes;
  }
  return `${kept.join('\n').trimEnd()}\n`;
}

function isForgotten(text: string, forgetNeedles: readonly string[]): boolean {
  if (forgetNeedles.length === 0) return false;
  const hay = text.toLowerCase();
  return forgetNeedles.some((needle) => needle.length >= 2 && hay.includes(needle));
}

/**
 * Deterministic fallback consolidator (used when LLM is unavailable/offline or in fast unit tests).
 * Applies Codex promotion rules:
 * - Ad-hoc `forget` notes prune matching traits/signals/samples.
 * - Ad-hoc `add`/`correct` notes are always promoted.
 * - Explicit global signals or signals recurring across >= 2 distinct sessions are promoted.
 */
export function buildDeterministicSummary(
  rollouts: readonly RolloutRecord[],
  notes: readonly AdHocNote[],
  maxBytes = MAX_SUMMARY_BYTES,
): string {
  const forgetNeedles = notes
    .filter((n) => n.action === 'forget')
    .flatMap((n) => [n.quote, n.text])
    .filter((v): v is string => typeof v === 'string' && v.trim().length >= 2)
    .map((v) => v.trim().toLowerCase());

  const traitCounts = new Map<string, { text: string; count: number }>();
  const signalGroups = new Map<
    string,
    { signal: PhrasingSignal; sessions: Set<string>; latestAt: number }
  >();
  const samples: WritingSample[] = [];

  for (const rollout of rollouts) {
    for (const trait of rollout.communicationTraits) {
      if (isForgotten(trait, forgetNeedles)) continue;
      const key = trait.toLowerCase();
      const existing = traitCounts.get(key);
      if (existing) existing.count += 1;
      else traitCounts.set(key, { text: trait, count: 1 });
    }
    for (const sig of rollout.phrasingSignals) {
      const combined = `${sig.quote} ${sig.context} ${sig.defaultBehavior}`;
      if (isForgotten(combined, forgetNeedles)) continue;
      const key = sig.quote.toLowerCase();
      const existing = signalGroups.get(key);
      if (existing) {
        existing.sessions.add(rollout.sessionId);
        if (rollout.updatedAt >= existing.latestAt) {
          existing.signal = sig;
          existing.latestAt = rollout.updatedAt;
        }
      } else {
        signalGroups.set(key, {
          signal: sig,
          sessions: new Set([rollout.sessionId]),
          latestAt: rollout.updatedAt,
        });
      }
    }
    for (const sample of rollout.writingSamples) {
      if (isForgotten(`${sample.label} ${sample.excerpt}`, forgetNeedles)) continue;
      samples.push(sample);
    }
  }

  const profileLines: string[] = [];
  const sortedTraits = [...traitCounts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  for (const t of sortedTraits) {
    profileLines.push(`- ${t.text}`);
  }

  const triggerLines: string[] = [];
  const prefLines: string[] = [];

  // Authoritative ad-hoc add/correct notes first
  for (const note of notes) {
    if (note.action === 'forget') continue;
    if (note.quote) {
      triggerLines.push(`- \`"${note.quote}"\` -> ${note.text} *(user note)*`);
    } else {
      prefLines.push(`- ${note.text} *(user note)*`);
    }
  }

  // Promote explicit global signals or recurring phrasing signals
  const rankedSignals = [...signalGroups.values()].sort((a, b) => {
    const aScore = (a.signal.scope === 'global' ? 3 : 0) + (a.signal.confidence === 'explicit' ? 2 : 0) + a.sessions.size;
    const bScore = (b.signal.scope === 'global' ? 3 : 0) + (b.signal.confidence === 'explicit' ? 2 : 0) + b.sessions.size;
    if (bScore !== aScore) return bScore - aScore;
    return b.latestAt - a.latestAt;
  });

  for (const entry of rankedSignals.slice(0, 14)) {
    const { signal, sessions } = entry;
    const qualified =
      signal.scope === 'global' || signal.confidence === 'explicit' || sessions.size >= 2;
    const line = `- \`"${signal.quote}"\` (${signal.context}) -> ${signal.defaultBehavior}`;
    if (qualified) triggerLines.push(line);
    else if (prefLines.length < 8) {
      prefLines.push(`- [${signal.context}] When the user writes \`"${signal.quote}"\`, prefer: ${signal.defaultBehavior} *(inferred)*`);
    }
  }

  const sampleLines = samples
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 4)
    .map((s) => `- **${s.label}**: "${s.excerpt}"${s.traits.length ? ` *(${s.traits.join(', ')})*` : ''}`);

  const sections: string[] = [
    'v1',
    '',
    '## User Voice Profile',
    ...(profileLines.length ? profileLines : []),
    '',
    '## Phrasing & Triggers',
    ...(triggerLines.length ? triggerLines : []),
    '',
    '## Communication Preferences',
    ...(prefLines.length ? prefLines : []),
    '',
    '## Style Samples',
    ...(sampleLines.length ? sampleLines : []),
  ];

  return enforceSummaryContract(sections.join('\n'), maxBytes);
}

export function buildHandbookMarkdown(
  rollouts: readonly RolloutRecord[],
  notes: readonly AdHocNote[],
): string {
  const lines: string[] = ['# Style Memory Handbook', ''];

  if (notes.length > 0) {
    lines.push('## Explicit User Notes', '');
    for (const note of notes) {
      const date = new Date(note.createdAt).toISOString().slice(0, 10);
      lines.push(
        `- [${note.action.toUpperCase()} | ${date}]${note.quote ? ` \`"${note.quote}"\` ->` : ''} ${note.text}`,
      );
    }
    lines.push('');
  }

  lines.push('## Session Evidence Rollouts', '');
  if (rollouts.length === 0) {
    lines.push('*(No extracted session rollouts yet.)*', '');
  } else {
    for (const r of rollouts) {
      const date = new Date(r.updatedAt).toISOString().slice(0, 10);
      lines.push(`### ${r.slug} (${date})`);
      lines.push(`- session_id: \`${r.sessionId}\` | turns: ${r.turnCount} | usage_count: ${r.usageCount}`);
      if (r.cwd) lines.push(`- cwd: \`${r.cwd}\``);
      if (r.communicationTraits.length > 0) {
        lines.push(`- traits: ${r.communicationTraits.join('; ')}`);
      }
      for (const sig of r.phrasingSignals) {
        lines.push(
          `  - [${sig.scope}/${sig.confidence}] \`"${sig.quote}"\` (${sig.context}) -> ${sig.defaultBehavior}`,
        );
      }
      for (const sample of r.writingSamples) {
        lines.push(`  - sample(${sample.label}): "${sample.excerpt}"`);
      }
      lines.push('');
    }
  }

  return redactSecrets(lines.join('\n')).trimEnd() + '\n';
}

export function searchRollouts(
  rollouts: readonly RolloutRecord[],
  query: string,
  limit = 5,
): LookupHit[] {
  const needle = query.trim().toLowerCase();
  const terms = needle.split(/\s+/).filter(Boolean);
  const scored: Array<{ score: number; hit: LookupHit }> = [];

  for (const r of rollouts) {
    const matchedSignals = r.phrasingSignals.filter((s) => {
      if (terms.length === 0) return true;
      const hay = `${s.quote} ${s.context} ${s.defaultBehavior}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });
    const matchedTraits = r.communicationTraits.filter((tr) => {
      if (terms.length === 0) return true;
      return terms.some((t) => tr.toLowerCase().includes(t));
    });
    const matchedSamples = r.writingSamples.filter((sp) => {
      if (terms.length === 0) return true;
      const hay = `${sp.label} ${sp.excerpt} ${sp.traits.join(' ')}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });
    const slugMatch = terms.length > 0 && terms.some((t) => r.slug.toLowerCase().includes(t));
    const score =
      matchedSignals.length * 4 +
      matchedSamples.length * 3 +
      matchedTraits.length * 2 +
      (slugMatch ? 2 : 0) +
      (terms.length === 0 ? 1 : 0);

    if (score === 0) continue;
    scored.push({
      score,
      hit: {
        sessionId: r.sessionId,
        slug: r.slug,
        updatedAt: r.updatedAt,
        usageCount: r.usageCount,
        matchedSignals,
        matchedTraits,
        matchedSamples,
        excerpt: clipText(r.summaryMarkdown, 400),
      },
    });
  }

  return scored
    .sort((a, b) => b.score - a.score || b.hit.updatedAt - a.hit.updatedAt)
    .slice(0, Math.max(1, limit))
    .map((entry) => entry.hit);
}
