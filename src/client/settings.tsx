import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Switch } from '@deepseek-ai/dsh-client-ui-primitives';
import { DEFAULT_SETTINGS, type StyleMemorySettings } from '../core/types.js';
import { rpc } from './rpc.js';

type Translator = (key: string, params?: Record<string, unknown>) => string;

export function StyleMemoryGeneralRow({ ctx, t }: { ctx: any; t: Translator }) {
  const [enabled, setEnabled] = useState<boolean>(DEFAULT_SETTINGS.enabled);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const committed = useRef<boolean>(DEFAULT_SETTINGS.enabled);
  const saves = useRef(Promise.resolve());

  useEffect(() => {
    const controller = new AbortController();
    rpc<StyleMemorySettings>(ctx, 'settings', {}, controller.signal)
      .then((settings) => {
        if (controller.signal.aborted) return;
        const next = typeof settings?.enabled === 'boolean' ? settings.enabled : DEFAULT_SETTINGS.enabled;
        committed.current = next;
        setEnabled(next);
        setLoaded(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoaded(true);
          setFailed(true);
        }
      });
    return () => controller.abort();
  }, [ctx]);

  const onChange = useCallback(
    (next: boolean) => {
      setFailed(false);
      setEnabled(next);
      setBusy(true);
      saves.current = saves.current.then(async () => {
        try {
          await rpc(ctx, 'updateSettings', {
            enabled: next,
            autoLearn: next,
            injectProfile: next,
          });
          committed.current = next;
        } catch {
          setEnabled(committed.current);
          setFailed(true);
        } finally {
          setBusy(false);
        }
      });
    },
    [ctx],
  );

  return (
    <div className="dsm-general-row">
      <div className="dsm-general-text">
        <div className="dsm-general-title">{t('settings.title')}</div>
        <div className="dsm-general-desc">{t('settings.description')}</div>
        {failed && (
          <div role="alert" className="dsm-general-error">
            {t('settings.error')}
          </div>
        )}
      </div>
      <Switch
        checked={enabled}
        disabled={!loaded || busy}
        label={t('settings.title')}
        onChange={onChange}
      />
    </div>
  );
}
