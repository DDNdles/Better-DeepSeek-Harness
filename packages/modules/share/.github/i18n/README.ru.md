<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-share" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-share"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-share?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-share/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-share?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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

Плагин для **DeepSeek Harness (DSH)** для **нативного импорта логов сессий (`dsh-session-*.zip`)** и **выборочного экспорта по раундам с редактированием заголовка**. Импортированные сессии полностью восстанавливают диалог, вложения и субагентов и отображаются нативно, как созданные вручную.

<p align="center">
  <img alt="Session Share UI preview" src="../../docs/preview.svg" width="100%" />
</p>

## Установка

Установите напрямую из npm ([`@ddnoodles/dsh-share`](https://www.npmjs.com/package/@ddnoodles/dsh-share)):

```bash
# Профиль CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-share

# Профиль Desktop (после закрытия Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-share
```

```bash
git clone https://github.com/DDNdles/dsh-share.git
cd dsh-share
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-share-0.1.6.tgz
```

Полная документация доступна в [English README](README.en.md) и [中文 README](../../README.md).
