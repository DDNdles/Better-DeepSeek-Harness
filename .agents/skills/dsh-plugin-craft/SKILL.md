---
name: dsh-plugin-craft
description: >-
  End-to-end engineering, branding, documentation, and delivery guide for DeepSeek Harness (DSH)
  plugins and all-in-one DSH plugin suites. Use when creating, upgrading, documenting, or releasing
  any dsh-* plugin or Better-DeepSeek-Harness: designing official-style 36x36 SVG icons, generating
  outlined editorial transit-map Hero & route SVGs, creating 640x300 UI preview SVGs and DSH Plugin
  Detail docs (docs/DETAIL*.md), authoring 8-locale READMEs, avoiding Cordis/Typert/dsh-client-modules
  pitfalls, or running local desktop profile install and GitHub Release delivery.
---

# DeepSeek Harness (DSH) Plugin Craft

Standard operating playbook for building, polishing, verifying, and shipping **DeepSeek Harness (DSH)** plugins (`dsh-*` and `Better-DeepSeek-Harness`).

Read the focused references on demand instead of guessing:
- **Visual assets, Icon, Hero, Preview SVGs, `DETAIL` & 8-locale READMEs**: [references/visual-and-docs.md](./references/visual-and-docs.md)
- **DSH runtime internals, Cordis/Client/Build/CI pitfalls & delivery rules**: [references/dsh-plugin-pitfalls.md](./references/dsh-plugin-pitfalls.md)
- **Reusable Hero & Route SVG generator (`fontTools` outlined paths)**: [scripts/generate_hero_routes.py](./scripts/generate_hero_routes.py)

---

## Quick Checklist Before Shipping Any DSH Plugin

### 1. Icon (`icon.svg`) — Match Official DSH Visual System
- Always use a **transparent `36×36` canvas** (`width="36" height="36" viewBox="0 0 36 36" fill="none"`), active art inside `7..29` (~7px padding).
- **Never** draw a heavy full-bleed dark outer box — DSH renders the outer squircle frame itself.
- Use official DeepSeek sky-to-royal blue gradients (`#69B9FF` → `#324DE2`, `#67C7FE` → `#3F77D8`) with optional teal (`#45D9E7` → `#209AA6`) or translucent `#7FB7FC` back layers.
- When designing a new icon, render candidates in **76px zoomed + 44px light squircle + 44px dark squircle** alongside official `@deepseek-ai/*` icons via headless Chrome (`--force-device-scale-factor=2`) and inspect visually before committing.

### 2. Hero SVGs & Section Route Bars (`.github/assets/`)
- Generate 4 Hero SVGs (`hero.svg`, `hero-dark.svg`, `hero-en.svg`, `hero-en-dark.svg`, `1040×340`) + 5 section route bars (`route-01.svg`..`route-05.svg`, `960×60`) in editorial transit-map style using [scripts/generate_hero_routes.py](./scripts/generate_hero_routes.py).
- Convert all text to pure `<path>` outlines via `fontTools` so GitHub renders CJK & Latin identically on every OS.
- Avoid hardcoding patch version numbers inside Hero SVG footers (prevents stale graphics on automated patch releases).

### 3. UI Preview SVGs & DSH Plugin Detail (`docs/`)
- Provide crisp `640×300` vector UI schematics in `docs/preview.zh.svg` and `docs/preview.svg` (`#F5F6FC` canvas, `#FFFFFF` cards with `#E4E8F5`/`#D5DFF8` strokes, left DSH nav rail + right main page).
- Author concise `docs/DETAIL.zh.md` (`![...](preview.zh.svg)` + `## 功能亮点`) and `docs/DETAIL.md` (`![...](preview.svg)` + `## Highlights`).
- Bind `meta.detail` in all 8 `locale/*.json` files (`zh.json` → `"docs/DETAIL.zh.md"`, other 7 → `"docs/DETAIL.md"`).
- Ensure `"docs"` is listed in `package.json` `"files"`, synced into the publishable package directory on build, and asserted in the tarball pack check.

### 4. Multi-Locale READMEs (`README.md` + `.github/i18n/README.*.md`)
- Root `README.md` is Simplified Chinese; `.github/i18n/` hosts `en`, `ja`, `de`, `es`, `fr`, `pt`, `ru`.
- Header order: `<picture>` dark/light Hero → `#3A7BE0`/`#24292F` flat-square badges → DSH logo line → 8-locale switcher → 5-section anchor bar → intro paragraph → centered `preview.zh.svg` (`../../docs/preview.svg` in `.github/i18n/`) → design boundaries blockquote → `route-01..05.svg` sections.
- Every functional release updates README version references and keeps Hero/Preview graphics accurate.

### 5. Core DSH Runtime & Engineering Guardrails
- **UI Primitives**: Always build settings/sidebar UI with `@deepseek-ai/dsh-client-ui-primitives` and `--dsw-alias-*` tokens for seamless light/dark mode.
- **Zero Sourcemaps**: Never ship `.map` files or `sourceMappingURL` comments in `dist/` (fails DSH client loader & pack gate).
- **Zero Runtime Dependencies**: Bundle everything into one offline `.tgz` (`dependencies` empty; DSH host APIs in `peerDependencies`).
- **Single Client Loader**: Only the bare package root (`<pkg-name>`) loads `exports["./client"]`; subpath component entries (`<pkg-name>/<subid>`) carry host logic + `./<subid>/icon` + `./<subid>/locale/*.json`.
- **Bundle Component Visibility**: In `cordis.patch.yml`, omitting `id` on an internal bridge `insert` row hides it from DSH's "包含的组件" UI while `cordis-plugin-include` still mounts it at boot.
- **Fault Isolation & Concurrency**: Isolate submodules in Cordis child fibers, serialize async reconcile/toggle loops with a promise queue, and guard browser globals (`window.addEventListener`) for VM/Node test sandboxes.
- **Monorepo Subtree Hygiene**: Never edit files under `packages/modules/*`; use build-time adapters and keep upstream repos cleanly pullable via `git subtree pull`.

### 6. Standard Verification & Delivery Workflow
1. Bump version (`+1` patch/minor) across `package.json` and READMEs.
2. Run full verification (`pnpm run verify` or `node scripts/verify.mjs`): build → typecheck → conflict gate → unit + integration + legacy tests → `.tgz` pack check.
3. Copy `.tgz` to `~/.dsh/plugin-cache/` and install into local DSH `desktop` profile via `dsh.cmd plugin --profile desktop add <tgz>`. Verify installed `package.json` version, `icon.svg`, `meta.detail`, and `docs/*`.
4. **Never forcibly kill a running DSH Desktop process** — prompt the user to restart Desktop to activate the update.
5. Commit, push `main` (and `vX.Y.Z` tag when releasing), verify GitHub Actions CI/Release status, and run `git pull --ff-only origin main`.
