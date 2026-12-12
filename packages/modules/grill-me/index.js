import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const name = 'dsh-grill-me';
export const inject = ['skills', 'commands'];

export const SKILL_NAME = 'grill-me';
export const COMMAND_NAME = 'grill-me';
export const COMMAND_DEFINITION_ID = 'dsh-grill-me';
export const COMMAND_DESCRIPTION =
  'Interview to clarify plans before coding';
export const COMMAND_INPUT_HINT = '[<plan, idea, or topic>]';

const BASE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const SKILL_DIR_PATH = path.join(BASE_DIR, 'skills', SKILL_NAME);
export const SKILL_FILE_PATH = path.join(SKILL_DIR_PATH, 'SKILL.md');

const DEFAULT_EMPTY_TOPIC_PROMPT =
  'Interview me relentlessly about the current plan, design, or topic in this conversation. If we have not picked a topic yet, ask me what plan or design I want to be grilled on first.';

function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return value;
  }
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

function unquoteYamlScalar(raw) {
  const value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
    (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
  ) {
    const inner = value.slice(1, -1);
    if (value.startsWith('"')) {
      return inner.replace(/\\(["\\ntr])/g, (_m, ch) => {
        if (ch === 'n') return '\n';
        if (ch === 't') return '\t';
        if (ch === 'r') return '\r';
        return ch;
      });
    }
    return inner.replace(/''/g, "'");
  }
  return value;
}

/**
 * Parse a SKILL.md document with standard YAML frontmatter (zero dependencies).
 */
export function parseSkillMarkdown(source) {
  const normalized = String(source).replaceAll('\r\n', '\n');
  if (!normalized.startsWith('---\n')) {
    throw new Error('dsh-grill-me: SKILL.md is missing YAML frontmatter');
  }
  const end = normalized.indexOf('\n---\n', 4);
  if (end < 0) {
    throw new Error('dsh-grill-me: SKILL.md has an unterminated YAML frontmatter block');
  }

  const headerLines = normalized.slice(4, end).split('\n');
  const metadata = {};
  for (const line of headerLines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colon = trimmed.indexOf(':');
    if (colon <= 0) continue;
    const key = trimmed.slice(0, colon).trim();
    const rawValue = trimmed.slice(colon + 1);
    metadata[key] = unquoteYamlScalar(rawValue);
  }

  const skillName = typeof metadata.name === 'string' && metadata.name.trim()
    ? metadata.name.trim()
    : SKILL_NAME;
  const description = typeof metadata.description === 'string' ? metadata.description.trim() : '';
  if (!description) {
    throw new Error('dsh-grill-me: SKILL.md is missing a non-empty description');
  }

  const rawWhenToUse = metadata.when_to_use ?? metadata.whenToUse;
  const whenToUse = typeof rawWhenToUse === 'string' && rawWhenToUse.trim()
    ? rawWhenToUse.trim()
    : undefined;
  const content = normalized.slice(end + 5).trim();
  if (!content) {
    throw new Error('dsh-grill-me: SKILL.md body must not be empty');
  }

  return {
    name: skillName,
    description,
    ...(whenToUse ? { whenToUse } : {}),
    content,
  };
}

export function loadBundledSkill(skillFilePath = SKILL_FILE_PATH) {
  const raw = fs.readFileSync(skillFilePath, 'utf8');
  const parsed = parseSkillMarkdown(raw);
  return {
    ...parsed,
    path: skillFilePath,
    resourceBase: {
      kind: 'directory',
      path: path.dirname(skillFilePath),
    },
  };
}

/**
 * Create an immutable user message matching `@deepseek-ai/dsh-llm`'s `createUserMessage` contract.
 */
export function createUserMessage(input) {
  return deepFreeze(
    structuredClone({
      ...input,
      role: 'user',
      id: randomUUID(),
    }),
  );
}

function escapeAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;');
}

function escapeText(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function renderInlineSkillBlock(skill) {
  const basePath = skill.resourceBase?.path;
  const resourceLines = basePath
    ? [
        `Base directory for this skill: ${escapeText(basePath)}`,
        'Resolve relative paths mentioned by this skill against the base directory before using them. Load referenced resources only as needed.',
      ]
    : ['Load referenced resources only as needed.'];

  return [
    `<skill_content name="${escapeAttr(skill.name)}">`,
    '<skill_resources>',
    ...resourceLines,
    '</skill_resources>',
    '',
    '<skill_instructions>',
    skill.content,
    '</skill_instructions>',
    '</skill_content>',
  ].join('\n');
}

/**
 * Build the user-visible followup text emitted by `/grill-me`.
 *
 * Including a whitespace-bounded `/grill-me` token lets DSH's `dsh-tool-skill`
 * pre-step hook deterministically inject the canonical `<skill_content>` block
 * without duplicating instructions in the chat bubble. When `inlineSkill` is
 * supplied (e.g., profiles running without `dsh-tool-skill`), the skill block
 * is appended as a self-contained fallback.
 */
export function buildGrillCommandPrompt(rawInput, inlineSkill) {
  const topic = String(rawInput ?? '').trim();
  const baseText = topic
    ? `/${SKILL_NAME}\n\n${topic}`
    : `/${SKILL_NAME}\n\n${DEFAULT_EMPTY_TOPIC_PROMPT}`;
  if (!inlineSkill) return baseText;
  return `${baseText}\n\n${renderInlineSkillBlock(inlineSkill)}`;
}

function shouldInlineSkillFallback(ctx, agent) {
  let tools;
  try {
    tools = typeof ctx?.get === 'function' ? ctx.get('tools') : ctx?.tools;
  } catch {
    return false;
  }
  if (!tools || typeof tools.get !== 'function') return false;
  try {
    return tools.get('skill', agent) === undefined;
  } catch {
    return false;
  }
}

export function apply(ctx) {
  const skill = loadBundledSkill();

  ctx.effect(
    () =>
      ctx.skills.register({
        name: skill.name,
        description: skill.description,
        ...(skill.whenToUse ? { whenToUse: skill.whenToUse } : {}),
        invocation: {
          modelInvocable: true,
          userInvocable: true,
        },
        source: 'bundled',
        content: skill.content,
        path: skill.path,
        resourceBase: skill.resourceBase,
      }),
    'dsh-grill-me: register grill-me skill',
  );

  const existing = typeof ctx.commands?.find === 'function'
    ? ctx.commands.find(undefined, COMMAND_NAME)
    : undefined;
  if (existing) {
    ctx.logger?.warn?.(
      'dsh-grill-me: /grill-me is already registered in this profile; keeping existing command',
    );
    return;
  }

  ctx.effect(
    () =>
      ctx.commands.register({
        definitionId: COMMAND_DEFINITION_ID,
        name: COMMAND_NAME,
        description: COMMAND_DESCRIPTION,
        input: {
          hint: COMMAND_INPUT_HINT,
          attachments: true,
        },
        handler: async ({ agent, rawInput, attachments = [] }) => {
          const inlineSkill = shouldInlineSkillFallback(ctx, agent) ? skill : undefined;
          const text = buildGrillCommandPrompt(rawInput, inlineSkill);
          const content = [
            ...(Array.isArray(attachments) ? attachments : []),
            { type: 'text', text },
          ];
          await agent.followup(
            createUserMessage({
              content,
              source: { kind: 'user' },
            }),
          );
          return { kind: 'success' };
        },
      }),
    'dsh-grill-me: register /grill-me command',
  );
}
