import React, { useEffect, useRef, useState } from 'react';
import { Switch } from '@deepseek-ai/dsh-client-ui-primitives';
import { rpc } from './rpc.js';
import {
  DEFAULT_SETTINGS,
  MAX_APPENDIX_CHARS,
  OUTPUT_STYLE_IDS,
  type OutputStyleId,
  type OutputStyleSettings,
  type OutputStyleSettingsPatch,
} from '../core/types.js';

type Translator = (key: string, params?: Record<string, unknown>) => string;

export function OutputStyleSettingsSection({ ctx, t }: { ctx: any; t: Translator }) {
  const [settings, setSettings] = useState<OutputStyleSettings>(DEFAULT_SETTINGS);
  const [appendix, setAppendix] = useState('');
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState<{ text: string; error?: boolean } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const refreshPreview = (patch: OutputStyleSettingsPatch = {}) =>
    rpc<{ text: string }>(ctx, 'preview', patch as Record<string, unknown>)
      .then((r) => setPreview(r.text))
      .catch(() => undefined);

  useEffect(() => {
    rpc<OutputStyleSettings>(ctx, 'settings')
      .then((value) => {
        setSettings(value);
        setAppendix(value.customAppendix);
        setLoaded(true);
        refreshPreview();
      })
      .catch((error) => setStatus({ text: String(error?.message ?? error), error: true }));
    return () => clearTimeout(timer.current);
  }, []);

  const save = async (patch: OutputStyleSettingsPatch) => {
    setSettings((cur) => ({ ...cur, ...patch }));
    try {
      const next = await rpc<OutputStyleSettings>(ctx, 'updateSettings', patch as Record<string, unknown>);
      setSettings(next);
      setStatus({ text: t('settings.saved') });
      refreshPreview();
    } catch (error: any) {
      setStatus({ text: String(error?.message ?? error), error: true });
    }
  };

  const onAppendix = (value: string) => {
    setAppendix(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save({ customAppendix: value }), 600);
  };

  const cardsApply = settings.style === 'explanatory' || settings.style === 'learning' || settings.style === 'suggest';

  return (
    <div className="dos-settings">
      <div>
        <h2 className="dos-settings-title">{t('settings.title')}</h2>
        <p className="dos-settings-sub">{t('settings.subtitle')}</p>
      </div>

      <div className="dos-style-grid" role="radiogroup" aria-label={t('settings.title')}>
        {OUTPUT_STYLE_IDS.map((id: OutputStyleId) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={settings.style === id}
            disabled={!loaded}
            className={`dos-style-option${settings.style === id ? ' is-active' : ''}`}
            onClick={() => settings.style !== id && save({ style: id })}
          >
            <span className="dos-style-name">
              {t(`style.${id}.label`)}
              {id === 'suggest' ? <span className="dos-badge">DSH</span> : null}
            </span>
            <span className="dos-style-desc">{t(`style.${id}.desc`)}</span>
          </button>
        ))}
      </div>

      <div>
        <div className="dos-row">
          <div className="dos-row-text">
            <span className="dos-row-title">{t('settings.cards.title')}</span>
            <span className="dos-row-desc">
              {t(cardsApply ? 'settings.cards.desc' : 'settings.cards.inactive')}
            </span>
          </div>
          <Switch
            label={t('settings.cards.title')}
            checked={settings.cards}
            disabled={!loaded}
            onChange={(next) => save({ cards: next })}
          />
        </div>
        <div className="dos-row">
          <div className="dos-row-text">
            <span className="dos-row-title">{t('settings.subagents.title')}</span>
            <span className="dos-row-desc">{t('settings.subagents.desc')}</span>
          </div>
          <Switch
            label={t('settings.subagents.title')}
            checked={settings.applyToSubagents}
            disabled={!loaded}
            onChange={(next) => save({ applyToSubagents: next })}
          />
        </div>
      </div>

      <div>
        <div className="dos-row-text" style={{ marginBottom: 8 }}>
          <span className="dos-row-title">{t('settings.appendix.title')}</span>
          <span className="dos-row-desc">{t('settings.appendix.desc')}</span>
        </div>
        <textarea
          className="dos-textarea"
          value={appendix}
          maxLength={MAX_APPENDIX_CHARS}
          disabled={!loaded}
          placeholder={t('settings.appendix.placeholder')}
          onChange={(e) => onAppendix(e.target.value)}
        />
      </div>

      <div>
        <div className="dos-row-text" style={{ marginBottom: 8 }}>
          <span className="dos-row-title">{t('settings.preview.title')}</span>
          <span className="dos-row-desc">{t('settings.preview.desc')}</span>
        </div>
        <pre className="dos-preview">{preview || t('settings.preview.empty')}</pre>
      </div>

      {status ? <div className={`dos-status${status.error ? ' dos-error' : ''}`}>{status.text}</div> : null}
    </div>
  );
}
