# Visual Assets, Branding & Documentation Reference

## 1. Official DSH Plugin Icon (`icon.svg`) Specification

Derived directly from `@deepseek-ai/dsh-*` official plugins:

- **Canvas**: `width="36" height="36" viewBox="0 0 36 36" fill="none"` (transparent background).
- **Safe Area**: `x: 7..29, y: 7..29` (~22×22 glyph inside 36×36). DSH renders the outer rounded squircle container and border (`#FFFFFF` / `#E5E7EB` in light mode, `#1C2029` / `#2E3442` in dark mode).
- **Official Gradient Palette**:
  - Primary Sky → Royal Blue: `#69B9FF` → `#324DE2`, `#67C7FE` → `#3F77D8`, `#6DB9FB` → `#3650DE`
  - Soft Blue → Periwinkle: `#7EB8EA` → `#6174CE`, `#7AC2FF` → `#4A65E8`
  - Accent Aqua / Teal: `#45D9E7` → `#209AA6`, `#6AECB6` → `#37A6B1`
  - Translucent Back Layer (depth cards): `#7FB7FC` with `fill-opacity="0.5"`–`0.55`
  - Crisp Internal Strokes / Symbols: `#FFFFFF` (`stroke-width="1.35"`–`2.2"`)
- **Design Rules**:
  - Keep silhouette bold and readable at `32px` inside a `44px` squircle.
  - Avoid text thinner than `1.25` stroke; use clean geometric paths (`DSH` pill uses `stroke-width="1.25"`–`1.35"`).
  - Verify light mode AND dark mode contrast using headless Chrome (`--force-device-scale-factor=2`) before finalizing.

---

## 2. Hero SVGs & Route Section Dividers (`.github/assets/`)

Follow the editorial transit-map visual system pioneered by `dsh-usage`:

### Files Required
- `.github/assets/hero.svg` (ZH light, `1040×340`)
- `.github/assets/hero-dark.svg` (ZH dark, `1040×340`)
- `.github/assets/hero-en.svg` (EN light, `1040×340`)
- `.github/assets/hero-en-dark.svg` (EN dark, `1040×340`)
- `.github/assets/route-01.svg` .. `route-05.svg` (5-station section dividers, `960×60`)
- `.github/assets/logo-dsh.png` (22×22 / 16×16 inline DSH mark)

### Exact Color Palette
| Token | Light Mode | Dark Mode |
| --- | --- | --- |
| Card Background | `#F7F6F2` | `#11161D` |
| Card Border | `#E3E1DA` | `#232A33` |
| Corner Concentric Rings | `#E8E6DE` | `#1B222B` |
| Brand Accent | `#1F5FC9` | `#5B95F0` |
| Accent Soft | `#7AA9F4` | `#93C5FD` |
| Primary Title | `#15181E` | `#F3F5F8` |
| Subtitle Primary | `#2B2F36` | `#D0D7E0` |
| Subtitle Muted / Labels | `#7A7E85` | `#8B929B` |
| KPI Divider | `#DAD7CE` | `#232A33` |
| Route Divider Accent / Muted | `#3A7BE0` / `#8B949E` | `#3A7BE0` / `#8B949E` |

### Critical Technical Rules for Hero & Route SVGs
1. **Outline All Text to `<path>`**: Use `fontTools` (`TTFont` + `SVGPathPen` + `TransformPen`) with `segoeui.ttf`/`segoeuib.ttf` for Latin and `msyh.ttc`/`msyhbd.ttc` for CJK. Never leave raw `<text>` in GitHub Hero SVGs — GitHub's image proxy strips custom fonts and breaks alignment across platforms.
2. **Layout Skeleton (`1040×340`)**:
   - Left (`x=56..590`): Kicker square + uppercase kicker (`y=59`), `54×54` icon tile (`x=56, y=82`) + bold title (`x=126, y=122`), two-line subtitle (`y=174`, `y=200`), 4 KPI columns separated by vertical lines at `x=184, 350, 470`.
   - Right (`x=640..988`): Vertical transit rail with header dot + 3 architectural stops (`y=106, 156, 206`) with dotted leaders + bottom dashed terminal (`y=258`).
3. **Version-Safe Footer**: Put evergreen status in the terminal footer (e.g. `Auto Upstream Sync · Apache-2.0`), not a hardcoded patch version like `v0.4.1`, so automated patch releases don't stale the SVGs.
4. **Generator Script**: Reuse [../scripts/generate_hero_routes.py](../scripts/generate_hero_routes.py) with a JSON config file.

---

## 3. UI Preview SVGs (`docs/preview.zh.svg` & `docs/preview.svg`)

Follow `dsh-usage`'s clean vector UI schematic standard:

- **Dimensions**: `width="640" height="300" viewBox="0 0 640 300" fill="none"`
- **Outer Frame**: `<rect width="640" height="300" rx="14" fill="#F5F6FC" />`
- **Two-Pane DSH Chrome**:
  - Left DSH Sidebar (`x="18" y="18" width="126" height="264" rx="12" fill="#FFFFFF" stroke="#E4E8F5"`): DSH brand dot + muted nav rows + highlighted active row (`fill="#EFF6FF" stroke="#3A7BE0" stroke-width="1.2"`, label `#1D4ED8`).
  - Right Main View (`x="156" y="18" width="466" height="264" rx="12" fill="#FFFFFF" stroke="#D5DFF8" stroke-width="1.4"`): header bar + primary interactive content (controls, charts, cards, DSH dark toggle pills `#0F172A` with white knob) + 2-column bottom summary strip (`fill="#F8FAFC" stroke="#E5E9F5"`).
- **Fonts**: Use clean system stacks (`system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif` for ZH; `system-ui,-apple-system,'Segoe UI',sans-serif` for EN; `ui-monospace,Consolas,monospace` for metrics).
- **Visual Verification**: Always render `preview.zh.svg` and `preview.svg` to PNG via Chrome headless (`--headless=new --force-device-scale-factor=2 --screenshot=...`) and visually inspect for text clipping, badge overlap, or cramped margins.

---

## 4. DSH Plugin Detail (`docs/DETAIL.zh.md` & `docs/DETAIL.md`)

How DSH's `@deepseek-ai/dsh-plugin-detail` discovers detail documentation:

1. Walks the BCP 47 language chain (e.g., `zh-CN` → `zh` → `en`).
2. Reads `locale/<lang>.json` and checks `meta.detail` (must be a package-relative Markdown path without `..` or protocols).
3. Falls back to package root `README.md` only if no locale declares `meta.detail`.
4. Resolves relative image links (such as `preview.zh.svg`) relative to the Markdown file's directory (`docs/`).

### Required Wiring Checklist
- `docs/DETAIL.zh.md`: starts with `![...](preview.zh.svg)` followed by `## 功能亮点` (3–5 crisp bullet points).
- `docs/DETAIL.md`: starts with `![...](preview.svg)` followed by `## Highlights`.
- `locale/zh.json`: `"meta": { "title": "...", "description": "...", "detail": "docs/DETAIL.zh.md" }`.
- `locale/{en,ja,de,es,fr,pt,ru}.json`: `"meta": { ..., "detail": "docs/DETAIL.md" }`.
- `package.json`: `"files"` MUST include `"docs"`.
- In monorepos where the publishable package is in `packages/bundle/`: keep canonical `docs/` at repo root, copy `ROOT/docs` → `packages/bundle/docs` inside `scripts/build.mjs`, add `packages/bundle/docs/` to `.gitignore`, and verify all 4 `package/docs/*` entries inside `scripts/pack.mjs`.

---

## 5. 8-Locale README Architecture

### File Layout
- Root `README.md`: Simplified Chinese (default landing page).
- `packages/bundle/README.md` (monorepo): kept in sync with root `README.md`.
- `.github/i18n/README.{en,ja,de,es,fr,pt,ru}.md`: English full mirror + concise localized guides linking back to `README.en.md` and `../../README.md`.

### Standard Header Template (Root `README.md`)
```html
<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="<Plugin Name>" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <!-- flat-square badges with labelColor=24292F and color=3A7BE0 -->
</p>
<p>
  <img alt="DeepSeek Harness" src=".github/assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>
<p>
  <strong>简体中文</strong> ·
  <a href=".github/i18n/README.en.md">English</a> ·
  <a href=".github/i18n/README.ja.md">日本語</a> ·
  <a href=".github/i18n/README.de.md">Deutsch</a> ·
  <a href=".github/i18n/README.es.md">Español</a> ·
  <a href=".github/i18n/README.fr.md">Français</a> ·
  <a href=".github/i18n/README.pt.md">Português</a> ·
  <a href=".github/i18n/README.ru.md">Русский</a>
</p>
<p>
  <a href="#核心架构">01 核心架构</a> &nbsp;&nbsp;
  <a href="#安装与使用">02 安装与使用</a> &nbsp;&nbsp;
  ...
</p>
</div>

<One-paragraph value proposition>

<p align="center">
  <img alt="<Preview Alt>" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界与兼容性**：...

<img alt="01" src=".github/assets/route-01.svg" width="100%" />
```

In `.github/i18n/README.*.md`, adjust relative paths:
- Hero: `../assets/hero-en-dark.svg` and `../assets/hero-en.svg`
- Preview: `../../docs/preview.svg`
- Route dividers: `../assets/route-01.svg`..`route-05.svg`
- Repo links: `../../LICENSE`, `../../package.json`, `../../README.md`
