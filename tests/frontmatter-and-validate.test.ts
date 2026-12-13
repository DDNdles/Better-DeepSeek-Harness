import { describe, expect, test } from 'vitest';
import { parseSkillDocument, renderSkillMarkdown } from '../src/core/frontmatter.js';

describe('SKILL.md frontmatter parsing and rendering', () => {
  test('parses valid frontmatter with DSH fields and round-trips cleanly', () => {
    const markdown = renderSkillMarkdown({
      name: 'release-check',
      description: 'Verify build artifacts before cutting a release.',
      whenToUse: 'Use before running npm publish or tagging a release.',
      modelInvocable: false,
      userInvocable: true,
      content: '# Release Checklist\n\nRun `npm run verify`.',
    });

    const parsed = parseSkillDocument(markdown);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.name).toBe('release-check');
    expect(parsed.description).toBe('Verify build artifacts before cutting a release.');
    expect(parsed.whenToUse).toBe('Use before running npm publish or tagging a release.');
    expect(parsed.invocation.modelInvocable).toBe(false);
    expect(parsed.invocation.userInvocable).toBe(true);
    expect(parsed.body).toContain('# Release Checklist');
  });

  test('rejects missing frontmatter, legacy fields, missing description, and invalid names', () => {
    const noFm = parseSkillDocument('# Just markdown');
    expect(noFm.ok).toBe(false);
    if (!noFm.ok) expect(noFm.code).toBe('missing-frontmatter');

    const legacy = parseSkillDocument('---\nname: demo\ndescription: hi\nmodelInvocable: true\n---\nBody');
    expect(legacy.ok).toBe(false);
    if (!legacy.ok) expect(legacy.code).toBe('invalid-invocation');

    const badName = parseSkillDocument('---\nname: Bad_Name\ndescription: hi\n---\nBody');
    expect(badName.ok).toBe(false);
    if (!badName.ok) expect(badName.code).toBe('invalid-name');

    const missingDesc = parseSkillDocument('---\nname: demo\n---\nBody');
    expect(missingDesc.ok).toBe(false);
    if (!missingDesc.ok) expect(missingDesc.code).toBe('missing-fields');
  });
});
