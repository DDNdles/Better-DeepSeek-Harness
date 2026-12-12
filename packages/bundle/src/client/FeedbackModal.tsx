import React, { useState } from 'react';
import { Button, Input, Modal } from '@deepseek-ai/dsh-client-ui-primitives';
import { MODULE_CATALOG, type ModuleId } from '@bdsh/shared';
import {
  buildFeedbackDraft,
  copyMarkdownToClipboard,
  FEEDBACK_KINDS,
  openGitHubIssue,
  type FeedbackKind,
} from './feedback.js';
import type { ControlStatusResponse } from './rpc.js';

type Translator = (key: string, params?: Record<string, unknown>) => string;

interface FeedbackModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly t: Translator;
  readonly status: ControlStatusResponse | null;
}

export function FeedbackModal({ open, onClose, t, status }: FeedbackModalProps) {
  const [kind, setKind] = useState<FeedbackKind>('bug');
  const [moduleId, setModuleId] = useState<ModuleId | 'all'>('all');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const buildCurrentDraft = () =>
    buildFeedbackDraft({
      kind,
      moduleId,
      title,
      details,
      includeDiagnostics,
      status,
    });

  const handleSubmit = async () => {
    const draft = buildCurrentDraft();
    const opened = openGitHubIssue(draft.url);
    if (opened) {
      setNotice(draft.truncated ? t('feedback.openedTruncated') : t('feedback.opened'));
    } else {
      await copyMarkdownToClipboard(draft.body);
      setNotice(t('feedback.popupBlocked'));
    }
  };

  const handleCopy = async () => {
    const draft = buildCurrentDraft();
    const ok = await copyMarkdownToClipboard(draft.body);
    setNotice(ok ? t('feedback.copied') : t('feedback.copyFailed'));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('feedback.modalTitle')}
      closeLabel={t('feedback.close')}
      className="bdsh-feedback-modal"
      footer={
        <div className="bdsh-modal-footer">
          <Button variant="primary" className="bdsh-modal-submit" onClick={() => void handleSubmit()}>
            {t('feedback.submitToGitHub')}
          </Button>
          <div className="bdsh-modal-footer-meta">
            <span className="bdsh-modal-hint">{notice ?? t('feedback.prefillHint')}</span>
            <button type="button" className="bdsh-link-btn" onClick={() => void handleCopy()}>
              {t('feedback.copyMarkdown')}
            </button>
          </div>
        </div>
      }
    >
      <div className="bdsh-feedback-form" data-bdsh-feedback-modal="true">
        <div className="bdsh-chip-row" role="group" aria-label={t('feedback.typeLabel')}>
          {FEEDBACK_KINDS.map((item) => (
            <button
              key={item}
              type="button"
              className={kind === item ? 'bdsh-chip bdsh-chip-active' : 'bdsh-chip'}
              aria-pressed={kind === item}
              onClick={() => setKind(item)}
            >
              {t(`feedback.types.${item}`)}
            </button>
          ))}
        </div>

        <div className="bdsh-field-row">
          <label className="bdsh-field-label" htmlFor="bdsh-modal-module">
            {t('feedback.moduleLabel')}
          </label>
          <select
            id="bdsh-modal-module"
            className="bdsh-select"
            value={moduleId}
            onChange={(e) => setModuleId(e.target.value as ModuleId | 'all')}
          >
            <option value="all">{t('feedback.moduleAll')}</option>
            {MODULE_CATALOG.map((mod) => (
              <option key={mod.id} value={mod.id}>
                {t(`settings.modules.${mod.id}.name`)} ({mod.id})
              </option>
            ))}
          </select>
        </div>

        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('feedback.titlePlaceholder')}
        />

        <textarea
          className="bdsh-textarea"
          aria-label={t('feedback.detailsLabel')}
          placeholder={t('feedback.detailsPlaceholder')}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />

        <label className="bdsh-checkbox-row">
          <input
            type="checkbox"
            checked={includeDiagnostics}
            onChange={(e) => setIncludeDiagnostics(e.target.checked)}
          />
          <span>{t('feedback.includeDiagnostics')}</span>
        </label>
      </div>
    </Modal>
  );
}
