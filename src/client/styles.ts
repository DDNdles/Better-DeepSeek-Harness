export const css = `
.dsho-menu-copy { display: flex; align-items: center; gap: 6px; white-space: normal; overflow-wrap: anywhere; }
.dsho-menu-copy > :first-child { flex: 1; }
.dsho-menu-copy > .dsho-value-label { flex-shrink: 0; white-space: nowrap; }
.dsho-menu-copy > svg { flex: none; color: var(--dsw-alias-label-caption, currentColor); }
.dsho-menu-status { color: var(--dsw-alias-label-caption, currentColor); }
.dsho-menu-active { color: var(--dsw-alias-label-link, #3a7be0); }
[data-menu-material][role="menu"]:has(.dsho-pane) { width: max-content; max-width: calc(100vw - 24px); }
[data-menu-material][role="menu"]:has(.dsho-pane) > :not([aria-hidden="true"]):not(:has(.dsho-pane)) { display: none; }
[data-menu-material][role="menu"]:has(.dsho-pane) [data-slot]:has(.dsho-pane) > :not(.dsho-seat):not(:has(.dsho-pane)) { display: none; }
.dsho-pane { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; width: max-content; min-width: min(284px, calc(100vw - 36px)); max-width: calc(100vw - 36px); }
.dsho-pane small { display: block; padding: 4px 8px; color: var(--dsw-alias-label-caption, currentColor); overflow-wrap: anywhere; }
.dsho-pane [role="searchbox"] { min-width: 0; width: 100%; }
.dsho-back, .dsho-toggle { border-bottom: 1px solid color-mix(in srgb, currentColor 11%, transparent); }
.dsho-toggle { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 36px; padding-inline: 8px; font-size: 13px; line-height: 20px; }
.dsho-options { min-height: 0; max-height: min(420px, 55vh); overflow: hidden auto; }
.dsho-badged-name { vertical-align: baseline; white-space: nowrap; align-items: center; gap: 4px; max-width: 100%; display: inline-flex; }
.dsho-badged-name-text { text-overflow: ellipsis; min-width: 0; overflow: hidden; }
.dsho-model-badge { flex: none; }
button[aria-haspopup="menu"] > span:has(.dsho-trigger-label) + span:not([data-state]) { display: none; }
`;
