import React, { useCallback, useMemo, useState } from 'react';
import { OptionMenu, type OptionMenuOption } from './OptionMenu.js';

export interface AuxiliarySlotDescriptor {
  readonly id: string;
  readonly settingsNs: string;
  readonly defaultModel?: 'auxiliary' | 'primary' | string;
  readonly label?: string | Record<string, string>;
  readonly rowId?: string;
}

export interface AuxiliaryNamespaceEntry {
  readonly ns: string;
  readonly revision?: number;
  readonly value?: Record<string, unknown>;
}

export interface CatalogModelEffort {
  readonly id: string;
  readonly name?: string;
}

export interface CatalogModelEntry {
  readonly id: string;
  readonly name?: string;
  readonly reasoningEfforts?: readonly CatalogModelEffort[] | Record<string, unknown>;
}

export interface CatalogProviderGroup {
  readonly id: string;
  readonly name?: string;
  readonly models: readonly CatalogModelEntry[];
}

export interface AuxiliaryModelsState {
  readonly sharedNamespace: AuxiliaryNamespaceEntry;
  readonly slotNamespaces: Readonly<Record<string, AuxiliaryNamespaceEntry>>;
  readonly slots: readonly AuxiliarySlotDescriptor[];
  readonly catalogGroups: readonly CatalogProviderGroup[];
}

export interface AuxiliaryModelsCardProps {
  readonly ctx: any;
  readonly state: AuxiliaryModelsState | undefined;
  readonly writable: boolean;
  readonly t: (key: string) => string;
  readonly onReload: () => Promise<void>;
  readonly showToast: (text: string, isError?: boolean) => void;
}

type AuxiliaryModelValue = 'automatic' | 'auxiliary' | 'primary' | { provider: string; model: string };

function readModelValue(
  ns: AuxiliaryNamespaceEntry | undefined,
  fallback: 'automatic' | 'auxiliary' | 'primary',
): AuxiliaryModelValue {
  const saved = ns?.value?.model;
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    const rec = saved as Record<string, unknown>;
    if (typeof rec.provider === 'string' && rec.provider && typeof rec.model === 'string' && rec.model) {
      return { provider: rec.provider, model: rec.model };
    }
  }
  if (saved === 'automatic' || saved === 'auxiliary' || saved === 'primary') {
    return saved;
  }
  return fallback;
}

function readEffortValue(ns: AuxiliaryNamespaceEntry | undefined): string {
  return typeof ns?.value?.reasoningEffort === 'string' ? ns.value.reasoningEffort : '';
}

function encodeRouteKey(value: AuxiliaryModelValue): string {
  return typeof value === 'string' ? value : JSON.stringify([value.provider, value.model]);
}

function decodeRouteKey(key: string): AuxiliaryModelValue {
  if (key === 'automatic' || key === 'auxiliary' || key === 'primary') return key;
  try {
    const parsed = JSON.parse(key);
    if (Array.isArray(parsed) && typeof parsed[0] === 'string' && typeof parsed[1] === 'string') {
      return { provider: parsed[0], model: parsed[1] };
    }
  } catch {
    // Fallback below
  }
  return 'automatic';
}

function normalizeEfforts(raw: CatalogModelEntry['reasoningEfforts']): readonly CatalogModelEffort[] {
  if (Array.isArray(raw)) {
    return raw.filter((item): item is CatalogModelEffort => Boolean(item && typeof item.id === 'string'));
  }
  if (raw && typeof raw === 'object') {
    return Object.keys(raw).map((id) => ({ id, name: id }));
  }
  return [];
}

function resolveSlotLabel(
  slot: AuxiliarySlotDescriptor,
  localeId: string,
  t: (key: string) => string,
): string {
  if (slot.id === 'session-title') {
    const translated = t('auxiliary.slot.sessionTitle');
    if (translated !== 'auxiliary.slot.sessionTitle') return translated;
  }
  if (typeof slot.label === 'string' && slot.label.trim()) return slot.label.trim();
  if (slot.label && typeof slot.label === 'object') {
    const baseLang = localeId.split(/[-_]/)[0]?.toLowerCase() ?? 'en';
    const picked =
      slot.label[localeId] ??
      slot.label[baseLang] ??
      slot.label.en ??
      Object.values(slot.label).find((v) => typeof v === 'string' && v.trim());
    if (picked) return picked;
  }
  return slot.id;
}

export function AuxiliaryModelsCard({
  ctx,
  state,
  writable,
  t,
  onReload,
  showToast,
}: AuxiliaryModelsCardProps) {
  const [busyNs, setBusyNs] = useState<string | undefined>();

  const localeId = useMemo(() => {
    try {
      const snap = ctx?.locale?.getSnapshot?.();
      if (typeof snap?.locale === 'string' && snap.locale) return snap.locale;
      if (typeof snap?.id === 'string' && snap.id) return snap.id;
    } catch {
      // ignore
    }
    return typeof navigator !== 'undefined' ? navigator.language || 'en' : 'en';
  }, [ctx]);

  const { routeOptions, effortMap } = useMemo(() => {
    const options: OptionMenuOption<string>[] = [];
    const efforts = new Map<string, readonly CatalogModelEffort[]>();
    for (const group of state?.catalogGroups ?? []) {
      const groupName = group.name || group.id;
      for (const model of group.models ?? []) {
        const key = JSON.stringify([group.id, model.id]);
        options.push({
          value: key,
          label: model.name && model.name !== model.id ? `${model.name} (${groupName})` : `${model.id} (${groupName})`,
          hint: `${group.id}/${model.id}`,
        });
        const list = normalizeEfforts(model.reasoningEfforts);
        if (list.length > 0) efforts.set(key, list);
      }
    }
    return { routeOptions: options, effortMap: efforts };
  }, [state?.catalogGroups]);

  const mutateAuxiliary = useCallback(
    async (
      ns: AuxiliaryNamespaceEntry,
      edits: Array<{ op: 'set'; path: string[]; value: unknown } | { op: 'unset'; path: string[] }>,
    ) => {
      if (!ctx?.remote?.settings?.mutate) return;
      setBusyNs(ns.ns);
      try {
        const res = await ctx.remote.settings.mutate(ns.ns, edits, ns.revision);
        if (!res?.ok) {
          throw new Error(res?.error?.message || t('auxiliary.saveFailed'));
        }
        await onReload();
      } catch (err) {
        showToast(err instanceof Error ? err.message : t('auxiliary.saveFailed'), true);
      } finally {
        setBusyNs(undefined);
      }
    },
    [ctx, onReload, showToast, t],
  );

  if (!state) return null;

  const sharedModel = readModelValue(state.sharedNamespace, 'automatic');
  const sharedModelKey = encodeRouteKey(sharedModel);
  const sharedEffort = readEffortValue(state.sharedNamespace);
  const sharedEfforts = effortMap.get(sharedModelKey) ?? [];

  const sharedOptions: OptionMenuOption<string>[] = [
    { value: 'automatic', label: t('auxiliary.automatic'), hint: t('auxiliary.automaticHint') },
    ...routeOptions,
  ];

  const editableSlots = state.slots.filter((slot) => Boolean(state.slotNamespaces[slot.settingsNs]));

  return (
    <div className="dmh-auxiliary-card" data-testid="dsh-model-hub-auxiliary">
      <div className="dmh-auxiliary-head">
        <div className="dmh-auxiliary-title">{t('auxiliary.title')}</div>
        <div className="dmh-auxiliary-desc">{t('auxiliary.subtitle')}</div>
      </div>

      <div className="dmh-auxiliary-list">
        {/* Shared default auxiliary model */}
        <div className="dmh-auxiliary-row" data-auxiliary-slot="default">
          <span className="dmh-auxiliary-label">{t('auxiliary.defaultModel')}</span>
          <div className="dmh-auxiliary-controls">
            <div className="dmh-auxiliary-picker">
              <OptionMenu<string>
                ariaLabel={t('auxiliary.defaultModel')}
                value={sharedModelKey}
                options={sharedOptions}
                disabled={!writable || busyNs === state.sharedNamespace.ns}
                onChange={(nextKey) => {
                  const nextModel = decodeRouteKey(nextKey);
                  void mutateAuxiliary(state.sharedNamespace, [
                    { op: 'set', path: ['model'], value: nextModel },
                    { op: 'unset', path: ['reasoningEffort'] },
                  ]);
                }}
              />
            </div>
            {sharedEfforts.length > 0 ? (
              <div className="dmh-auxiliary-effort">
                <OptionMenu<string>
                  ariaLabel={`${t('auxiliary.defaultModel')} · ${t('auxiliary.effort')}`}
                  value={sharedEffort}
                  options={[
                    { value: '', label: t('auxiliary.effortDefault') },
                    ...sharedEfforts.map((e) => ({ value: e.id, label: e.name || e.id })),
                  ]}
                  disabled={!writable || busyNs === state.sharedNamespace.ns}
                  onChange={(nextEffort) => {
                    void mutateAuxiliary(
                      state.sharedNamespace,
                      nextEffort
                        ? [{ op: 'set', path: ['reasoningEffort'], value: nextEffort }]
                        : [{ op: 'unset', path: ['reasoningEffort'] }],
                    );
                  }}
                />
              </div>
            ) : null}
          </div>
        </div>

        {/* Per-task auxiliary slots */}
        {editableSlots.map((slot) => {
          const ns = state.slotNamespaces[slot.settingsNs]!;
          const fallbackPolicy = slot.defaultModel === 'primary' ? 'primary' : 'auxiliary';
          const slotModel = readModelValue(ns, fallbackPolicy);
          const slotModelKey = encodeRouteKey(slotModel);
          const slotEffort = readEffortValue(ns);
          const slotEfforts = effortMap.get(slotModelKey) ?? [];
          const label = resolveSlotLabel(slot, localeId, t);

          const taskOptions: OptionMenuOption<string>[] = [
            { value: 'auxiliary', label: t('auxiliary.followDefault') },
            { value: 'primary', label: t('auxiliary.followPrimary') },
            ...routeOptions,
          ];

          return (
            <div key={slot.id} className="dmh-auxiliary-row" data-auxiliary-slot={slot.id}>
              <span className="dmh-auxiliary-label">{label}</span>
              <div className="dmh-auxiliary-controls">
                <div className="dmh-auxiliary-picker">
                  <OptionMenu<string>
                    ariaLabel={label}
                    value={slotModelKey}
                    options={taskOptions}
                    disabled={!writable || busyNs === ns.ns}
                    onChange={(nextKey) => {
                      const nextModel = decodeRouteKey(nextKey);
                      void mutateAuxiliary(ns, [
                        { op: 'set', path: ['model'], value: nextModel },
                        { op: 'unset', path: ['reasoningEffort'] },
                      ]);
                    }}
                  />
                </div>
                {slotEfforts.length > 0 ? (
                  <div className="dmh-auxiliary-effort">
                    <OptionMenu<string>
                      ariaLabel={`${label} · ${t('auxiliary.effort')}`}
                      value={slotEffort}
                      options={[
                        { value: '', label: t('auxiliary.effortDefault') },
                        ...slotEfforts.map((e) => ({ value: e.id, label: e.name || e.id })),
                      ]}
                      disabled={!writable || busyNs === ns.ns}
                      onChange={(nextEffort) => {
                        void mutateAuxiliary(
                          ns,
                          nextEffort
                            ? [{ op: 'set', path: ['reasoningEffort'], value: nextEffort }]
                            : [{ op: 'unset', path: ['reasoningEffort'] }],
                        );
                      }}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
