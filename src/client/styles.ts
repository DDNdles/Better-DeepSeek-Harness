export const OUTPUT_STYLE_CSS = `
.dos-card {
  --dos-note-ink: var(--dsw-alias-label-primary, CanvasText);
  --dos-note-muted: var(--dsw-alias-label-secondary, GrayText);
  --dos-note-edge: color-mix(in srgb, var(--dos-note-ink) 13%, transparent);
  --dos-note-fill: color-mix(in srgb, var(--dos-note-ink) 3%, transparent);
  box-sizing: border-box;
  display: grid;
  gap: 12px;
  min-inline-size: 0;
  margin-block: .75em;
  padding: clamp(15px, 3vw, 24px);
  border: 1px solid var(--dos-note-edge);
  border-radius: 16px;
  background: var(--dos-note-fill);
  color: var(--dos-note-ink);
  line-height: 1.65;
  overflow-wrap: anywhere;
}
.dos-card-kicker {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--dos-note-muted);
  font-size: .77em;
  font-weight: 650;
  letter-spacing: .09em;
  line-height: 1.35;
  text-transform: uppercase;
}
.dos-card-kicker::after {
  content: "";
  flex: 1;
  border-block-start: 1px solid var(--dos-note-edge);
}
.dos-card-title {
  font-size: 1.24em;
  line-height: 1.36;
  font-weight: 650;
  text-wrap: pretty;
}
.dos-card > .dos-card-fields, .dos-card > .dos-card-list { margin: 0; }
.dos-card-fields dt { font-weight: 650; text-transform: capitalize; }
.dos-card-fields dt:not(:first-child) { margin-block-start: .7em; }
.dos-card-fields dd { margin: .15em 0 0; white-space: pre-line; }
.dos-card > .dos-card-list {
  display: grid;
  gap: .5em;
  padding-inline-start: 1.25em;
  list-style-position: outside;
}
.dos-card > ul.dos-card-list { list-style-type: disc; }
.dos-card > ol.dos-card-list { list-style-type: decimal; }
.dos-card .dos-card-list > li { margin: 0; padding-inline-start: .23em; }
.dos-card .dos-card-list > li::marker { color: var(--dos-note-muted); font-size: .87em; }
.dos-card :not(pre) > code {
  color: inherit;
  background: color-mix(in srgb, var(--dos-note-ink) 7%, transparent);
  font-family: var(--dsw-alias-font-mono, ui-monospace, monospace);
  font-size: .88em;
  padding: .08em .33em;
  border-radius: 5px;
  white-space: normal;
}

.dos-settings {
  --dos-ink: var(--dsw-alias-label-primary, CanvasText);
  --dos-muted: var(--dsw-alias-label-secondary, CanvasText);
  --dos-surface: var(--dsw-alias-bg-layer-3, Canvas);
  --dos-border: var(--dsw-alias-border-l2, color-mix(in srgb, CanvasText 15%, Canvas));
  --dos-brand: var(--dsw-alias-brand-primary, #3a7be0);
  --dos-focus: var(--dsw-focus-ring-color, var(--dos-brand));
  display: grid; gap: 20px; min-width: 0; width: 100%; color: var(--dos-ink);
}
.dos-logo { display: block; flex: none; color: var(--dsw-alias-label-primary, #111); }
.dos-style-card {
  --dos-glass-surface: #fff;
  --dos-glass-ink: #171717;
  --dos-glass-muted: #5f5f5f;
  --dos-glass-edge: color-mix(in srgb, var(--dos-glass-ink) 11%, var(--dos-glass-surface));
  --dos-gloss: color-mix(in srgb, var(--dos-glass-surface) 75%, white);
  color: var(--dos-glass-ink);
  position: relative;
  container-type: inline-size;
  overflow: clip;
  padding: 11px;
  border: 1px solid var(--dos-glass-edge);
  border-radius: 28px; corner-shape: round;
  background: var(--dos-glass-surface);
}
.dos-optics { position: absolute; pointer-events: none; }
.dos-style-grid {
  position: relative; display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;
}
.dos-style-lens {
  position: absolute; z-index: 1; pointer-events: none; visibility: hidden;
  border-radius: var(--dos-lens-radius); corner-shape: round;
  backdrop-filter: blur(1.5px) grayscale(1) var(--dos-refraction, );
  background:
    radial-gradient(ellipse at 22% 1%, color-mix(in srgb, var(--dos-gloss) 58%, transparent), transparent 54%),
    linear-gradient(158deg, color-mix(in srgb, var(--dos-gloss) 20%, transparent) 4%, transparent 30% 53%, color-mix(in srgb, var(--dos-glass-edge) 58%, transparent));
  box-shadow: inset 0 2px 3px rgb(255 255 255 / .44),
    inset 0 -5px 9px color-mix(in srgb, var(--dos-glass-ink) 13%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--dos-glass-ink) 20%, transparent),
    0 2px 3px color-mix(in srgb, var(--dos-glass-ink) 17%, transparent),
    0 7px 15px color-mix(in srgb, var(--dos-glass-ink) 22%, transparent);
}
.dos-style-lens::before {
  content: ''; position: absolute; inset: 0; padding: 1.5px;
  border-radius: inherit; corner-shape: round;
  background: conic-gradient(from 210deg, rgb(255 255 255 / .92), rgb(255 255 255 / .32) 18%,
    white 32%, rgb(255 255 255 / .40) 47%, transparent 60%, rgb(255 255 255 / .76) 77%,
    rgb(255 255 255 / .62) 88%, rgb(255 255 255 / .92));
  mask: linear-gradient(black 0 0) content-box, linear-gradient(black 0 0);
  mask-composite: exclude;
}
.dos-style-option {
  position: relative; min-width: 0; min-height: 76px;
  cursor: pointer; padding: 10px 11px;
  border-radius: var(--dos-lens-radius); corner-shape: round;
  display: flex; flex-direction: column; gap: 6px;
}
.dos-style-option::before {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  border-radius: inherit; corner-shape: round;
  border: 1px solid color-mix(in srgb, var(--dos-glass-ink) 8%, transparent);
  background: color-mix(in srgb, var(--dos-glass-surface) 27%, transparent);
  transition: background-color 150ms ease, border-color 150ms ease;
}
.dos-style-option:not(.is-active):not(:has(:disabled)):hover::before {
  background: color-mix(in srgb, var(--dos-glass-surface) 52%, transparent);
  border-color: color-mix(in srgb, var(--dos-glass-ink) 15%, transparent);
}
.dos-style-option.is-active::before { background: transparent; border-color: transparent; }
.dos-style-option:has(:disabled) { cursor: default; }
.dos-style-option > span { position: relative; z-index: 2; pointer-events: none; }
.dos-style-option input { position: absolute; z-index: 2; width: 1px; height: 1px; margin: 0; opacity: 0; }
.dos-style-option:has(:focus-visible) {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dos-glass-ink);
  outline-offset: 2px;
}
.dos-textarea:focus-visible,
.dos-preview pre:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dos-focus);
  outline-offset: 2px;
}
.dos-style-name {
  font-size: 14px; font-weight: 600; line-height: 20px; overflow-wrap: anywhere;
}
.dos-style-desc { font-size: 12px; line-height: 18px; color: var(--dos-glass-muted); overflow-wrap: anywhere; }
@container (max-width: 510px) {
  .dos-style-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (max-width: 285px) {
  .dos-style-grid { grid-template-columns: minmax(0, 1fr); }
}
.dos-row {
  display: flex; justify-content: space-between; align-items: center; gap: 24px;
  padding: 16px 0; border-bottom: .5px solid var(--dos-border);
  font-size: 14px; line-height: 20px;
}
.dos-row:first-child { padding-top: 0; }
.dos-field { display: grid; gap: 8px; min-width: 0; }
.dos-field-title { margin: 0; font-size: 14px; line-height: 20px; font-weight: 500; }
.dos-textarea {
  width: 100%; min-height: 88px; box-sizing: border-box; resize: vertical; padding: 10px 12px;
  border-radius: var(--dsw-radius-md, 8px); border: 1px solid var(--dos-border);
  background: var(--dos-surface); color: inherit; font: inherit; font-size: 13px; line-height: 1.55;
}
.dos-textarea::placeholder { color: var(--dsw-alias-label-tertiary, var(--dos-muted)); }
.dos-preview-title { display: flex; align-items: center; gap: 7px; }
.dos-preview-title svg { color: var(--dos-muted); }
.dos-field .dos-preview {
  margin: 0; min-width: 0; isolation: isolate;
  border: 1px solid var(--dos-border); border-radius: var(--dsw-radius-lg, 12px);
}
.dos-preview [data-code-block-banner] { border-bottom: 1px solid var(--dos-border); }
.dos-preview pre {
  max-height: 280px; overflow: auto; overscroll-behavior: contain;
  word-break: normal; overflow-wrap: anywhere;
}
.dos-preview pre:focus-visible { outline-offset: -2px; }
.dos-preview-empty {
  margin: 0; padding: 16px;
  border: 1px dashed var(--dos-border); border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dos-surface); color: var(--dos-muted); font-size: 13px;
}
.dos-status { font-size: 12px; color: var(--dos-muted); }
.dos-status:empty { display: none; }
.dos-error { color: var(--dsw-alias-label-error, #d14343); }
@media (prefers-reduced-motion: reduce) {
  .dos-style-option::before { transition: none; }
}
@media (prefers-reduced-transparency: reduce) {
  .dos-style-card { background: var(--dos-glass-surface); }
  .dos-style-lens { background: var(--dos-glass-edge); backdrop-filter: none; }
}
@media (forced-colors: active) {
  .dos-style-lens { display: none; }
  .dos-style-option.is-active::before { border-color: Highlight; }
}
`;
