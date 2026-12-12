<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-office-annotate" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../client.js"><img alt="Pure Client UI" src="https://img.shields.io/badge/surface-client_UI-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-office-annotate"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-office-annotate?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-office-annotate/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-office-annotate?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
</p>
<p>
  <img alt="DeepSeek Harness" src="../assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>
<p>
  <a href="../../README.md">缁犫偓娴ｆ挷鑵戦弬?/a> 璺?  <strong>English</strong> 璺?  <a href="README.ja.md">閺冦儲婀扮懢?/a> 璺?  <a href="README.de.md">Deutsch</a> 璺?  <a href="README.es.md">Espa甯給l</a> 璺?  <a href="README.fr.md">Fran鑾絘is</a> 璺?  <a href="README.pt.md">Portugu閿歴</a> 璺?  <a href="README.ru.md">琚瑜嬭娉绘噲娉?/a>
</p>
<p>
  <a href="#architecture">01 Architecture</a> &nbsp;&nbsp;
  <a href="#installation--usage">02 Installation &amp; Usage</a> &nbsp;&nbsp;
  <a href="#features--ui">03 Features &amp; UI</a> &nbsp;&nbsp;
  <a href="#ecosystem">04 Ecosystem</a> &nbsp;&nbsp;
  <a href="#repository-structure">05 Repository Structure</a>
</p>
</div>

A **Codex-style visual region annotation and change-request plugin** for **DeepSeek Harness (DSH)**. Layered non-invasively over DSH's official right-sidebar document previewer, it lets you open any **PDF, Word (`.doc`/`.docx`), PowerPoint (`.ppt`/`.pptx`), or Excel (`.xlsx`/`.xls`/`.csv`/`.tsv`)** file, click **Ask for changes** (`Ctrl+Shift+X` / `閳?閳?X`), drag one or multiple dashed selection regions across pages, attach specific revision notes, automatically capture high-DPI cropped PNG screenshots and extracted text, and either fill DSH's composer or send directly to the active conversation.

<p align="center">
  <img alt="dsh-office-annotate preview" src="../../docs/preview.svg" width="100%" />
</p>

> **Design Principles**: Zero external dependencies, zero build step, never shadows official renderers, and adds zero system-prompt tokens (zero KV-cache overhead). Automatically attaches crisp region PNGs for vision-capable models and gracefully falls back to structured text + page/region coordinates if a model rejects images. Disabling or uninstalling cleanly disposes every portal, listener, shortcut, and stylesheet. See [LICENSE](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Layer | Core Components | Responsibilities |
| --- | --- | --- |
| **Non-Invasive Preview Mount** | `sidebar.right.tab.document.actions` + `ReactDOM.createPortal` | Adds a subtle header toggle and portals floating controls & overlays into `[data-textpreview-content]`, `[data-pdf-page]`, and `[data-excel-preview]` without shadowing official PDF / LibreOffice / FortuneSheet renderers; automatically dodges native zoom controls |
| **Normalized Multi-Page Layer** | `SurfaceOverlay` + `normalizeSelectionRect` | Stores every selection in `[0, 1]` page-normalized coordinates so dashed blue marquees, teardrop comment pins, comment chips, and input popovers stay pixel-locked across scrolling and zooming |
| **HD Crop & Text Extraction** | `captureSurfaceCrop` + `extractTextInSelection` + `assembleExtractedLines` | Crops native high-DPI pixels directly from the live `<canvas>` (up to 1600px) and reconstructs CJK/Latin reading-order text from `[data-pdf-text]` (or active worksheet/cell context in Excel) |
| **Native DSH Delivery** | `conversation.createDrafts` + `input.addAttachments` + `conversation.sendSession` | Supports **To input** (appends to existing draft and stages PNG thumbnails in DSH's attachment rail) and **Send** (waits for upload readiness and sends with automatic text-only fallback); registers native `Ctrl+Shift+X` / `閳?閳?X` shortcut |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation & Usage

### Requirements

| Dependency | Requirement | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Works on both Web and Desktop official PDF / Office / Excel previews |
| Node.js | `>= 20.0.0` | Pure ESM client UI plugin, zero external dependencies, zero build |
| Built-in `present` & `office-kit` | 閳?| Click any `present`-delivered Office/PDF card in chat to preview and annotate right away |

### Installation

Published on npm as [`@ddnoodles/dsh-office-annotate`](https://www.npmjs.com/package/@ddnoodles/dsh-office-annotate). Install directly from npm:

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-office-annotate

# Desktop profile (after closing Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-office-annotate
```

Download the latest `ddnoodles-dsh-office-annotate-0.1.3.tgz` from [Releases](https://github.com/DDNdles/dsh-office-annotate/releases), or pack from source:

```bash
git clone https://github.com/DDNdles/dsh-office-annotate.git
cd dsh-office-annotate
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1: CLI / Web profile**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-office-annotate-0.1.3.tgz
```

**Option 2: Desktop app**

Go to **Settings 閳?Plugins 閳?Install from file** and select the `.tgz`, or install via the bundled CLI while Desktop is closed and relaunch:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-office-annotate-0.1.3.tgz"
```

### Workflow

1. Open any **PDF, Word (`.doc`/`.docx`), PowerPoint (`.ppt`/`.pptx`), or Excel (`.xlsx`/`.xls`/`.csv`/`.tsv`)** file in DSH's right-sidebar preview.
2. Click the bottom-center **`Ask for changes 璺?Ctrl Shift X`** floating pill (or press `Ctrl+Shift+X` / `閳?閳?X`, or click the preview header button) to switch to the draggable dark selection bar.
3. Drag a dashed blue region anywhere on any page and type your change request or question:
   - **`Enter`** (or click `閴佹彵): save the pin as a compact white comment chip and keep marking additional regions across pages;
   - **`Ctrl+Enter` / `閳?Enter`**: save and send all annotated regions immediately;
   - Click any blue teardrop pin or comment chip to edit or delete it.
4. Click **`To input`** to stage the prompt + cropped PNGs in DSH's composer, or **`Send (N)`** to dispatch right away; toggle the camera icon to include/exclude region screenshots, or click **`Cancel`** / press **`Esc`** to exit.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Features & UI

| Feature | Surface | Details |
| --- | --- | --- |
| **Codex-Style Floating Pill** | Bottom-center of preview | Displays `Ask for changes 璺?Ctrl Shift X` when idle with an optional pin badge; smoothly shifts upward whenever DSH's zoom controls appear |
| **Draggable Dark Selection Bar** | Bottom of preview (draggable) | Six-dot drag handle for repositioning anywhere inside the preview pane, with screenshot toggle, `To input`, `Send (N)`, and `Cancel` |
| **Multi-Region Dashed Boxes & Pins** | PDF / Office pages & Excel sheets | Dashed `#007AFF` marquee + top-right teardrop pin badge + collapsed comment pill, zoom-proof and scroll-locked |
| **Smart Popover Placement** | Anchored above/below region | Auto-flips below near top edges, clamps horizontally, shows cropped thumbnail preview & delete action, and intercepts `Esc` cleanly |
| **HD Crops + Text Layer Extraction** | Automatic background capture | High-DPI PNG canvas crops (max 1600px) + reading-order PDF text extraction + Excel sheet/cell detection for both vision and text-only models |
| **8 Locales & Light/Dark Theme** | Global client UI | Built-in `zh / en / ja / de / es / fr / pt / ru` copy and prompt templates harmonized with DSH light and dark tokens |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Ecosystem

`dsh-office-annotate` composes cleanly with DSH built-in capabilities and community plugins with zero hard dependencies:

- **Closed-loop Office editing with `present` & `dsh-tool-office`**: Agent produces a `.docx`/`.pptx`/`.pdf` and publishes it with `present` 閳?click the deliverable card to preview 閳?circle charts, layout issues, or paragraphs with `dsh-office-annotate` 閳?send straight back for targeted revisions.
- **Pairs with [`dsh-active-top`](https://github.com/DDNdles/dsh-active-top) & [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)**: Review deliverables across parallel projects while active conversations automatically stay at the top of the sidebar.
- **Runtime bridge**: Exposes `globalThis.__DSH_OFFICE_ANNOTATE__` (`getSettings()`, `updateSettings(patch)`, `resetSettings()`, `toggleActive()`, `getState()`) to opt into `includeAllPreviews` (images, HTML, Markdown, code) or inspect runtime state.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository Structure

```text
dsh-office-annotate/
閳规壕鏀㈤埞鈧?index.js                  # Cordis host shim: declares bundle and ships ./client (zero prompt overhead)
閳规壕鏀㈤埞鈧?client.js                 # Core client plugin: Codex floating controls, multi-region pins, HD crops & delivery
閳规壕鏀㈤埞鈧?cordis.patch.yml          # Cordis bundle patch manifest
閳规壕鏀㈤埞鈧?icon.svg                  # 64鑴?4 blue wireframe document-annotation icon
閳规壕鏀㈤埞鈧?locale/                   # 8 DSH UI locale manifests (zh / en / ja / de / es / fr / pt / ru)
閳规壕鏀㈤埞鈧?docs/                     # Plugin detail pages and vector previews (DETAIL*.md / preview*.svg)
閳规壕鏀㈤埞鈧?test.mjs                  # Zero-dependency Node test suite (13 tests covering geometry, extraction, delivery & lifecycle)
閳规柡鏀㈤埞鈧?package.json              # DSH bundle metadata
```

<details>
<summary>Show runtime configuration keys (`__DSH_OFFICE_ANNOTATE__`)</summary>

| Key | Default | Description |
| --- | --- | --- |
| `enabled` | `true` | Master toggle for document region annotations |
| `attachScreenshots` | `true` | Attach high-DPI cropped PNGs of each region when delivering (also toggleable from the dark bar) |
| `includeExtractedText` | `true` | Extract intersecting text from PDF/Office text layers or Excel formula bar into the prompt |
| `includeAllPreviews` | `false` | Focuses on Office & PDF previews by default; enable to annotate image, HTML, Markdown, and code previews too |
| `showFloatingPill` | `true` | Show the bottom-center idle `Ask for changes` pill (header button and shortcut still work when hidden) |

</details>
