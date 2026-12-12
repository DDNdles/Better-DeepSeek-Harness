import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  IconSearchOutlineRegular,
  IconWarningOutlineRegular,
  Input,
  SegmentedControl,
  Switch,
  Tag,
  type TagTone,
} from '@deepseek-ai/dsh-client-ui-primitives';
import {
  MODULE_CATEGORIES,
  MODULE_CATALOG,
  type ModuleCategory,
  type ModuleId,
  type ModuleRuntimeStatus,
  type ModuleStatusSnapshot,
} from '@bdsh/shared';
import {
  fetchControlStatus,
  resetDefaultsRpc,
  toggleModuleRpc,
  type ControlStatusResponse,
} from './rpc.js';
import { FeedbackModal } from './FeedbackModal.js';

type Translator = (key: string, params?: Record<string, unknown>) => string;

interface ControlCenterProps {
  readonly ctx: any;
  readonly t: Translator;
  readonly onStatusUpdated?: (status: ControlStatusResponse) => void;
}

const STATUS_TONE: Record<ModuleRuntimeStatus, TagTone> = {
  active: 'success',
  disabled: 'neutral',
  planned: 'quiet',
  conflict: 'warning',
  'dependency-disabled': 'warning',
  error: 'danger',
};

function buildFallbackStatus(): ControlStatusResponse {
  const modules: ModuleStatusSnapshot[] = MODULE_CATALOG.map((item) => ({
    id: item.id,
    legacyPackageName: item.legacyPackageName,
    category: item.category,
    stage: item.stage,
    hasHost: item.hasHost,
    hasClient: item.hasClient,
    enabled: item.defaultEnabled,
    status: item.stage === 'active' ? 'active' : 'planned',
  }));
  const enabledMap = Object.fromEntries(
    MODULE_CATALOG.map((item) => [item.id, item.defaultEnabled]),
  ) as ControlStatusResponse['enabledMap'];
  return { modules, enabledMap, legacyConflicts: [] };
}

export function ControlCenterSection({ ctx, t, onStatusUpdated }: ControlCenterProps) {
  const [data, setData] = useState<ControlStatusResponse>(buildFallbackStatus);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ModuleCategory>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchControlStatus(ctx, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setData(res);
        onStatusUpdated?.(res);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setNotice({ text: error instanceof Error ? error.message : String(error), error: true });
        }
      });
    return () => controller.abort();
  }, [ctx, onStatusUpdated]);

  const counts = useMemo(() => {
    let active = 0;
    let disabled = 0;
    let planned = 0;
    for (const item of data.modules) {
      if (item.status === 'active') active += 1;
      else if (item.status === 'planned') planned += 1;
      else disabled += 1;
    }
    return { active, disabled, planned };
  }, [data.modules]);

  const filteredByCategory = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const categories = category === 'all' ? MODULE_CATEGORIES : [category];
    return categories
      .map((cat) => {
        const items = data.modules.filter((m) => {
          if (m.category !== cat) return false;
          if (!needle) return true;
          const label = t(`settings.modules.${m.id}.name`).toLowerCase();
          const desc = t(`settings.modules.${m.id}.desc`).toLowerCase();
          return (
            m.id.toLowerCase().includes(needle) ||
            m.legacyPackageName.toLowerCase().includes(needle) ||
            label.includes(needle) ||
            desc.includes(needle)
          );
        });
        return { category: cat, items };
      })
      .filter((group) => group.items.length > 0);
  }, [category, data.modules, query, t]);

  const handleToggle = async (id: ModuleId, nextEnabled: boolean) => {
    setBusyId(id);
    setNotice(null);
    try {
      const updated = await toggleModuleRpc(ctx, id, nextEnabled);
      setData(updated);
      onStatusUpdated?.(updated);
      setNotice({ text: t('settings.saved') });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : String(error), error: true });
    } finally {
      setBusyId(null);
    }
  };

  const handleReset = async () => {
    setBusyId('__reset__');
    setNotice(null);
    try {
      const updated = await resetDefaultsRpc(ctx);
      setData(updated);
      onStatusUpdated?.(updated);
      setNotice({ text: t('settings.saved') });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : String(error), error: true });
    } finally {
      setBusyId(null);
    }
  };

  const categoryOptions = [
    { value: 'all' as const, label: t('settings.allCategories') },
    ...MODULE_CATEGORIES.map((cat) => ({
      value: cat,
      label: t(`settings.categories.${cat}`),
    })),
  ];

  return (
    <div className="bdsh-settings">
      <div className="bdsh-header">
        <div>
          <h2 className="bdsh-title">{t('settings.title')}</h2>
          <p className="bdsh-subtitle">{t('settings.subtitle')}</p>
        </div>
        <div className="bdsh-header-actions">
          <Tag tone="info">{t('settings.summary', counts)}</Tag>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFeedbackOpen(true)}
          >
            {t('feedback.button')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={busyId !== null}
            onClick={() => void handleReset()}
          >
            {t('settings.reset')}
          </Button>
        </div>
      </div>

      {data.legacyConflicts.length > 0 && (
        <div className="bdsh-banner bdsh-banner-warn">
          <IconWarningOutlineRegular size={16} aria-hidden="true" />
          <span>{t('settings.conflictBanner', { count: data.legacyConflicts.length })}</span>
        </div>
      )}

      <div className="bdsh-toolbar">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('settings.searchPlaceholder')}
          icon={<IconSearchOutlineRegular size={14} aria-hidden="true" />}
          className="bdsh-search"
        />
        <SegmentedControl
          id="bdsh-category-filter"
          value={category}
          options={categoryOptions}
          onChange={setCategory}
          label={t('settings.allCategories')}
        />
      </div>

      {filteredByCategory.map(({ category: cat, items }) => (
        <section key={cat} className="bdsh-group">
          <header className="bdsh-group-header">
            <h3>{t(`settings.categories.${cat}`)}</h3>
            <span className="bdsh-group-count">{items.length}</span>
          </header>
          <div className="bdsh-list">
            {items.map((mod) => {
              const toggleDisabled =
                busyId !== null || mod.stage !== 'active' || mod.status === 'conflict';
              return (
                <div key={mod.id} className="bdsh-row">
                  <div className="bdsh-row-info">
                    <div className="bdsh-row-title-line">
                      <span className="bdsh-row-name">{t(`settings.modules.${mod.id}.name`)}</span>
                      <Tag tone={STATUS_TONE[mod.status]}>{t(`settings.status.${mod.status}`)}</Tag>
                      <code className="bdsh-row-pkg">{mod.legacyPackageName}</code>
                    </div>
                    <p className="bdsh-row-desc">{t(`settings.modules.${mod.id}.desc`)}</p>
                    {mod.message && <p className="bdsh-row-msg">{mod.message}</p>}
                  </div>
                  <Switch
                    checked={mod.enabled && mod.stage === 'active' && mod.status !== 'conflict'}
                    disabled={toggleDisabled}
                    label={t(`settings.modules.${mod.id}.name`)}
                    onChange={(next) => void handleToggle(mod.id, next)}
                  />
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <div className="bdsh-footer">
        <span>{t('settings.reloadHint')}</span>
        {notice && (
          <span className={notice.error ? 'bdsh-notice-error' : 'bdsh-notice-ok'}>
            {notice.text}
          </span>
        )}
      </div>

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        t={t}
        status={data}
      />
    </div>
  );
}
