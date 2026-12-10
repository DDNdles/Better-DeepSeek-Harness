/**
 * Minimalist stylesheet strictly aligned with DSH's official General Settings
 * (`settings.general.item`) and native Modal tokens.
 *
 * Every surface, label, radius, and border resolves through `--dsw-alias-*`
 * and `--dsw-radius-*` tokens so light and dark themes match native DSH seamlessly.
 */
export const AGENT_MD_CSS = `
/* Full-width row with the same inline edges as the surrounding General settings. */
.dsh-agent-md-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-height: 60px;
  padding: 16px 0;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
  box-sizing: border-box;
}

.dsh-agent-md-row *,
.dsh-agent-md-row *::before,
.dsh-agent-md-row *::after,
.dam-modal *,
.dam-modal *::before,
.dam-modal *::after {
  box-sizing: border-box;
}

.dam-row-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-inline-end: 16px;
}

.dam-row-title-line {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dam-row-title {
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
}

.dam-row-desc {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
}

.dam-row-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 2px;
}

.dam-row-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* Native Modal editor dimensions */
.dam-modal {
  width: min(920px, calc(100vw - 32px));
  max-width: 920px;
  max-height: calc(100dvh - 64px);
}

.dam-modal-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  overflow: hidden;
}

.dsh-agent-md-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.dam-toolbar-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
  flex: 1;
}

.dam-toolbar-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

/* Official General Settings selector pill */
.dam-selector {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  height: 34px;
  padding: 0 12px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
  max-width: 340px;
  transition: background-color 140ms ease;
}

.dam-selector-icon {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  color: var(--dsw-alias-label-secondary);
}

.dam-selector-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (hover: hover) {
  .dam-selector:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dam-selector:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.dam-target-menu {
  max-width: min(380px, calc(100vw - 24px));
  max-height: 360px;
}

.dam-target-menu [role='menuitem'] {
  align-items: flex-start;
  padding-block: 7px;
}

.dam-menu-option {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  white-space: normal;
}

.dam-menu-option-head {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.dam-menu-option-title {
  font-size: 13px;
  font-weight: 500;
  line-height: 18px;
  color: var(--dsw-alias-label-primary);
}

.dam-menu-option-desc {
  font-size: 11.5px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary);
  font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
}

/* Workspace candidate file pills */
.dam-candidate-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.dam-pill-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.dam-pill-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-right: 6px;
  background: var(--dsw-alias-state-success-primary);
}

.dam-meta-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 6px 10px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
  font-size: 12px;
  line-height: 18px;
}

.dam-path-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.dam-path-label {
  color: var(--dsw-alias-label-secondary);
  font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
  font-size: 12px;
  min-width: 0;
}

.dam-tag-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  flex-shrink: 0;
}

/* Inline banners for errors, dedup notes, or external-change conflicts */
.dam-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 8px 12px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
  border: 0.5px solid var(--dsw-alias-border-l2);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}

.dam-banner.is-error {
  color: var(--dsw-alias-state-error-primary);
}

.dam-banner.is-warning {
  color: var(--dsw-alias-state-warning-primary, var(--dsw-alias-label-primary));
}

.dam-banner-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.dam-banner-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

/* Editor / split / preview surface */
.dam-workspace {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  height: min(440px, calc(100dvh - 340px));
  min-height: 240px;
}

.dam-workspace.is-split {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.dam-editor-pane,
.dam-preview-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-base, transparent);
  overflow: hidden;
}

.dam-textarea {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: 12px 14px;
  margin: 0;
  border: none;
  outline: none;
  resize: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
  font-size: 13px;
  line-height: 1.6;
  tab-size: 2;
  overflow: auto;
}

.dam-textarea::placeholder {
  color: var(--dsw-alias-label-tertiary);
}

.dam-textarea:focus-visible {
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l1, var(--dsw-alias-border-l2));
}

.dam-preview-scroll {
  flex: 1;
  min-height: 0;
  padding: 12px 16px;
  overflow: auto;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--dsw-alias-label-primary);
}

.dam-preview-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--dsw-alias-label-tertiary);
  font-size: 13px;
}

/* Modal footer layout */
.dam-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  flex-wrap: wrap;
}

.dam-footer-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}

.dam-footer-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.dam-view-control [role='tab'] {
  height: 26px;
  padding: 0 10px;
  font-size: 12px;
  line-height: 18px;
}

@media (max-width: 720px) {
  .dam-workspace.is-split {
    grid-template-columns: 1fr;
  }
}
`;
