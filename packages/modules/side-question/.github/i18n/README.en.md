<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-side-question" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/core/prompt.ts"><img alt="Local Window <= 1.6K" src="https://img.shields.io/badge/context-local%20window%20%E2%89%A41.6K-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-side-question"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-side-question?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-side-question/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-side-question?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#bounded-context">02 Bounded Context</a> &nbsp;&nbsp;
  <a href="#installation">03 Installation</a> &nbsp;&nbsp;
  <a href="#shortcuts">04 Shortcuts</a> &nbsp;&nbsp;
  <a href="#structure">05 Structure</a>
</p>
</div>

Select text and press Ctrl+E to open an independent sidebar chat with the selection and a short excerpt. The main history stays in place.

<p align="center">
  <img alt="Side Question Preview" src="../../docs/preview.svg" width="100%" />
</p>


<img alt="01" src="../assets/route-01.svg" width="100%" />

## Overview

| Dimension | Asking in Main Chat | Full History Fork | `dsh-side-question` |
| --- | --- | --- | --- |
| **Sidebar Surface** | Interrupts main thread | Replaces main view | **1:1 native interactive sidebar via `sidequestion`** |
| **Quote Rendering** | Main composer only | Manual copy-paste | **Native `insertQuote` chip + `dsh-message-quotes` cards** |
| **Context Sent** | Full transcript + tool output | Clones entire parent log | **Fresh blank session + bounded local window (≤ 1,600 chars)** |
| **Left Session List** | In main session | Adds forked session | **Attached to parent workspace (no Ungrouped), hidden while open, auto-archived on close** |
| **Footprint** | — | Heavy | **Minimal: no settings page, no custom chat UI** |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Bounded Context

1. Select text and press Ctrl+E to open an independent sidebar chat with the selection and a short excerpt. The main history stays in place.
2. **Hidden While Active & Auto-Archived on Close**: Hides the active side-question row in the left sidebar while open (no clutter, no unread dot); when the right-sidebar tab closes, non-blank sessions are automatically archived via DSH's native `archiveSession` (still recoverable in Archived view), while unused blank sessions are skipped.
3. **Native Quote Chip**: Calls `ctx.conversation.input.for(scope).insertQuote(quote)` and focuses the native sidebar composer; sent bubbles render natively via `dsh-message-quotes`.
4. **Session-Scoped Bounded Host Context**: Injects a compact read-only boundary + local excerpt (≤ 1,600 chars, max 4 anchors) via `ctx.systemPrompt.section` ONLY for side-question sessions and mirrors the parent's active model — zero overhead on ordinary sessions.
5. **Natural Tab Lifecycle**: While the right-sidebar tab stays open, additional Side Question triggers reuse that tab and append new quote chips; closing the tab archives it and starts a fresh session next time.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Installation

Published on npm as [`@ddnoodles/dsh-side-question`](https://www.npmjs.com/package/@ddnoodles/dsh-side-question). Install directly from npm:

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-side-question

# Desktop profile (after closing Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-side-question
```


```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-side-question-0.1.6.tgz
```

Desktop CLI:

```powershell
$dsh = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
& $dsh plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-side-question-0.1.6.tgz"
```

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Shortcuts

| Action | Windows / Linux | macOS | Behavior |
| --- | --- | --- | --- |
| **Quote** on selection | `Ctrl+L` | `⌘L` | Native DSH quote insertion into the active composer |
| **Side Question** on selection | `Ctrl+E` | `⌘E` | Opens native `sidequestion` interactive tab & inserts quote chip |
| **Side Question** without selection | `Ctrl+E` | `⌘E` | Opens or focuses the side-question tab for the active conversation |

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Structure

```text
dsh-side-question/
├── src/core/       # Bounded local-window extractor & system-prompt boundary builder
├── src/host/       # systemPrompt & attachContext RPC
├── src/client/     # conversation.chat.selection-actions
├── locale/         # 8 built-in UI locales
├── docs/           # Plugin detail docs & preview SVGs
└── tests/          # Core, Host, Client, and real-tarball mandatory dependency tests
```

Run verification:

```bash
npm run verify
npm run verify:context
```
