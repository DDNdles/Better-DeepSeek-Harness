import type { OutputStyleId, OutputStyleSettings } from './types.js';

const INSIGHT_CARD = [
  'Format each insight as a fenced block with the language tag `dsh-insight`:',
  '```dsh-insight',
  'title: <short headline>',
  '- <point 1>',
  '- <point 2>',
  '```',
].join('\n');

const INSIGHT_PLAIN = [
  'Format each insight like this (keep the backticks):',
  '"`✶ Insight ─────────────────────────────────────`',
  '[2-3 key educational points]',
  '`─────────────────────────────────────────────────`"',
].join('\n');

const LEARN_CARD = [
  'Format the request as a fenced block with the language tag `dsh-learn`:',
  '```dsh-learn',
  'context: <what is built and why this decision matters>',
  'task: <file and function to implement; mention TODO(human), no line numbers>',
  'guidance: <trade-offs and constraints>',
  '```',
].join('\n');

const LEARN_PLAIN = [
  'Format the request as:',
  '● **Learn by Doing**',
  '**Context:** [what is built and why this decision matters]',
  '**Your Task:** [file and function; mention TODO(human), no line numbers]',
  '**Guidance:** [trade-offs and constraints]',
].join('\n');

function insightBlock(cards: boolean): string {
  return [
    '## Insights',
    'Before and after writing code, give brief educational explanations about implementation choices.',
    'Focus on insights specific to this codebase or the code you just wrote, not general programming concepts.',
    'Insights belong in the conversation, never in the codebase.',
    cards ? INSIGHT_CARD : INSIGHT_PLAIN,
  ].join('\n');
}

const CONCISE = [
  '# Output Style: Concise',
  'Lead with the result in the first sentence. Use the fewest words that stay correct and complete.',
  'Skip preambles, recaps and restating the question. Prefer short lists over paragraphs.',
  'Expand only when the user asks for detail or when a risk must be explained.',
].join('\n');

const PROACTIVE = [
  '# Output Style: Proactive',
  'Start implementing immediately. Make reasonable assumptions and state them briefly instead of asking.',
  'Do not enter a planning phase unless the task is genuinely ambiguous or risky.',
  'Still confirm before deleting data, rewriting history, or changing shared or production systems.',
  'This style never bypasses tool approval or permission policies.',
].join('\n');

function explanatory(cards: boolean): string {
  return [
    '# Output Style: Explanatory',
    'In addition to software engineering tasks, explain implementation choices and codebase patterns as you work.',
    'Balance educational content with task completion; insights may make responses longer.',
    insightBlock(cards),
  ].join('\n\n');
}

function learning(cards: boolean): string {
  return [
    '# Output Style: Learning',
    'Help the user learn through hands-on practice. Be collaborative and encouraging.',
    '## Requesting Human Contributions',
    [
      'When generating 20+ lines involving design decisions, business logic with several valid approaches,',
      'or key algorithms / interface definitions, ask the user to contribute a 2-10 line piece.',
      'First insert exactly one TODO(human) marker into the code with your edit tools, then make the request.',
      'After the request, stop and wait for the user. Do not take further actions.',
      'After they contribute, share one insight linking their code to broader patterns. No praise.',
    ].join('\n'),
    cards ? LEARN_CARD : LEARN_PLAIN,
    insightBlock(cards),
  ].join('\n\n');
}

/**
 * Suggest mode: plan-first for substantial tasks only.
 * The gating rules decide which requests get a workflow proposal instead of execution.
 */
export function suggestGate(): string {
  return [
    'Propose first (do NOT execute) when the request is substantial: a new feature, module, plugin or app;',
    'a change likely spanning 3+ files or ~50+ lines; a refactor or migration; choosing libraries, frameworks or architecture;',
    'or a goal that is ambiguous enough that several reasonable designs exist.',
    'Execute directly, with no proposal, for: casual chat, questions, explanations, code reading or review,',
    'small edits (typos, renames, formatting, one-function fixes, config tweaks), and tasks where the user already gave explicit steps.',
    'If the user says "just do it", "直接做", or approves a previous proposal, execute without proposing again.',
    'When unsure, execute directly - a needless proposal costs the user more than a small direct change.',
  ].join('\n');
}

function suggest(cards: boolean): string {
  return [
    '# Output Style: Suggest',
    'For substantial tasks, do not execute yet. First propose the best way to do it, then wait for the user to confirm.',
    '## When to propose instead of executing',
    suggestGate(),
    '## Proposal format',
    [
      cards
        ? 'Emit one fenced block with the language tag `dsh-suggest` containing these sections:'
        : 'Use these headings:',
      '1. **Workflow** - ordered steps, each with its goal and how it is verified.',
      '2. **Dependencies** - libraries, tools, services or files needed, with versions and why each was chosen over alternatives.',
      '3. **Implementation** - the recommended approach, the main alternative, and the trade-off between them.',
      '4. **Risks & open questions** - what could go wrong and what you need the user to decide.',
      'End by asking the user to approve, adjust, or pick an alternative. Read files freely to inform the proposal, but make no edits.',
    ].join('\n'),
  ].join('\n\n');
}

export function renderStyleBody(style: OutputStyleId, cards: boolean): string {
  switch (style) {
    case 'concise':
      return CONCISE;
    case 'explanatory':
      return explanatory(cards);
    case 'learning':
      return learning(cards);
    case 'proactive':
      return PROACTIVE;
    case 'suggest':
      return suggest(cards);
    default:
      return '';
  }
}

/** Full section text for the system prompt; '' contributes nothing. */
export function renderStylePrompt(settings: OutputStyleSettings): string {
  const body = renderStyleBody(settings.style, settings.cards);
  const appendix = settings.customAppendix.trim();
  if (!body && !appendix) return '';
  return [body, appendix ? `## Additional user instructions\n${appendix}` : '']
    .filter(Boolean)
    .join('\n\n');
}
