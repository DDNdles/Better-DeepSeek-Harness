import React, { useCallback, useEffect, useState } from 'react';
import { Button, StateDot, Switch } from '@deepseek-ai/dsh-client-ui-primitives';
import {
  checkAutoUpdateNow,
  fetchAutoUpdateStatus,
  setAutoUpdateEnabled,
  type AutoUpdatePackageStatus,
} from './rpc.js';

type Translator = (key: string, params?: Record<string, unknown>) => string;

export interface PluginPackageSubjectRef {
  readonly name: string;
  readonly version?: string;
  readonly installed: boolean;
  readonly availability?: string;
  readonly official: boolean;
  readonly enabled: boolean;
}

export type PluginDetailSubject =
  | { readonly kind: 'bundle'; readonly pkg: PluginPackageSubjectRef }
  | { readonly kind: 'row'; readonly pkg: PluginPackageSubjectRef; readonly row: unknown }
  | { readonly kind: 'item'; readonly id: string };

export interface PluginAutoUpdateSectionProps {
  readonly ctx: any;
  readonly t: Translator;
  readonly subject?: PluginDetailSubject;
}

function formatClock(timestamp: number): string {
  const date = new Date(timestamp);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatIntervalHours(ms: number): string {
  const hours = Math.max(1, Math.round(ms / (60 * 60 * 1000)));
  return String(hours);
}

export function isEligibleAutoUpdateSubject(
  subject: PluginDetailSubject | undefined,
): subject is { readonly kind: 'bundle'; readonly pkg: PluginPackageSubjectRef } {
  return Boolean(
    subject &&
      subject.kind === 'bundle' &&
      subject.pkg &&
      subject.pkg.installed &&
      !subject.pkg.official &&
      typeof subject.pkg.name === 'string' &&
      subject.pkg.name.trim().length > 0,
  );
}

export function PluginAutoUpdateSection({ ctx, t, subject }: PluginAutoUpdateSectionProps) {
  const eligible = isEligibleAutoUpdateSubject(subject);
  const packageName = eligible ? subject.pkg.name : '';

  const [status, setStatus] = useState<AutoUpdatePackageStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);
  const [transientError, setTransientError] = useState<string | null>(null);

  const loadStatus = useCallback(
    async (signal?: AbortSignal) => {
      if (!packageName) return;
      setLoading(true);
      try {
        const next = await fetchAutoUpdateStatus(ctx, packageName, signal);
        if (!signal?.aborted) {
          setStatus(next);
          setTransientError(null);
        }
      } catch (error) {
        if (!signal?.aborted) {
          setTransientError(error instanceof Error ? error.message : String(error));
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [ctx, packageName],
  );

  useEffect(() => {
    if (!eligible || !packageName) {
      setStatus(null);
      return;
    }
    const controller = new AbortController();
    void loadStatus(controller.signal);
    return () => controller.abort();
  }, [eligible, packageName, loadStatus]);

  if (!eligible) return null;

  const isBusy = checking || Boolean(status?.inFlight);
  const enabled = status ? status.enabled : packageName === 'better-deepseek-harness';
  const intervalHours = formatIntervalHours(status?.checkIntervalMs ?? 6 * 60 * 60 * 1000);
  const switchDescId = `bdsh-auto-update-desc-${packageName.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

  const handleToggle = async (nextEnabled: boolean) => {
    if (saving) return;
    setSaving(true);
    setTransientError(null);
    try {
      const updated = await setAutoUpdateEnabled(ctx, packageName, nextEnabled);
      setStatus(updated);
    } catch (error) {
      setTransientError(error instanceof Error ? error.message : String(error));
    } finally {
      setSaving(false);
    }
  };

  const handleCheckNow = async () => {
    if (isBusy) return;
    setChecking(true);
    setTransientError(null);
    try {
      const response = await checkAutoUpdateNow(ctx, packageName);
      setStatus(response.status);
    } catch (error) {
      setTransientError(error instanceof Error ? error.message : String(error));
    } finally {
      setChecking(false);
    }
  };

  let dotState: 'ongoing' | 'done' | 'error' | 'warning' | 'idle' = 'idle';
  let statusText = enabled
    ? t('autoUpdate.statusEnabled', { hours: intervalHours })
    : t('autoUpdate.statusDisabled');

  if (isBusy) {
    dotState = 'ongoing';
    statusText = t('autoUpdate.statusChecking');
  } else if (transientError) {
    dotState = 'error';
    statusText = t('autoUpdate.statusFailed', { reason: transientError });
  } else if (status?.lastOutcome === 'not-updatable') {
    dotState = 'warning';
    statusText = t('autoUpdate.statusNotUpdatable');
  } else if (status?.lastOutcome === 'failed') {
    dotState = 'error';
    statusText = t('autoUpdate.statusFailed', {
      reason: status.lastMessage || t('autoUpdate.unknownError'),
    });
  } else if (status?.lastOutcome === 'updated' && status.lastUpdatedTo) {
    dotState = 'done';
    statusText = t('autoUpdate.statusUpdated', {
      from: status.lastUpdatedFrom ?? subject.pkg.version ?? '?',
      to: status.lastUpdatedTo,
    });
  } else if (status?.lastOutcome === 'up-to-date') {
    dotState = 'done';
    statusText =
      typeof status.lastCheckAt === 'number'
        ? t('autoUpdate.statusUpToDateAt', { time: formatClock(status.lastCheckAt) })
        : t('autoUpdate.statusUpToDate');
  } else if (typeof status?.lastUpdatedTo === 'string' && typeof status.lastUpdatedAt === 'number') {
    dotState = 'done';
    statusText = t('autoUpdate.statusLastUpdated', {
      to: status.lastUpdatedTo,
      time: formatClock(status.lastUpdatedAt),
    });
  }

  return (
    <section className="bdsh-detail-section" data-bdsh-auto-update={packageName}>
      <div className="bdsh-section-head">
        <h4 className="bdsh-section-title">{t('autoUpdate.title')}</h4>
        <span className="bdsh-section-spacer" />
        <Button
          variant="ghost"
          size="sm"
          disabled={isBusy || loading || status?.pluginManagerAvailable === false}
          onClick={() => void handleCheckNow()}
        >
          {isBusy ? t('autoUpdate.checking') : t('autoUpdate.checkNow')}
        </Button>
      </div>
      <div className="bdsh-auto-update-panel">
        <div className="bdsh-auto-update-row">
          <div className="bdsh-auto-update-copy">
            <span className="bdsh-auto-update-label">{t('autoUpdate.toggleLabel')}</span>
            <span id={switchDescId} className="bdsh-auto-update-desc">
              {t('autoUpdate.toggleDesc', { hours: intervalHours })}
            </span>
          </div>
          <Switch
            checked={enabled}
            disabled={saving || loading}
            label={t('autoUpdate.toggleAria', { name: packageName })}
            describedBy={switchDescId}
            onChange={(next) => void handleToggle(next)}
          />
        </div>
        <div className="bdsh-auto-update-status" role="status">
          <StateDot state={dotState} size={10} />
          <span className="bdsh-auto-update-status-text">{statusText}</span>
        </div>
      </div>
    </section>
  );
}
