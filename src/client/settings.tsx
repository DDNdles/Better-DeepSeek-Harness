import React, { useEffect, useRef, useState } from 'react';
import { Button, Switch } from '@deepseek-ai/dsh-client-ui-primitives';
import {
  DEFAULT_SETTINGS,
  type NotifyResult,
  type NotifySettings,
  type NotifySettingsPatch,
} from '../core/types.js';
import { rpc } from './rpc.js';

type Translator = (key: string, params?: Record<string, unknown>) => string;

export function NotifySettingsSection({ ctx, t }: { ctx: any; t: Translator }) {
  const [settings, setSettings] = useState<NotifySettings>({ ...DEFAULT_SETTINGS });
  const [loaded, setLoaded] = useState(false);
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean } | null>(null);
  const committed = useRef<NotifySettings>({ ...DEFAULT_SETTINGS });
  const saves = useRef(Promise.resolve());
  const revision = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    rpc<NotifySettings>(ctx, 'settings', {}, controller.signal)
      .then((value) => {
        if (controller.signal.aborted) return;
        committed.current = value;
        setSettings(value);
        setLoaded(true);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setStatus({ text: error instanceof Error ? error.message : String(error), error: true });
        }
      });
    return () => {
      controller.abort();
      revision.current += 1;
    };
  }, [ctx]);

  const save = (patch: NotifySettingsPatch) => {
    const request = ++revision.current;
    setSettings((cur) => ({ ...cur, ...patch }));
    setStatus(null);
    saves.current = saves.current.then(async () => {
      try {
        committed.current = await rpc<NotifySettings>(ctx, 'updateSettings', { ...patch });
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

  const handleTest = async () => {
    setTesting(true);
    setStatus(null);
    try {
      const locale = typeof navigator !== 'undefined' ? navigator.language : undefined;
      const result = await rpc<NotifyResult>(ctx, 'test', locale ? { locale } : {});
      if (result.ok) {
        setStatus({ text: t('settings.testSent') });
      } else {
        setStatus({ text: result.error || t('settings.testFailed'), error: true });
      }
    } catch (error) {
      setStatus({ text: error instanceof Error ? error.message : String(error), error: true });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="dn-settings" data-testid="dsh-notify-settings">
      <div className="dn-card">
        <div className="dn-row">
          <div className="dn-row-text">
            <span className="dn-row-title">{t('settings.enabled.title')}</span>
            <span className="dn-row-desc">{t('settings.enabled.desc')}</span>
          </div>
          <Switch
            label={t('settings.enabled.title')}
            checked={settings.enabled}
            disabled={!loaded}
            onChange={(next) => save({ enabled: next })}
          />
        </div>

        <div className="dn-row">
          <div className="dn-row-text">
            <span className="dn-row-title">{t('settings.sound.title')}</span>
            <span className="dn-row-desc">{t('settings.sound.desc')}</span>
          </div>
          <Switch
            label={t('settings.sound.title')}
            checked={settings.sound}
            disabled={!loaded || !settings.enabled}
            onChange={(next) => save({ sound: next })}
          />
        </div>
      </div>

      <div className="dn-actions">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!loaded || testing}
          onClick={() => void handleTest()}
        >
          {testing ? t('settings.testing') : t('settings.testButton')}
        </Button>
        <span role="status" className={`dn-status${status?.error ? ' dn-error' : ''}`}>
          {status?.text ?? ''}
        </span>
      </div>
    </div>
  );
}
