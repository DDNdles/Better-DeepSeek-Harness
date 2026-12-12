<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-active-top" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../client.js"><img alt="Pure Client UI" src="https://img.shields.io/badge/surface-client_UI-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-active-top"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-active-top?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-active-top/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-active-top?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#installation--usage">02 Installation &amp; Usage</a> &nbsp;&nbsp;
  <a href="#features--ui">03 Features &amp; UI</a> &nbsp;&nbsp;
  <a href="#ecosystem">04 Ecosystem</a> &nbsp;&nbsp;
  <a href="#repository-structure">05 Repository Structure</a>
</p>
</div>

An **automatic active-project and active-conversation floating plugin** for **DeepSeek Harness (DSH)**. It continuously watches genuinely working sessions—running turns (spinner active), active subagents, and pending approvals/questions—to automatically float both the project containing working conversations and the working conversations themselves to the very top of the left sidebar across grouped, nested tree, and flat views, without reshuffling when you merely click an idle chat.

<p align="center">
  <img alt="dsh-active-top sidebar preview" src="../../docs/preview.svg" width="100%" />
</p>

> **Design Principles**: Zero external dependencies, zero build step, no extra pinned sidebar panel, never mutates session timestamps, and automatically pauses during drag-and-drop. Disabling or uninstalling removes all listeners and styles cleanly. See [LICENSE](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Layer | Core Components | Responsibilities |
| --- | --- | --- |
| **Activity Sensing** | `sessions.list` + `uiSession.sessionStatus` + `workspaces.list` | Aggregates live running status (spinning turns), running direct subagents, and pending user interactions (`approval` / `plan-review` / `question`); clicking an idle conversation never triggers promotion |
| **Native Project Promotion** | `computePromotedWorkspaceOrder` + `planInsertBeforeMoves` + `workspaces.insertBefore` | Computes minimal prefix moves and lifts active workspaces via DSH's official `workspaces.insertBefore` API with host persistence and nested ancestor propagation in `workspace-tree` mode |
| **Dual-Mode Session Float** | Scoped CSS Flex `order` + `viewStore.actions.syncSessionOrders` | Keeps active conversations first in both DSH's default Updated mode (without altering `updatedAt`) and Manual mode (syncing native view store state) across grouped, tree, and flat views |
| **Zero-UI & Drag Guard** | Drag cooldown + permission checks + one-shot expand | Adds no settings tab or extra chrome; automatically pauses reordering while dragging and during the release cooldown |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation & Usage

### Requirements

| Dependency | Requirement | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Compatible with both Web and Desktop clients |
| Node.js | `>= 20.0.0` | Pure ESM client plugin, zero dependencies, no build step |
| [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) · [`dsh-sidebar-chat`](https://github.com/DDNdles/dsh-sidebar-chat) (optional) | — | Keeps active workflow projects & conversations surfaced automatically while running parallel subagents |

### Install

Published on npm as [`@ddnoodles/dsh-active-top`](https://www.npmjs.com/package/@ddnoodles/dsh-active-top). Install directly from npm:

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-active-top

# Desktop profile (after closing Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-active-top
```

Download the latest `ddnoodles-dsh-active-top-0.1.4.tgz` from [Releases](https://github.com/DDNdles/dsh-active-top/releases) or pack from source:

```bash
git clone https://github.com/DDNdles/dsh-active-top.git
cd dsh-active-top
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1: CLI / Web profile**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-active-top-0.1.4.tgz
```

**Option 2: Desktop client**

Install the `.tgz` via **Settings → Plugins → Install from file**, or run the bundled CLI after closing Desktop:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-active-top-0.1.4.tgz"
```

Once enabled, auto-floating works immediately out of the box with **zero settings pages or extra configuration**: clicking an idle chat never shuffles your sidebar; only chats that start working (running spinner, active subagents, or awaiting input) float to the top, manually pinned chats stay first, collapsed active projects auto-expand once, and drags pause auto-sorting.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Features & UI

| Feature | Surface | Highlights |
| --- | --- | --- |
| **Auto-float active projects** | Left sidebar projects | Lifts projects only when a chat is actively working (running spinner, subagents, or awaiting input), leaving idle chats and projects in their exact relative order |
| **Auto-float active chats** | Inside projects & flat list | Places active chats first in both Updated and Manual sort modes while preserving New Session placeholders and real timestamps |
| **Tree ancestor promotion** | Nested `workspace-tree` view | Promotes both active child folders and their ancestor chain up to the root |
| **One-shot auto-expand** | Collapsed active projects | Expands a collapsed project once on activation without fighting subsequent manual collapse |
| **Pinned-first precedence** | Inside projects & flat list | Keeps manually pinned chats at the very top by default (active pinned chats first, followed by active unpinned chats) |
| **Drag-and-drop respect** | Sidebar interactions | Automatically pauses reordering during drags and release cooldown |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Ecosystem

`dsh-active-top` works naturally with DSH core and companion plugins with **zero hard dependencies**:

- **[`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)**: Running multi-agent workflows and escalated subagent questions automatically keep their owning project and session at the top of the sidebar.
- **[`dsh-sidebar-chat`](https://github.com/DDNdles/dsh-sidebar-chat)**: Left sidebar stays focused on active projects and parent sessions while right-sidebar tabs inspect subagent transcripts side by side.
- **Runtime bridge**: Exposes `globalThis.__DSH_ACTIVE_TOP__` (`getSettings`, `updateSettings`, `resetSettings`, `getState`, `reconcileNow`).

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository Structure

```text
dsh-active-top/
├── index.js                  # Cordis host shim shipping exports["./client"]
├── client.js                 # Core client plugin: activity sensing, minimal workspace moves & dual-mode session float (zero UI)
├── cordis.patch.yml          # Cordis bundle declaration
├── icon.svg                  # 64×64 wireframe DeepSeek-blue icon
├── locale/                   # 8 DSH UI locale manifests (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Plugin detail pages & vector previews (DETAIL.zh.md / DETAIL.md / preview*.svg)
├── test.mjs                  # Zero-dependency Node unit & integration test suite
└── package.json              # DSH bundle metadata
```
