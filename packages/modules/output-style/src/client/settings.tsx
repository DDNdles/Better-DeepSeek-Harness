import React, { useEffect, useId, useRef, useState } from 'react';
import { CodeBlock, IconCodeOutlineRegular, Switch } from '@deepseek-ai/dsh-client-ui-primitives';
import { renderStylePrompt } from '../core/styles.js';
import { rpc } from './rpc.js';
import { StylePicker } from './StylePicker.js';
import {
  DEFAULT_SETTINGS,
  MAX_APPENDIX_CHARS,
  type OutputStyleSettings,
  type OutputStyleSettingsPatch,
} from '../core/types.js';

type Translator = (key: string, params?: Record<string, unknown>) => string;

export function OutputStyleSettingsSection({ ctx, t }: { ctx: any; t: Translator }) {
  const [settings, setSettings] = useState<OutputStyleSettings>(DEFAULT_SETTINGS);
  const [appendix, setAppendix] = useState('');
  const [status, setStatus] = useState<{ text: string; error?: boolean } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const appendixId = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const committed = useRef(DEFAULT_SETTINGS);
  const saves = useRef(Promise.resolve());
  const revision = useRef(0);
  const preview = renderStylePrompt({ ...settings, customAppendix: appendix });

  useEffect(() => {
    const controller = new AbortController();
    rpc<OutputStyleSettings>(ctx, 'settings', {}, controller.signal)
      .then((value) => {
        if (controller.signal.aborted) return;
        committed.current = value;
        setSettings(value);
        setAppendix(value.customAppendix);
        setLoaded(true);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setStatus({ text: String(error?.message ?? error), error: true });
      });
    return () => {
      controller.abort();
      clearTimeout(timer.current);
      revision.current += 1;
    };
  }, [ctx]);

  const save = (patch: OutputStyleSettingsPatch) => {
    const request = ++revision.current;
    setSettings((cur) => ({ ...cur, ...patch }));
    setStatus(null);
    saves.current = saves.current.then(async () => {
      try {
        committed.current = await rpc<OutputStyleSettings>(ctx, 'updateSettings', { ...patch });
        if (request === revision.current) {
          setSettings(committed.current);
          setStatus({ text: t('settings.saved') });
        }
      } catch (error) {
        if (request === revision.current) {
          setSettings(committed.current);
          setStatus({ text: error instanceof Error ? error.message : String(error), error: true });
        }
      }
    });
  };

  const onAppendix = (value: string) => {
    setAppendix(value);
    setStatus(null);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save({ customAppendix: value }), 600);
  };

  return (
    <div className="dos-settings">
      <StylePicker value={loaded ? settings.style : null} t={t} onChange={(style) => save({ style })} />

      <div>
        <div className="dos-row">
          <span>{t('settings.cards.title')}</span>
          <Switch
            label={t('settings.cards.title')}
            checked={settings.cards}
            disabled={!loaded}
            onChange={(next) => save({ cards: next })}
          />
        </div>
        <div className="dos-row">
          <span>{t('settings.subagents.title')}</span>
          <Switch
            label={t('settings.subagents.title')}
            checked={settings.applyToSubagents}
            disabled={!loaded}
            onChange={(next) => save({ applyToSubagents: next })}
          />
        </div>
      </div>

      <div className="dos-field">
        <label className="dos-field-title" htmlFor={appendixId}>{t('settings.appendix.title')}</label>
        <textarea
          id={appendixId}
          className="dos-textarea"
          value={appendix}
          maxLength={MAX_APPENDIX_CHARS}
          disabled={!loaded}
          placeholder={t('settings.appendix.placeholder')}
          onChange={(e) => onAppendix(e.target.value)}
        />
      </div>

      <section className="dos-field">
        <h3 className="dos-field-title dos-preview-title">
          <IconCodeOutlineRegular size={16} aria-hidden="true" />
          {t('settings.preview.title')}
        </h3>
        {loaded && (preview
          ? <CodeBlock className="dos-preview" code={preview} lang="markdown" lineNumbers
              key={settings.style} copyLabel={t('settings.preview.copy')} copiedLabel={t('settings.preview.copied')} />
          : <p className="dos-preview-empty">{t('settings.preview.empty')}</p>)}
      </section>

      <div role="status" className={`dos-status${status?.error ? ' dos-error' : ''}`}>{status?.text}</div>
    </div>
  );
}
