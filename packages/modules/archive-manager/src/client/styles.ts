export const settingsCss = `
.dam {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 24px;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 1.5;
}
.dam-feedback, .dam-error { margin: 0; }
.dam-muted, .dam-empty, .dam-feedback { color: var(--dsw-alias-label-secondary); }
.dam-error { color: var(--dsw-alias-state-error-primary); }
.dam-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.dam-search { flex: 1 1 220px; min-width: 0; }
.dam-selection-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 12px;
  padding: 8px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md, 8px);
  background: var(--dsw-alias-bg-module-platform);
}
.dam-selection-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.dam-project {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md, 8px);
}
.dam-project-header, .dam-row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; }
.dam-project-header { flex-wrap: wrap; background: var(--dsw-alias-bg-module-platform); }
.dam-project-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 200px;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dam-project-toggle:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #1f5fc9);
  outline-offset: 2px;
  border-radius: 4px;
}
.dam-project-toggle > svg { flex: none; }
.dam-chevron {
  transition: transform 0.16s ease;
  color: var(--dsw-alias-label-secondary);
}
.dam-chevron-collapsed { transform: rotate(-90deg); }
.dam-project-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.dam-heading { flex: 1; min-width: 0; }
.dam-project-header h3 { font-size: 14px; font-weight: 600; margin: 0; overflow-wrap: anywhere; }
.dam-muted { font-size: 12px; }
.dam-ellipsize { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dam-list { list-style: none; margin: 0; padding: 0; }
.dam-row { border-top: 1px solid var(--dsw-alias-border-l2); transition: background-color 0.12s ease; }
.dam-row-selected { background: var(--dsw-alias-bg-hover, rgba(31, 95, 201, 0.05)); }
.dam-row-actions { display: flex; align-items: center; gap: 6px; flex: none; }
.dam-delete-btn { color: var(--dsw-alias-label-secondary); }
.dam-delete-btn:hover:not(:disabled) { color: var(--dsw-alias-state-error-primary); }
.dam-empty { padding: 20px 10px; text-align: center; margin: 0; }
.dam-delete-preview {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.dam-delete-preview li {
  padding: 6px 10px;
  border-radius: var(--dsw-radius-sm, 6px);
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-module-platform);
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dam-delete-more {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}
.dam-modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}
`;
