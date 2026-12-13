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
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <strong>Русский</strong>
</p>
</div>

**Универсальный набор плагинов для DeepSeek Harness (DSH).** Объединяет 21 независимый плагин `dsh-*` в единый `pnpm` монорепозиторий (с сохранением всей истории коммитов через `git subtree`) и собирает один оффлайн-архив `.tgz` без внешних runtime-зависимостей, с горячим переключением модулей, изоляцией сбоев через подфайберы Cordis, автоматическим обходом конфликтов со старыми отдельными плагинами и нативной панелью управления (`@deepseek-ai/dsh-client-ui-primitives`).

<p align="center">
  <img alt="Превью панели управления Better DeepSeek Harness и 21 модуля" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Модули и установка

- **Все 21/21 модулей активны (v0.4.10)**: `model-hub`, `orchestrator`, `workflow` (ленивый чанк), `autocompact`, `toolsearch`, `sidebar-chat`, `side-question`, `turn-rail`, `followups`, `output-style`, `grill-me`, `office-annotate`, `active-top`, `archive-manager`, `session-import`, `share`, `notify`, `skill-manager`, `agent-md`, `usage`, `clean`

Установите напрямую из npm ([`better-deepseek-harness`](https://www.npmjs.com/package/better-deepseek-harness), с тихим автообновлением):

```bash
# Профиль CLI / Web
dsh plugin --profile web add better-deepseek-harness

# Профиль Desktop (после закрытия Desktop)
dsh plugin --profile desktop add better-deepseek-harness
```

> **Установка из GitHub**: Ветка `main` — это корень исходного monorepo (без `dsh.bundle`), поэтому установка по умолчанию в DSH завершается ошибкой `not-bundle`. Для установки с GitHub используйте предсобранную ветку `dist` (`github:DDNdles/Better-DeepSeek-Harness#dist`), автоматически обновляемую в CI. Для обычной установки и автообновлений по-прежнему рекомендуется пакет npm `better-deepseek-harness`.

Или соберите и установите `.tgz` из исходников:

```bash
git clone https://github.com/DDNdles/Better-DeepSeek-Harness.git
cd Better-DeepSeek-Harness
pnpm install
pnpm run verify
dsh plugin --profile web add ./.tmp-install/pack/better-deepseek-harness-0.4.10.tgz
```

Полная документация: [English README](README.en.md) · [简体中文 README](../../README.md).
