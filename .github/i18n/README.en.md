<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="Better-DeepSeek-Harness" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../packages/bundle/package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../packages/bundle/src/host/index.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="https://www.npmjs.com/package/better-deepseek-harness"><img alt="npm" src="https://img.shields.io/npm/v/better-deepseek-harness?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/Better-DeepSeek-Harness?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/DDNdles/Better-DeepSeek-Harness/ci.yml?branch=main&style=flat-square&labelColor=24292F&label=CI" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/actions/workflows/sync-upstream.yml"><img alt="Upstream Sync" src="https://img.shields.io/github/actions/workflow/status/DDNdles/Better-DeepSeek-Harness/sync-upstream.yml?style=flat-square&labelColor=24292F&label=upstream%20sync" /></a>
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
  <a href="#modules--progress">03 Modules</a> &nbsp;&nbsp;
  <a href="#isolation--ci">04 Isolation &amp; CI</a> &nbsp;&nbsp;
  <a href="#repository-layout">05 Repository</a>
</p>
</div>

**All-in-One Plugin Suite for DeepSeek Harness (DSH).** Consolidates 21 standalone `dsh-*` plugins into a single `pnpm` monorepo (preserving full upstream commit history via `git subtree`), producing **one offline `.tgz` bundle with zero external runtime dependencies**, **per-module hot switches**, **Cordis sub-fiber fault isolation**, **automatic standalone legacy conflict avoidance**, and a native **Settings → Better DSH** Control Center.

<p align="center">
  <img alt="Better DeepSeek Harness Control Center &amp; 21-Module Suite Preview" src="../../docs/preview.svg" width="100%" />
</p>

> **Design Boundaries & Compatibility**: Strictly follows DSH's `dsh-client-modules` single-package client loading contract—compiling into one Host entry and one lazy-CJS Client factory (zero `.map` files or `sourceMappingURL`). Each module preserves its original `~/.dsh/dsh-*/` storage path, RPC namespace, and command names for lossless migration. The Control Center UI strictly reuses `@deepseek-ai/dsh-client-ui-primitives` and `--dsw-alias-*` theme tokens.

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Layer | Core Components | Responsibility |
| --- | --- | --- |
| **Shared Foundation** | `packages/shared` (`@bdsh/shared`) | Canonical 21-module catalog across 5 categories, legacy standalone `dsh-*` conflict detector, Cordis sub-fiber fault isolation wrapper, and shared `dsh-primitives` / Typert type declarations |
| **Upstream Modules** | `packages/modules/*` | All 21 upstream plugin repositories imported unmodified via `git subtree` (259+ commits preserved) |
| **Bundle Orchestrator** | `packages/bundle/src/host/` + `src/client/` | Mounts Cordis sub-fibers in dependency order, exposes `bdshControl` Typert RPC for live status/toggling, and renders the native Control Center wrapped in `ModuleErrorBoundary` |
| **Build & Quality Gates** | `scripts/build.mjs` + `check-conflicts.mjs` + `pack.mjs` | Unified esbuild Host/Client bundler with `legacyClientAdapterPlugin` for zero-build JS modules, strict no-sourcemap gate, cross-module conflict scanner, and `.tgz` verification |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Install & Usage

### Requirements

| Dependency | Requirement | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | Compatible with CLI, Web, and Desktop profiles |
| Node.js | `>= 24.0.0` | Native ESM runtime and esbuild toolchain |
| pnpm | `>= 11.x` | Required for source development only; packed `.tgz` ships with zero runtime deps |

### Install

Published on npm as [`better-deepseek-harness`](https://www.npmjs.com/package/better-deepseek-harness). **Pick the channel matching your DSH version**:

- **DSH `0.3.x` (e.g. `0.3.0-rc.1`)**: use `@next` (`0.5.x`); installing the bare `latest` (`0.4.x`) on DSH 0.3.x will fail on `@deepseek-ai/dsh-session` API changes.
- **DSH `0.2.x`**: use the default `better-deepseek-harness` (`latest`, `0.4.x`) or `github:DDNdles/Better-DeepSeek-Harness#dist`.

```bash
# CLI / Web profile (DSH 0.3.x)
dsh plugin --profile web add better-deepseek-harness@next

# Desktop profile (DSH 0.3.x, after closing Desktop)
dsh plugin --profile desktop add better-deepseek-harness@next
```

> **Installing from GitHub**: The `main` branch is the monorepo source root (without `dsh.bundle`), so pasting the default GitHub repo URL into DSH fails with `not-bundle`. To install from GitHub, target the CI-maintained prebuilt `dist-next` branch (`github:DDNdles/Better-DeepSeek-Harness#dist-next`). Using `better-deepseek-harness@next` on npm above is still recommended for smaller downloads and built-in auto-updates.

Or download `better-deepseek-harness-<version>.tgz` from [Releases](https://github.com/DDNdles/Better-DeepSeek-Harness/releases), or build and verify from source:

```bash
git clone https://github.com/DDNdles/Better-DeepSeek-Harness.git
cd Better-DeepSeek-Harness
pnpm install
pnpm run verify
```

**Option 1: CLI / Web profile**

```bash
dsh plugin --profile web add ./.tmp-install/pack/better-deepseek-harness-0.5.0-rc.7.tgz
```

**Option 2: Desktop client**

Open **Settings → Plugins → Install from file** and select the `.tgz` archive, or install via CLI after closing Desktop:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add ".\.tmp-install\pack\better-deepseek-harness-0.5.0-rc.7.tgz"
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Modules & Progress

| Category | Active Modules (All 21/21 Integrated) |
| --- | --- |
| **Models & Orchestration** | `model-hub`, `orchestrator`, `workflow` (lazy-loaded host chunk), `autocompact`, `toolsearch` |
| **Chat & Sidebar** | `sidebar-chat`, `side-question`, `turn-rail`, `followups`, `output-style`, `grill-me`, `office-annotate` |
| **Workspace & Sessions** | `active-top`, `archive-manager`, `session-import`, `share` |
| **Config & Notifications** | `notify`, `skill-manager`, `agent-md` |
| **Analytics & Maintenance** | `usage`, `clean` |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Isolation & CI

- **Cordis Sub-Fiber Fault Isolation**: Every module mounts in its own fault-isolated Cordis sub-fiber; a crashing module reports `error` in the Control Center without affecting sibling modules or the host.
- **DSH 0.3** · Native model settings stay available. Quick follow-ups work independently. Tool Search starts off. Keep 0.4.x on DSH 0.2.
- **Legacy Conflict Avoidance**: Automatically detects standalone `dsh-*` plugins active in the same profile and skips colliding modules with a clear warning banner.
- **Automated Upstream Sync, Release & Silent Auto-Update**: `.github/workflows/sync-upstream.yml` polls all 21 standalone upstream repos every hour (and supports `repository_dispatch`, manual `workflow_dispatch`, or local `pnpm run sync:modules`). When updates are found, it runs `git subtree pull` + full `pnpm run verify`; on green checks it bumps the patch version, syncs Hero/Preview SVGs and localized READMEs, merges to `main`, and publishes directly to npm via OIDC + GitHub Release (`.tgz` + `SHA256SUMS.txt`). npm installs automatically check and update silently inside DSH, while failures or conflicts open a review PR/Issue without touching `main`.
- **Automated CI / Release**: Push/PR runs `.github/workflows/ci.yml` (`build`, `typecheck`, `typecheck:tests`, `check:conflicts`, Vitest + real Cordis/Typert integration tests, legacy JS tests, and `.tgz` verification); pushing a `v*` tag still triggers `.github/workflows/release.yml`.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository Layout

```text
Better-DeepSeek-Harness/
├── .github/
│   ├── assets/                     # Dark/light path-outlined Hero SVGs, route-01..05 dividers & DSH logo
│   ├── i18n/                       # 7 localized READMEs (en / ja / de / es / fr / pt / ru)
│   └── workflows/                  # ci.yml (verify gate), sync-upstream.yml (auto sync & release) & release.yml
├── packages/
│   ├── shared/                     # @bdsh/shared: 21-module catalog, conflict detector, fault isolation & shared types
│   ├── modules/                    # 21 upstream dsh-* repos imported via git subtree with full history (untouched)
│   └── bundle/                     # better-deepseek-harness all-in-one DSH bundle (Host/Client/Control Center)
├── scripts/                        # build / check-conflicts / pack / verify / sync-modules / bump-version
├── tests/                          # bundle-integration.test.ts & upstream-sync.test.ts
├── upstream-modules.json           # Tracked upstream commit SHAs for all 21 standalone repos
├── pnpm-workspace.yaml             # Workspace config & pnpm 11 allowBuilds policy
└── package.json                    # Root shared devDependencies & verification/sync scripts
```

<details>
<summary>bdshControl RPC Endpoints</summary>

| Endpoint | Access | Purpose |
| --- | --- | --- |
| `bdshControl/call` (`status`) | Read-only | Returns snapshots for all 21 modules, toggle states, and detected legacy conflicts |
| `bdshControl/call` (`toggleModule`) | Owner | Persists a module toggle and hot-mounts/disposes its Cordis sub-fiber (with dependency cascade) |
| `bdshControl/call` (`resetDefaults`) | Owner | Restores default toggles for all modules and reconciles sub-fibers |

</details>
