<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-agent-md" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/host/service.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="../../src/client/AgentMdSettingsRow.tsx"><img alt="Native DSH Primitives" src="https://img.shields.io/badge/ui-DSH_primitives-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-agent-md"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-agent-md?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-agent-md/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-agent-md?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#install--use">02 Install &amp; Use</a> &nbsp;&nbsp;
  <a href="#capabilities--ui">03 Capabilities &amp; UI</a> &nbsp;&nbsp;
  <a href="#ecosystem">04 Ecosystem</a> &nbsp;&nbsp;
  <a href="#repository-layout">05 Repository</a>
</p>
</div>

A **native `AGENTS.md` / `CLAUDE.md` instruction editor plugin** for **DeepSeek Harness (DSH)**. Inspect, create, edit, and preview the global and workspace instruction files injected into DSH sessions (`~/.dsh/AGENTS.md`, `~/.agents/AGENTS.md`, and per-project `AGENTS.md` / `CLAUDE.md` / `AGENTS.local.md` / `CLAUDE.local.md`) right inside **Settings → General**, complete with live 64 KB DSH byte-budget tracking, duplicate-content detection, external-edit conflict protection, and atomic file writes.

<p align="center">
  <img alt="Agent instructions editor preview" src="../../docs/preview.svg" width="100%" />
</p>

> **Design boundaries**: Zero custom session event types and minimal footprint—the control mounts directly into DSH's official `settings.general.item` slot without adding extra navigation tabs, and renders exclusively with `@deepseek-ai/dsh-client-ui-primitives` and `--dsw-alias-*` tokens. The host strictly allowlists structured target IDs and requires owner authorization for mutations. See [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) and [LICENSE](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Layer | Core Modules | Responsibility |
| --- | --- | --- |
| **Targets & Budget Engine** | `src/core/targets.ts` + `budget.ts` + `templates.ts` | Aligns with `@deepseek-ai/dsh-agent-instructions` target IDs, candidate precedence (`AGENTS.md` / `CLAUDE.md` / `*.local.md`), `trimmedInstructionDigest` deduplication, 64 KB chain budget evaluation, and starter templates |
| **Safe Host Service** | `src/host/service.ts` | Resolves `$DSH_HOME`, `$DSH_AGENTS_HOME`, and registered `workspaces`; enforces allowlisted targets, 1 MB source cap, SHA-256 optimistic concurrency checks, and atomic temp-file writes |
| **Typert RPC** | `src/host/rpc.ts` + `src/client/rpc.ts` | Exposes `dshAgentMd` (`overview` / `read` / `save` / `delete`) with `owner + answer` write authorization across Web and Desktop clients |
| **Native General Settings UI** | `src/client/index.tsx` + `AgentMdSettingsRow.tsx` | Registers in `settings.general.item` and composes official `Modal`, `Menu`, `Pill`, `SegmentedControl`, `MarkdownText`, `PathLabel`, `Tag`, `Button`, `Tooltip`, `Toast`, and `RiskConfirmation` primitives |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Install & Use

### Requirements

| Dependency | Requirement | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | Compatible with CLI, Web, and Desktop |
| Node.js | `>= 24.0.0` | Native ESM runtime and build toolchain |
| `@deepseek-ai/dsh-agent-instructions` (built-in) | Automatic | Saved files are picked up automatically by DSH's official instruction loader |

### Build & Install

Published on npm as [`@ddnoodles/dsh-agent-md`](https://www.npmjs.com/package/@ddnoodles/dsh-agent-md). Install directly from npm:

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-agent-md

# Desktop profile (after closing Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-agent-md
```

Download a release tarball from [Releases](https://github.com/DDNdles/dsh-agent-md/releases) or build `0.1.0` from source:

```bash
git clone https://github.com/DDNdles/dsh-agent-md.git
cd dsh-agent-md
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1: CLI / Web profile**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-agent-md-0.1.4.tgz
node scripts/verify-profile.mjs --profile web
```

**Option 2: Desktop client**

Install the `.tgz` from **Settings → Plugins → Install from file**, or via the bundled CLI after closing Desktop:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-agent-md-0.1.4.tgz"
node scripts/verify-profile.mjs --profile desktop
```

After restarting, open **Settings → General** and click **Edit instructions** on the **Agent instructions (AGENTS.md)** row.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Capabilities & UI

| Surface / Feature | Location | Details |
| --- | --- | --- |
| **General Settings Row** | Settings → General (`settings.general.item`) | Matches native DSH General Settings rhythm, showing `~/.dsh/AGENTS.md` size/status and workspace file counts |
| **Global & Workspace Switcher** | Native `Menu` + `Pill` bar | Switch between `~/.dsh/AGENTS.md`, `~/.agents/AGENTS.md`, and any registered workspace's `AGENTS.md`, `CLAUDE.md`, `AGENTS.local.md`, `CLAUDE.local.md` |
| **Edit / Split / Preview** | Native `SegmentedControl` + `MarkdownText` | Live side-by-side preview powered by DSH's own `MarkdownText` renderer |
| **64 KB Budget & Dedup Guard** | Footer + `Tag` badges | Live UTF-8 byte & line counters against DSH's 64 KB chain budget plus trimmed-duplicate notices |
| **Conflict & Atomic Save** | Host `AgentMdService` + `RiskConfirmation` | SHA-256 optimistic concurrency with Reload / Overwrite recovery, atomic temp-file writes, and confirmed deletion |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Ecosystem

`dsh-agent-md` works seamlessly alongside `@deepseek-ai/dsh-agent-instructions` and sibling plugins such as [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch) and [`dsh-skill-manager`](https://github.com/DDNdles/dsh-skill-manager):

- **Zero runtime interception**: Edits the exact files DSH already loads—uninstalling the plugin leaves every saved `AGENTS.md` intact on disk.
- **Safe alongside external sync tools**: Optimistic SHA-256 conflict detection prevents silently clobbering updates made by external editors or memory syncers.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository Layout

```text
dsh-agent-md/
├── src/
│   ├── core/                     # Pure domain logic: allowlisted target IDs, UTF-8 budget, dedup digest, templates
│   ├── host/                     # Cordis plugin entry, atomic file service, optimistic locking, Typert RPC
│   └── client/                   # settings.general.item row & native DSH primitives split Modal editor
├── locale/                       # 8 DSH UI locales (zh / en / ja / de / es / fr / pt / ru)
├── docs/                         # Plugin detail pages & vector previews (DETAIL*.md, preview*.svg)
├── scripts/                      # build / verify / verify-profile
└── tests/                        # 3 Vitest suites (core, host service concurrency/security, packed DSH activation)
```
