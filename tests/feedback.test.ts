import { describe, expect, it } from 'vitest';
import {
  buildFeedbackDraft,
  FEEDBACK_NEW_ISSUE_BASE,
  isOfficialFeedbackDialog,
  locateOfficialDialogParts,
  readOfficialFeedbackDraft,
} from '../packages/bundle/src/client/feedback.js';
import type { ControlStatusResponse } from '../packages/bundle/src/client/rpc.js';

const SAMPLE_STATUS: ControlStatusResponse = {
  modules: [
    {
      id: 'model-hub',
      legacyPackageName: 'dsh-model-hub',
      category: 'models-orchestration',
      stage: 'active',
      hasHost: true,
      hasClient: true,
      enabled: true,
      status: 'active',
    },
    {
      id: 'usage',
      legacyPackageName: 'dsh-usage',
      category: 'analytics-maintenance',
      stage: 'active',
      hasHost: true,
      hasClient: true,
      enabled: false,
      status: 'disabled',
    },
    {
      id: 'workflow',
      legacyPackageName: 'dsh-workflow',
      category: 'models-orchestration',
      stage: 'active',
      hasHost: true,
      hasClient: true,
      enabled: false,
      status: 'error',
      message: 'Sample boot failure',
    },
  ],
  enabledMap: {} as ControlStatusResponse['enabledMap'],
  legacyConflicts: [],
  loaderManaged: true,
  diagnostics: {
    version: '0.4.4',
    platform: 'win32',
    arch: 'x64',
    nodeVersion: 'v24.0.0',
  },
};

function makeFakeDialog(options: {
  chipCount: number;
  activeChipText?: string;
  textareaValue?: string;
  portalGroupOnly?: boolean;
}) {
  const chips = Array.from({ length: options.chipCount }, (_, idx) => ({
    textContent: idx === 0 && options.activeChipText ? options.activeChipText : `Chip ${idx + 1}`,
    pressed: idx === 0 && Boolean(options.activeChipText),
  }));
  const textarea =
    options.textareaValue !== undefined ? { value: options.textareaValue } : null;

  const content: Record<string, any> = {};
  const body: Record<string, any> = {
    parentElement: content,
    style: { display: '' },
    querySelector(sel: string) {
      if (sel === 'textarea') return textarea;
      if (sel === '[role="group"] button[aria-pressed="true"]') {
        return chips.find((c) => c.pressed) ?? null;
      }
      return null;
    },
  };
  const group: Record<string, any> = {
    parentElement: body,
    closest(sel: string) {
      if (sel === '[data-bdsh-feedback-portal]' && options.portalGroupOnly) return {};
      return null;
    },
    querySelectorAll(sel: string) {
      if (sel === 'button[aria-pressed]') return chips;
      return [];
    },
  };
  const footer: Record<string, any> = {
    style: { display: '' },
    hasAttribute: () => false,
  };
  const dialog: Record<string, any> = {
    children: [content, footer],
    getAttribute(attr: string) {
      if (attr === 'role') return 'dialog';
      if (attr === 'aria-modal') return 'true';
      return null;
    },
    querySelector(sel: string) {
      if (sel === 'textarea') return textarea;
      return null;
    },
    querySelectorAll(sel: string) {
      if (sel === '[role="group"]') return options.chipCount > 0 ? [group] : [];
      return [];
    },
  };
  content.parentElement = dialog;
  return { dialog: dialog as unknown as HTMLElement, content, body, footer };
}

describe('GitHub Issue feedback builder & Official/Better DSH modal switcher', () => {
  it('builds prefilled GitHub issue URL with module scope, official category, and diagnostics', () => {
    const draft = buildFeedbackDraft({
      kind: 'bug',
      moduleId: 'workflow',
      officialCategory: '产品功能与交互',
      details: 'Workflow panel freezes when switching workspaces.\nSteps: open workflow tab.',
      includeDiagnostics: true,
      status: SAMPLE_STATUS,
    });

    expect(draft.title).toBe('[Bug][workflow] Workflow panel freezes when switching workspaces.');
    expect(draft.labels).toBe('bug');
    expect(draft.truncated).toBe(false);
    expect(draft.url.startsWith(`${FEEDBACK_NEW_ISSUE_BASE}?`)).toBe(true);

    const parsed = new URL(draft.url);
    expect(parsed.searchParams.get('title')).toBe(draft.title);
    expect(parsed.searchParams.get('labels')).toBe('bug');
    const body = parsed.searchParams.get('body') ?? '';
    expect(body).toContain('`workflow` (`dsh-workflow`)');
    expect(body).toContain('产品功能与交互');
    expect(body).toContain('`v0.4.4`');
    expect(body).toContain('`win32/x64`');
    expect(body).toContain('`workflow` (error): Sample boot failure');
  });

  it('omits diagnostics when unchecked and maps feature/question labels', () => {
    const draft = buildFeedbackDraft({
      kind: 'enhancement',
      moduleId: 'all',
      title: 'Add keyboard shortcut for feedback',
      details: 'Would love a quick shortcut.',
      includeDiagnostics: false,
      status: SAMPLE_STATUS,
    });

    expect(draft.title).toBe('[Feature] Add keyboard shortcut for feedback');
    expect(draft.labels).toBe('enhancement');
    expect(draft.body).not.toContain('Better DSH Diagnostics');
  });

  it('safely caps encoded URL length for very long descriptions', () => {
    const draft = buildFeedbackDraft({
      kind: 'question',
      details: 'A'.repeat(12000),
      includeDiagnostics: true,
      status: SAMPLE_STATUS,
    });

    expect(draft.truncated).toBe(true);
    expect(draft.url.length).toBeLessThanOrEqual(6000);
    expect(draft.body.length).toBeGreaterThan(12000);
  });

  it('detects official 7-chip FeedbackDialog, resolves content/body/footer parts, and reads draft', () => {
    const official = makeFakeDialog({
      chipCount: 7,
      activeChipText: '稳定性和速度',
      textareaValue: 'Side question flickers occasionally',
    });
    const portalOnly = makeFakeDialog({
      chipCount: 7,
      portalGroupOnly: true,
      textareaValue: 'Self',
    });
    const unrelated = makeFakeDialog({
      chipCount: 2,
      textareaValue: 'Confirm delete',
    });

    expect(isOfficialFeedbackDialog(official.dialog)).toBe(true);
    expect(isOfficialFeedbackDialog(portalOnly.dialog)).toBe(false);
    expect(isOfficialFeedbackDialog(unrelated.dialog)).toBe(false);

    const parts = locateOfficialDialogParts(official.dialog);
    expect(parts).not.toBeNull();
    expect(parts?.content).toBe(official.content);
    expect(parts?.body).toBe(official.body);
    expect(parts?.footer).toBe(official.footer);

    const extracted = readOfficialFeedbackDraft(parts!.body);
    expect(extracted).toEqual({
      category: '稳定性和速度',
      details: 'Side question flickers occasionally',
    });
  });
});
