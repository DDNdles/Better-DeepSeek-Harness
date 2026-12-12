export const css = `
.dsho-menu-copy { display: flex; align-items: center; gap: 6px; }
.dsho-menu-copy > :first-child { flex: 1; }
.dsho-menu-copy > svg { flex: none; color: var(--dsw-alias-label-caption, currentColor); }
.dsho-menu-status { color: var(--dsw-alias-label-caption, currentColor); }
.dsho-menu-active { color: var(--dsw-alias-label-link, #3a7be0); }
.dsho-dialog.dsho-dialog { width: min(520px, calc(100vw - 32px)); max-width: none; }
.dsho-panel { display: grid; gap: 14px; min-width: 0; }
.dsho-panel small { opacity: .78; }
.dsho-roles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 144px), 1fr)); gap: 12px; }
.dsho-role { display: grid; align-content: start; min-width: 0; gap: 8px; padding: 12px; border: 1px solid color-mix(in srgb, currentColor 15%, transparent); border-radius: 12px; }
.dsho-role > label:first-child { font-weight: 600; }
.dsho-role select { font: inherit; color: inherit; color-scheme: light dark; width: 100%; min-width: 0; border: 1px solid color-mix(in srgb, currentColor 18%, transparent); border-radius: 8px; padding: 6px 8px; background: var(--dsw-alias-bg-page, Canvas); }
.dsho-role select:focus-visible { outline: 2px solid #3a7be0; outline-offset: 2px; }
.dsho-effort { display: grid; gap: 6px; font-size: .86em; }
.dsho-toggle { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding-block: 2px 10px; }
.dsho-toggle small { display: block; margin-top: 3px; }
.dsho-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
`;
