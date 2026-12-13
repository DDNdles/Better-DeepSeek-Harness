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
  <a href="https://www.npmjs.com/package/better-deepseek-harness"><img alt="npm" src="https://img.shields.io/npm/v/better-deepseek-harness?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/Better-DeepSeek-Harness?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/DDNdles/Better-DeepSeek-Harness/ci.yml?branch=main&style=flat-square&labelColor=24292F&label=CI" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/actions/workflows/sync-upstream.yml"><img alt="Upstream Sync" src="https://img.shields.io/github/actions/workflow/status/DDNdles/Better-DeepSeek-Harness/sync-upstream.yml?branch=main&style=flat-square&labelColor=24292F&label=upstream%20sync" /></a>
</p>
<p>
  <img alt="DeepSeek Harness" src="../assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>
<p>
  <a href="../../README.md">简体中文</a> ·
  <a href="README.en.md">English</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <strong>Français</strong> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

**Suite tout-en-un de plugins pour DeepSeek Harness (DSH).** Regroupe 21 plugins `dsh-*` dans un monorepo `pnpm` (historique Git préservé via `git subtree`) et génère un unique paquet `.tgz` hors ligne sans dépendance d'exécution externe, doté d'interrupteurs à chaud par module, d'isolation des pannes via sous-fibers Cordis, d'évitement automatique des conflits avec les anciens plugins autonomes et d'un centre de contrôle natif (`@deepseek-ai/dsh-client-ui-primitives`).

<p align="center">
  <img alt="Aperçu du centre de contrôle Better DeepSeek Harness et de ses 21 modules" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Modules et Installation

- **Les 21/21 modules actifs (v0.4.10)** : `model-hub`, `orchestrator`, `workflow` (chargement différé), `autocompact`, `toolsearch`, `sidebar-chat`, `side-question`, `turn-rail`, `followups`, `output-style`, `grill-me`, `office-annotate`, `active-top`, `archive-manager`, `session-import`, `share`, `notify`, `skill-manager`, `agent-md`, `usage`, `clean`

Installez directement depuis npm ([`better-deepseek-harness`](https://www.npmjs.com/package/better-deepseek-harness), avec mises à jour automatiques silencieuses) :

```bash
# Profil CLI / Web
dsh plugin --profile web add better-deepseek-harness

# Profil Desktop (après avoir fermé Desktop)
dsh plugin --profile desktop add better-deepseek-harness
```

> **Installation depuis GitHub** : La branche `main` est la racine source du monorepo (sans `dsh.bundle`), ce qui provoque l'erreur `not-bundle` dans DSH. Pour installer depuis GitHub, utilisez la branche précompilée `dist` maintenue par CI (`github:DDNdles/Better-DeepSeek-Harness#dist`). Le paquet npm `better-deepseek-harness` reste recommandé pour des mises à jour automatiques.

Ou compilez et installez le paquet `.tgz` depuis les sources :

```bash
git clone https://github.com/DDNdles/Better-DeepSeek-Harness.git
cd Better-DeepSeek-Harness
pnpm install
pnpm run verify
dsh plugin --profile web add ./.tmp-install/pack/better-deepseek-harness-0.4.10.tgz
```

Documentation complète : [English README](README.en.md) · [简体中文 README](../../README.md).
