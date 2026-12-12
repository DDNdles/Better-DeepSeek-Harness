<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-sidebar-chat" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../client.js"><img alt="Protocol sidebarchat://" src="https://img.shields.io/badge/protocol-sidebarchat%3A%2F%2F-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-sidebar-chat?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-sidebar-chat/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-sidebar-chat?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#overview">01 Overview</a> &nbsp;&nbsp;
  <a href="#install--usage">02 Install &amp; Usage</a> &nbsp;&nbsp;
  <a href="#protocol--bridge">03 Protocol &amp; Bridge</a> &nbsp;&nbsp;
  <a href="#workflow-integration">04 Integration</a> &nbsp;&nbsp;
  <a href="#repository-layout">05 Repository</a> &nbsp;&nbsp;
</p>
</div>

**A lightweight, native read-only conversation viewer in the right sidebar for DeepSeek Harness (DSH).** Open any conversation or subagent session in a dedicated right-sidebar tab using DSH's exact main-chat renderer—preserving reasoning blocks, tool calls, diffs, and Markdown formatting while automatically hiding the bottom composer for distraction-free inspection.

<p align="center">
  <img alt="Sidebar Chat UI preview" src="../../docs/preview.svg" width="100%" />
</p>

> **Single-purpose design**: Licensed under [MIT](../../LICENSE) with **zero external dependencies, zero host state, and zero mutations to the main chat**. Works standalone for any plugin adopting the resource URI, and serves as the recommended companion for [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Overview

| Dimension | Plain Transcript Drawer | Main Chat View | `dsh-sidebar-chat` |
| --- | --- | --- | --- |
| **Renderer** | Simplified text list | DSH native chat UI | **1:1 DSH native chat UI** |
| **Tool Calls / Reasoning / Diffs** | Partial or missing | Full support | **Full support** |
| **Composer Box** | None | Present (accidental input risk) | **Hidden automatically (pure read-only)** |
| **Placement** | Modal / overlay | Replaces main view | **Right-sidebar tab alongside main chat** |

- Registers the `dsh-resource://sidebarchat/session/<sessionId>` resource protocol and `dshSidebarChat` right-sidebar tab kind.
- Automatically retains the session reference (`sessions.retain`) while the tab is open and releases it immediately (`reference.release()`) on close or abort.
- Defaults subagent addresses to `mode=unknown`, allowing the DSH session controller to hydrate either `continuable` or `one-shot` identities seamlessly.

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Install & Usage

### Requirements

| Dependency | Requirement | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Works on Web and Desktop clients |
| Runtime Dependencies | None | Pure client ESM module, ready out of the box |

### Install the plugin

Published on npm as [`@ddnoodles/dsh-sidebar-chat`](https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat). Install directly from npm:

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-sidebar-chat

# Desktop profile (after closing Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-sidebar-chat
```

Download the latest `ddnoodles-dsh-sidebar-chat-0.1.4.tgz` from [Releases](https://github.com/DDNdles/dsh-sidebar-chat/releases), or pack from source:

```bash
git clone https://github.com/DDNdles/dsh-sidebar-chat.git
cd dsh-sidebar-chat
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1: CLI / Web profile**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-sidebar-chat-0.1.4.tgz
```

**Option 2: Desktop client**

Install the `.tgz` from **Settings → Plugins → Install from file**, or run the Desktop-bundled CLI and restart DeepSeek Harness:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-sidebar-chat-0.1.4.tgz"
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Protocol & Bridge

Any client plugin can open a read-only conversation tab with zero compile-time coupling:

### Option 1: Resource URI (`ctx.sidebarRight.openResource`)

```ts
const address =
  `dsh-resource://sidebarchat/session/${encodeURIComponent(sessionId)}` +
  `?parent=${encodeURIComponent(parentSessionId)}&mode=unknown&title=${encodeURIComponent(label)}`;

ctx.sidebarRight.openResource(address, {
  kind: 'dshSidebarChat',
  preferNewPane: false,
});
```

| Parameter | Required | Default | Description |
| --- | --- | --- | --- |
| `<sessionId>` | Yes | — | Target session ID (or subagent `childSessionId`) |
| `parent` | No | — | Parent `parentSessionId` when opening a subagent session |
| `mode` | No | `unknown` | Subagent mode: `unknown` (recommended auto-detect) / `continuable` / `one-shot` |
| `title` | No | Session title | Custom right-sidebar tab title |

### Option 2: Global Bridge (`globalThis.__DSH_SIDEBAR_CHAT__`)

```ts
globalThis.__DSH_SIDEBAR_CHAT__?.openSession({
  sessionId,
  parentSessionId,
  title: label,
  mode: 'unknown',
  preferNewPane: false,
});
```

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Workflow Integration

Pairs seamlessly with [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow):

1. Enable both **Dynamic workflows** (`dsh-workflow`) and **Sidebar Chat** (`dsh-sidebar-chat`) in DSH.
2. Click any subagent inside a workflow phase card, composer timeline dock, or run detail tab.
3. The subagent's full native conversation history—including prompts, reasoning, and tool calls—opens immediately in a read-only right-sidebar tab.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository Layout

```text
dsh-sidebar-chat/
├── client.js                 # Client core: sidebarchat:// provider, sidebar tab, native chat slot, global bridge
├── index.js                  # Cordis host shim so the loader discovers and ships exports["./client"]
├── cordis.patch.yml          # Cordis bundle declaration
├── icon.svg                  # Crisp 64×64 minimalist blue line-art plugin icon
├── locale/                   # 8 DSH UI locales (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Plugin detail docs and vector previews (DETAIL.zh.md / DETAIL.md)
├── test.mjs                  # Zero-dependency Node tests (URI codec, retain/release lifecycle, 8-locale check)
└── package.json              # DSH bundle metadata and client injections
```

Run local tests:

```bash
npm test
```
