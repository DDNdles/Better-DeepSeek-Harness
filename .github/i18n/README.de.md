<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="Better-DeepSeek-Harness" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../packages/bundle/package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../packages/bundle/src/host/index.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/DDNdles/Better-DeepSeek-Harness/ci.yml?branch=main&style=flat-square&labelColor=24292F&label=CI" /></a>
</p>
<p>
  <img alt="DeepSeek Harness" src="../assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>
<p>
  <a href="../../README.md">简体中文</a> ·
  <a href="README.en.md">English</a> ·
  <a href="README.ja.md">日本語</a> ·
  <strong>Deutsch</strong> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

**All-in-One-Plugin-Suite für DeepSeek Harness (DSH).** Vereint 21 eigenständige `dsh-*`-Plugins in einem `pnpm`-Monorepo (vollständige Commit-Historie via `git subtree`) und erstellt ein einzelnes `.tgz`-Offline-Bundle ohne externe Laufzeitabhängigkeiten – inklusive Modul-Umschaltung im laufenden Betrieb, Cordis-Sub-Fiber-Fehlerisolation, automatischer Konfliktvermeidung und nativem Control Center (`@deepseek-ai/dsh-client-ui-primitives`).

<p align="center">
  <img alt="Better DeepSeek Harness Control Center &amp; 21-Module Vorschau" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Module & Installation

- **Alle 21/21 Module aktiv (v0.4.5)**: `model-hub`, `orchestrator`, `workflow` (Lazy-Chunk), `autocompact`, `toolsearch`, `sidebar-chat`, `side-question`, `turn-rail`, `followups`, `output-style`, `grill-me`, `office-annotate`, `active-top`, `archive-manager`, `session-import`, `share`, `notify`, `skill-manager`, `agent-md`, `usage`, `clean`

```bash
git clone https://github.com/DDNdles/Better-DeepSeek-Harness.git
cd Better-DeepSeek-Harness
pnpm install
pnpm run verify
dsh plugin --profile web add ./.tmp-install/pack/better-deepseek-harness-0.4.5.tgz
```

Vollständige Dokumentation: [English README](README.en.md) · [简体中文 README](../../README.md).
