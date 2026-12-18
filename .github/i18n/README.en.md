<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-skill-manager" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/host/skill-manager.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="../../src/core/policy.ts"><img alt="Per-Workspace Skills" src="https://img.shields.io/badge/skills-per--workspace-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-skill-manager"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-skill-manager?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-skill-manager/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-skill-manager?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#core-architecture">01 Architecture</a> &nbsp;&nbsp;
  <a href="#installation--usage">02 Installation</a> &nbsp;&nbsp;
  <a href="#capabilities--ui">03 Capabilities</a> &nbsp;&nbsp;
  <a href="#ecosystem">04 Ecosystem</a> &nbsp;&nbsp;
  <a href="#repository-layout">05 Layout</a>
</p>
</div>

A **Skills management plugin** for **DeepSeek Harness (DSH)**. Manage installed skills and the community skill market in **Settings → Skills**, with workspace-specific controls, safe uninstall, malformed `SKILL.md` diagnostics, and custom public GitHub sources. Configure MCP servers in DSH **Connectors**.

<p align="center">
  <img alt="Skills settings and community market preview" src="../../docs/preview.svg" width="100%" />
</p>

> **Design Boundaries & Attribution**: Built with zero host patches and strict safety guarantees — the UI follows native DSH `--dsw-alias-*` semantic tokens in light and dark themes; uninstalling symlinked or Windows NTFS Junction skills removes only the link without touching target files; unloading the plugin restores original `ctx.skills` method descriptors. Workspace overrides, source grouping, and malformed-skill diagnostics draw partial inspiration from `zai-org/ZCode`. See [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) and [LICENSE](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

> **DSH 0.3** · Manage skills and discover community skills in **Settings → Skills**. Manage MCP servers in **Connectors**.

## Core Architecture

| Layer | Core Modules | Responsibilities |
| --- | --- | --- |
| **Policy & Parsing Core** | `src/core/policy.ts` + `frontmatter.ts` | Cross-platform canonical paths & `fs:<baseDir>:<name>` skill keys, exact & longest-ancestor workspace override resolution, and DSH `SKILL.md` YAML frontmatter validation/diagnostics |
| **Host Skill Governance** | `src/host/skill-manager.ts` + `store.ts` | Wraps `ctx.skills.snapshot`/`list`/`get` via `ctx.effect` and triggers `control.invalidate()` via an empty sync provider; discovers project/user `.dsh/skills`, `.agents/skills`, and bundled preset skills; enforces `lstat`-verified symlink/junction-safe uninstall and atomic JSON persistence |
| **Native Skills Settings** | `src/client/SkillsSettingsPage.tsx` + `src/host/rpc.ts` | Manages installed skills, workspace overrides, and the community market in the Skills settings page |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation & Usage

### Requirements

| Dependency | Requirement | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | Compatible with CLI, Web, and Desktop |
| Node.js | `>= 24.0.0` | Native ESM runtime and bundling |
| [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch) (Recommended) | — | Complements DSH's on-demand tool loading |

### Install the Plugin

Published on npm as [`@ddnoodles/dsh-skill-manager`](https://www.npmjs.com/package/@ddnoodles/dsh-skill-manager) (DSH 0.3 stable). DSH 0.2.x users can install the matching older release from GitHub Releases.

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-skill-manager

# Desktop profile (after closing Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-skill-manager
```

Download a `.tgz` matching your DSH version from [Releases](https://github.com/DDNdles/dsh-skill-manager/releases), or build and pack from source:

```bash
git clone https://github.com/DDNdles/dsh-skill-manager.git
cd dsh-skill-manager
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1: CLI / Web profile**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-skill-manager-0.3.7.tgz
node scripts/verify-profile.mjs --profile web
```

**Option 2: Desktop client**

Choose the `.tgz` package in **Settings → Plugins → Install from file**, or install via the bundled CLI while Desktop is closed and restart:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-skill-manager-0.3.7.tgz"
node scripts/verify-profile.mjs --profile desktop
```

After restarting DSH:
1. Open **Settings → Skills**: switch between **Global Defaults** and any workspace, toggle skills per repository, reset workspace overrides, create a new `SKILL.md`, inspect skill contents/files, or uninstall safely.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Capabilities & UI

| Surface / Capability | Location | Highlights |
| --- | --- | --- |
| **Per-Workspace Skill Overrides** | Settings → Skills | Syncs DSH workspaces and supports custom directories; maintains independent `inherit / enabled / disabled` overrides per workspace with longest-ancestor matching and one-click reset |
| **Symlink-Safe Uninstall & Creation** | Settings → Skills | Inline two-step uninstall for user/project skills; detects symlinks and Windows NTFS Junctions and unlinks only the pointer without deleting target folders; built-in `SKILL.md` authoring form |
| **Diagnostics & Shadow Detection** | Settings → Skills | Flags missing frontmatter, invalid kebab-case names, legacy keys, and YAML errors, plus highlights lower-precedence skills shadowed by same-name entries |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Ecosystem

`dsh-skill-manager` works seamlessly alongside native DSH features and community plugins such as [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch), [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow), and [`dsh-autocompact`](https://github.com/DDNdles/dsh-autocompact):

- **With `dsh-toolsearch`**: Manage skills independently while `dsh-toolsearch` loads tools on demand to keep initial prompt tokens minimal.
- **With symlinked / multi-repo skill libraries**: Keep shared skills linked into `~/.dsh/skills` while toggling them independently per workspace and safely unlinking without risking source directories.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository Layout

```text
dsh-skill-manager/
├── src/
│   ├── core/                     # Pure domain logic: types, workspace policy, SKILL.md frontmatter parser
│   ├── host/                     # Cordis entry, atomic store, ctx.skills governance, RPC & command
│   └── client/                   # Native Skills settings page, DSH styles & i18n
├── locale/                       # 8 DSH UI locales (zh / en / ja / de / es / fr / pt / ru)
├── docs/                         # DSH plugin detail docs & vector previews (DETAIL.zh.md / DETAIL.md / preview*.svg)
├── scripts/                      # build / verify / verify-profile
└── tests/                        # Tests for policy, workspace skills, market, and tarball boot
```

<details>
<summary>Expand to view RPC endpoints</summary>

| Entry | Kind | Purpose |
| --- | --- | --- |
| `dshSkillManager/*` | Typert RPC | Exposes skill catalog, details, workspace controls, safe uninstall, and skill-market operations |

</details>
