<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-archive-manager" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/client/settings.tsx"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="../../src/client/archives.ts"><img alt="Native Archives" src="https://img.shields.io/badge/archives-project_grouped-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-archive-manager?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-archive-manager/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-archive-manager?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
</p>
<p>
  <img alt="DeepSeek Harness" src="../assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>
<p>
  <a href="../../README.md">简体中文</a> ·
  <strong>English</strong> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
<p>
  <a href="#architecture">01 Architecture</a> &nbsp;&nbsp;
  <a href="#install--usage">02 Install &amp; Usage</a> &nbsp;&nbsp;
  <a href="#capabilities--ui">03 Capabilities &amp; UI</a> &nbsp;&nbsp;
  <a href="#ecosystem-integration">04 Integration</a> &nbsp;&nbsp;
  <a href="#repository-layout">05 Repository</a>
</p>
</div>

**Project-grouped archive browsing, search, and in-place restoration for DeepSeek Harness (DSH).** Open native **Settings → Archive management** to view archived conversations grouped in workspace order, filter instantly by title, session ID, project name, or path, switch between newest and oldest archive order, and restore a single conversation, filtered matches, or an entire project group back to its original sidebar; unattached conversations collect under **Ungrouped**.

<p align="center">
  <img alt="Archive management UI preview" src="../../docs/preview.svg" width="100%" />
</p>

> **Design scope & attribution**: Zero custom session events, zero extra storage, and zero extra sidebar pages—all controls live inside DSH's native **Settings → Archive management**, reading native workspace and session stores directly while enforcing `remoteAccess` permission checks and cleaning up every registered slot on unload. Archive workflow references are credited in [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) and [LICENSE](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Layer | Core Components | Responsibility |
| --- | --- | --- |
| **Grouping & Search Core** | `src/client/archives.ts` | Pure domain functions grouping `archivedSessionIds` by native workspace ownership (keeping same-name projects separate and collecting unattached chats under Ungrouped), `NFKC`-normalized multi-term search, and deduplicated fault-tolerant batch restoration |
| **Native Settings UI** | `src/client/settings.tsx` + `styles.ts` | Built with `@deepseek-ai/dsh-client-ui-primitives` (`Input`, `SegmentedControl`, `Button`, `Tag`, native icons) and `useSyncExternalStore` subscriptions to workspaces, sessions, and per-row `remoteAccess` permissions |
| **Client Slots & i18n** | `src/client/index.tsx` + `locale/*.json` | Registers `settings.section` and `settings.section.icon` in native Settings, bundles 8 DSH locales, and disposes styles and slots cleanly via `ctx.effect` |
| **Host Discovery Entry** | `src/host/index.ts` + `cordis.patch.yml` | Minimal host entry with zero runtime overhead so the DSH bundle loader discovers and mounts the client extension |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Install & Usage

### Requirements

| Dependency | Requirement | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.5 < 0.3.0` | Compatible with Desktop and Web clients |
| Node.js | `>= 24.0.0` | Native ESM runtime, tests, and esbuild bundling |
| `@deepseek-ai/dsh-client-ui-primitives` (host built-in) | — | Automatically inherits host light/dark theme and native controls |

### Installation

Published on npm as [`@ddnoodles/dsh-archive-manager`](https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager). Install directly from npm:

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-archive-manager

# Desktop profile (after closing Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-archive-manager
```

Published versions are available on [Releases](https://github.com/DDNdles/dsh-archive-manager/releases). The commands below build and install `0.1.6` from source:

```bash
git clone https://github.com/DDNdles/dsh-archive-manager.git
cd dsh-archive-manager
npm install
npm run verify
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1: CLI / Web profile**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-archive-manager-0.1.7.tgz
```

**Option 2: Desktop client**

Choose the `.tgz` in **Settings → Plugins → Install from file**, or install via the bundled CLI after closing Desktop:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-archive-manager-0.1.7.tgz"
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Capabilities & UI

| Capability / Surface | Location | Details |
| --- | --- | --- |
| **Project-Grouped Browsing** | Settings → Archive management | Displays project name, workspace path, and archive count per group; same-name projects at different paths stay separate, while unattached sessions appear under Ungrouped |
| **Multi-Field Live Search** | Top search input | Multi-term filtering across conversation title, session ID, project name, workspace path, and `cwd` with `NFKC` width and case normalization |
| **Per-Group Archive Order** | Sort segmented control | Switch instantly between **Newest archived** and **Oldest archived** using DSH's native archive ordering |
| **3 Restore Scopes** | Row & group header actions | Restore one conversation, an entire project group, or only the filtered matches in a group—returning each chat to its original project and sidebar position |
| **Permission-Aware Recovery** | `remoteAccess` + batch runner | Tracks per-session `workspace/unarchiveSession` access live; batch restore deduplicates, skips already-restored items, and leaves failed rows retryable |
| **Native Primitives & 8 Locales** | Full Settings view | Matches host light/dark themes automatically and supports `zh`, `en`, `ja`, `de`, `es`, `fr`, `pt`, and `ru` |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Ecosystem Integration

`dsh-archive-manager` works seamlessly alongside native DSH sidebar archiving and companion plugins (such as [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch) and [`dsh-active-top`](https://github.com/DDNdles/dsh-active-top)):

- **Instant visibility for pre-existing archives**: Conversations archived before installing the plugin appear immediately—no migration or secondary database required.
- **Consistent workspace & remote permissions**: Restorations execute through native `workspaces.unarchiveSession` and `remoteAccess` checks, preserving multi-workspace and remote host boundaries.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository Layout

```text
dsh-archive-manager/
├── src/
│   ├── client/                   # Native Settings UI, project grouping/search/restore core, styles, and DSH client types
│   └── host/                     # Minimal Cordis host discovery entry
├── locale/                       # 8 DSH interface locales (zh / en / ja / de / es / fr / pt / ru)
├── docs/                         # DSH plugin detail docs & vector previews (DETAIL.zh.md / DETAIL.md / preview*.svg)
├── scripts/                      # esbuild bundler (host ESM + client bundle)
└── tests/                        # Unit test suite (grouping, multi-field search, deduplicated fault-tolerant restore)
```

<details>
<summary>Show the 3 restore scopes</summary>

| Scope | Availability | Behavior |
| --- | --- | --- |
| **Single restore** | Row-end **Restore** button | Invokes native `workspaces.unarchiveSession(id)` to return the conversation to its original project sidebar |
| **Restore group** | Unfiltered group with `> 1` restorable rows | Restores every restorable archived session in the project group sequentially, deduplicating and skipping already-restored rows |
| **Restore matches** | Filtered group with `> 1` matching restorable rows | Restores only the rows matching the active search query within that group, leaving non-matching archives untouched |

</details>
