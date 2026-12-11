export const OUTPUT_STYLE_CSS = `
.dos-hidden-source { display: none !important; }

.dos-card {
  --dos-accent: var(--dsw-alias-accent-primary, #3a7be0);
  margin: 10px 0;
  border: 1px solid color-mix(in srgb, var(--dos-accent) 28%, var(--dsw-alias-border-default, #e3e1da));
  border-left: 3px solid var(--dos-accent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dos-accent) 6%, var(--dsw-alias-bg-surface, transparent));
  color: var(--dsw-alias-text-primary, inherit);
  font-size: 13px;
  line-height: 1.6;
  overflow: hidden;
}
.dos-card--learn { --dos-accent: #d9822b; }
.dos-card--suggest { --dos-accent: #2f9e6e; }
.dos-card-head {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid color-mix(in srgb, var(--dos-accent) 18%, transparent);
}
.dos-card-icon { display: inline-flex; color: var(--dos-accent); }
.dos-card-kind {
  font-size: 11px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase;
  color: var(--dos-accent);
}
.dos-card-title { font-weight: 600; }
.dos-card-body { padding: 10px 12px; display: grid; gap: 8px; }
.dos-card-field { display: grid; grid-template-columns: 96px 1fr; gap: 10px; }
.dos-card-field-label {
  font-size: 12px; font-weight: 600; text-transform: capitalize;
  color: var(--dsw-alias-text-secondary, #6b6f76);
}
.dos-card-list { margin: 0; padding-left: 18px; display: grid; gap: 4px; }
.dos-card code {
  font-family: var(--dsw-alias-font-mono, ui-monospace, monospace); font-size: 12px;
  padding: 1px 5px; border-radius: 4px;
  background: color-mix(in srgb, var(--dos-accent) 12%, transparent);
}

.dos-settings { display: grid; gap: 20px; max-width: 760px; }
.dos-settings-title { font-size: 16px; font-weight: 600; margin: 0; }
.dos-settings-sub { margin: 4px 0 0; color: var(--dsw-alias-text-secondary, #6b6f76); font-size: 13px; }
.dos-style-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
.dos-style-option {
  text-align: left; cursor: pointer; padding: 12px; border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-default, #e3e1da);
  background: var(--dsw-alias-bg-surface, transparent); color: inherit; font: inherit;
  display: grid; gap: 4px;
}
.dos-style-option:hover { border-color: var(--dsw-alias-accent-primary, #3a7be0); }
.dos-style-option.is-active {
  border-color: var(--dsw-alias-accent-primary, #3a7be0);
  box-shadow: 0 0 0 1px var(--dsw-alias-accent-primary, #3a7be0) inset;
}
.dos-style-name { font-weight: 600; display: flex; gap: 6px; align-items: center; }
.dos-style-desc { font-size: 12px; color: var(--dsw-alias-text-secondary, #6b6f76); }
.dos-badge { font-size: 10px; padding: 0 6px; border-radius: 99px; background: color-mix(in srgb, #2f9e6e 18%, transparent); color: #2f9e6e; }
.dos-row { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 10px 0; border-top: 1px solid var(--dsw-alias-border-default, #e3e1da); }
.dos-row-text { display: grid; gap: 2px; }
.dos-row-title { font-weight: 500; }
.dos-row-desc { font-size: 12px; color: var(--dsw-alias-text-secondary, #6b6f76); }
.dos-textarea {
  width: 100%; min-height: 96px; box-sizing: border-box; resize: vertical; padding: 8px 10px;
  border-radius: 8px; border: 1px solid var(--dsw-alias-border-default, #e3e1da);
  background: var(--dsw-alias-bg-surface, transparent); color: inherit; font: 12px/1.5 var(--dsw-alias-font-mono, ui-monospace, monospace);
}
.dos-preview {
  white-space: pre-wrap; max-height: 260px; overflow: auto; margin: 0; padding: 10px;
  border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-text-primary, #000) 4%, transparent);
  font: 11.5px/1.5 var(--dsw-alias-font-mono, ui-monospace, monospace);
}
.dos-status { font-size: 12px; color: var(--dsw-alias-text-secondary, #6b6f76); }
.dos-error { color: #d14343; }
`;
