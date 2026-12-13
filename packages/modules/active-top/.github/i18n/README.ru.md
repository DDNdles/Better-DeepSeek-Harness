<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-active-top" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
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
  <a href="README.en.md">English</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <strong>Русский</strong>
</p>
</div>

Плагин для **DeepSeek Harness (DSH)**, который **автоматически поднимает проекты с активными диалогами и сами активные диалоги наверх левой боковой панели** без ручного перетаскивания и без внешних зависимостей.

<p align="center">
  <img alt="Превью dsh-active-top" src="../../docs/preview.svg" width="100%" />
</p>

## Возможности

- **Автоподъём активных проектов**: Использует нативный API `workspaces.insertBefore` с минимальным числом перемещений (включая родительские папки в режиме `workspace-tree`).
- **Активные диалоги всегда первыми**: Поддерживает режимы «По обновлению» и «Вручную», а также групповой, древовидный и плоский списки без искажения меток времени.
- **Без лишних настроек и защита при перетаскивании**: Не добавляет отдельной вкладки настроек — работает сразу, сохраняя закреплённые вручную диалоги выше остальных и ставя сортировку на паузу при перетаскивании.

## Установка

Установите напрямую из npm ([`@ddnoodles/dsh-active-top`](https://www.npmjs.com/package/@ddnoodles/dsh-active-top)):

```bash
# Профиль CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-active-top

# Профиль Desktop (после закрытия Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-active-top
```

```bash
git clone https://github.com/DDNdles/dsh-active-top.git
cd dsh-active-top
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-active-top-0.1.5.tgz
```

В Desktop-клиенте выберите `.tgz` через **Настройки → Плагины → Установить из файла**. Полная документация: [English README](README.en.md).
