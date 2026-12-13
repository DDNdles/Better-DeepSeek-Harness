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
  <strong>Français</strong> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

Plugin pour **DeepSeek Harness (DSH)** permettant d'**importer nativement les journaux de session (`dsh-session-*.zip`)** comme de véritables sessions (avec historique, pièces jointes et sous-agents) et d'enrichir le téléchargement natif avec la **sélection par tours** et la **modification du titre**.

<p align="center">
  <img alt="Session Share UI preview" src="../../docs/preview.svg" width="100%" />
</p>

## Installation

Installez directement depuis npm ([`@ddnoodles/dsh-share`](https://www.npmjs.com/package/@ddnoodles/dsh-share)) :

```bash
# Profil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-share

# Profil Desktop (après avoir fermé Desktop)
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

Voir la documentation complète dans [English README](README.en.md) ou [中文 README](../../README.md).
