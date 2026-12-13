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
  <strong>Español</strong> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

**Suite todo-en-uno de plugins para DeepSeek Harness (DSH).** Reúne 21 plugins `dsh-*` independientes en un monorepo `pnpm` (conservando todo el historial vía `git subtree`) para compilar un único paquete `.tgz` sin dependencias externas en tiempo de ejecución, con interruptores en caliente por módulo, aislamiento de fallos mediante sub-fibers Cordis, detección automática de conflictos con plugins heredados y panel nativo de control (`@deepseek-ai/dsh-client-ui-primitives`).

<p align="center">
  <img alt="Vista previa de Better DeepSeek Harness y sus 21 módulos" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Módulos e Instalación

- **Los 21/21 módulos activos (v0.4.10)**: `model-hub`, `orchestrator`, `workflow` (carga diferida), `autocompact`, `toolsearch`, `sidebar-chat`, `side-question`, `turn-rail`, `followups`, `output-style`, `grill-me`, `office-annotate`, `active-top`, `archive-manager`, `session-import`, `share`, `notify`, `skill-manager`, `agent-md`, `usage`, `clean`

Instala directamente desde npm ([`better-deepseek-harness`](https://www.npmjs.com/package/better-deepseek-harness), con actualización automática silenciosa):

```bash
# Perfil CLI / Web
dsh plugin --profile web add better-deepseek-harness

# Perfil Desktop (tras cerrar Desktop)
dsh plugin --profile desktop add better-deepseek-harness
```

> **Instalación desde GitHub**: La rama `main` es la raíz del monorepo fuente (sin `dsh.bundle`), por lo que instalar la URL por defecto en DSH falla con `not-bundle`. Si prefieres instalar desde GitHub, usa la rama precompilada `dist` mantenida por CI (`github:DDNdles/Better-DeepSeek-Harness#dist`). Se recomienda el paquete npm `better-deepseek-harness` para instalaciones más ligeras y actualizaciones automáticas.

O compila e instala el archivo `.tgz` desde el código fuente:

```bash
git clone https://github.com/DDNdles/Better-DeepSeek-Harness.git
cd Better-DeepSeek-Harness
pnpm install
pnpm run verify
dsh plugin --profile web add ./.tmp-install/pack/better-deepseek-harness-0.4.10.tgz
```

Documentación completa: [English README](README.en.md) · [简体中文 README](../../README.md).
