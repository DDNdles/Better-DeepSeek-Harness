export const NOTIFY_CSS = `
.dn-settings {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 680px;
}

.dn-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.2));
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-2, transparent);
  overflow: hidden;
}

.dn-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
}

.dn-row + .dn-row {
  border-top: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.16));
}

.dn-row-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.dn-row-title {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary, inherit);
  line-height: 1.4;
}

.dn-row-desc {
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, rgba(128, 128, 128, 0.9));
  line-height: 1.45;
}

.dn-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.dn-status {
  min-height: 18px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, rgba(128, 128, 128, 0.9));
}

.dn-status.dn-error {
  color: var(--dsw-alias-status-danger, #d93025);
}
`;
