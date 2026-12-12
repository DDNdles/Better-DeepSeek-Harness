export const css = `
.dsho-menu-copy { display: flex; align-items: center; gap: 6px; }
.dsho-menu-copy > :first-child { flex: 1; }
.dsho-menu-copy > svg { flex: none; color: var(--dsw-alias-label-caption, currentColor); }
.dsho-model-name { overflow: hidden; text-overflow: ellipsis; }
.dsho-menu-status { color: var(--dsw-alias-label-caption, currentColor); overflow: hidden; text-overflow: ellipsis; }
.dsho-menu-active { color: var(--dsw-alias-label-link, #3a7be0); }
[data-menu-material][role="menu"]:has(.dsho-pane) > :not([aria-hidden="true"]):not(:has(.dsho-pane)) { display: none; }
[data-menu-material][role="menu"]:has(.dsho-pane) [data-slot]:has(.dsho-pane) > :not(.dsho-seat):not(:has(.dsho-pane)) { display: none; }
.dsho-pane { display: grid; gap: 2px; width: min(284px, calc(100vw - 36px)); max-height: min(360px, 60vh); overflow: auto; }
.dsho-pane small { display: block; padding: 4px 8px; color: var(--dsw-alias-label-caption, currentColor); }
.dsho-pane [role="searchbox"] { min-width: 0; width: 100%; }
.dsho-back, .dsho-toggle { border-bottom: 1px solid color-mix(in srgb, currentColor 11%, transparent); }
.dsho-toggle { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 36px; padding-inline: 8px; font-size: 13px; line-height: 20px; }
.dsho-options { min-height: 0; max-height: min(240px, 40vh); overflow: auto; }
`;
