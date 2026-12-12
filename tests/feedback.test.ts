import { describe, expect, it } from 'vitest';
import {
  buildFeedbackDraft,
  FEEDBACK_NEW_ISSUE_BASE,
  isOfficialFeedbackDialog,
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
    version: '0.4.3',
    platform: 'win32',
    arch: 'x64',
    nodeVersion: 'v24.0.0',
  },
};

function makeFakeDialog(options: {
  ownModal?: boolean;
  chipCount: number;
  activeChipText?: string;
  textareaValue?: string;
}) {
  const chips = Array.from({ length: options.chipCount }, (_, idx) => ({
    textContent: idx === 0 && options.activeChipText ? options.activeChipText : `Chip ${idx + 1}`,
    pressed: idx === 0 && Boolean(options.activeChipText),
  }));
  const group = {
    querySelectorAll(sel: string) {
      if (sel === 'button[aria-pressed]') return chips;
      return [];
    },
  };
  const textarea =
    options.textareaValue !== undefined ? { value: options.textareaValue } : null;
  return {
    getAttribute(attr: string) {
      if (attr === 'role') return 'dialog';
      if (attr === 'aria-modal') return 'true';
      return null;
    },
    querySelector(sel: string) {
      if (sel === '[data-bdsh-feedback-modal="true"]') return options.ownModal ? {} : null;
      if (sel === 'textarea') return textarea;
      if (sel === '[role="group"]') return options.chipCount > 0 ? group : null;
      if (sel === '[role="group"] button[aria-pressed="true"]') {
        return chips.find((c) => c.pressed) ?? null;
      }
      return null;
    },
  } as unknown as HTMLElement;
}

describe('GitHub Issue feedback builder & official dialog bridge', () => {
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
    expect(body).toContain('`v0.4.3`');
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

  it('detects official 7-chip FeedbackDialog while ignoring Better DSH own feedback modal', () => {
    const official = makeFakeDialog({
      chipCount: 7,
      activeChipText: '稳定性和速度',
      textareaValue: 'Side question flickers occasionally',
    });
    const ownModal = makeFakeDialog({
      ownModal: true,
      chipCount: 7,
      textareaValue: 'Self',
    });
    const unrelatedModal = makeFakeDialog({
      chipCount: 2,
      textareaValue: 'Confirm delete',
    });

    expect(isOfficialFeedbackDialog(official)).toBe(true);
    expect(isOfficialFeedbackDialog(ownModal)).toBe(false);
    expect(isOfficialFeedbackDialog(unrelatedModal)).toBe(false);

    const extracted = readOfficialFeedbackDraft(official);
    expect(extracted).toEqual({
      category: '稳定性和速度',
      details: 'Side question flickers occasionally',
    });
  });
});
