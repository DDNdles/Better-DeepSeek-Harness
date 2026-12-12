<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-active-top" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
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
  <strong>Français</strong> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

Plugin pour **DeepSeek Harness (DSH)** qui **remonte automatiquement en haut de la barre latérale gauche les projets contenant des discussions actives ainsi que ces discussions elles-mêmes**, sans glisser-déposer manuel ni dépendance externe.

<p align="center">
  <img alt="Aperçu dsh-active-top" src="../../docs/preview.svg" width="100%" />
</p>

## Points forts

- **Projets actifs en tête** : Utilise l’API native `workspaces.insertBefore` avec déplacements minimaux (et remonte la chaîne parente en vue `workspace-tree`).
- **Discussions actives en premier** : Fonctionne en modes « Mis à jour » et « Manuel » ainsi qu’en vue groupée, arborescente ou plate, sans altérer les horodatages réels.
- **Zéro configuration & pause au glisser-déposer** : Aucune page de paramètres ajoutée — prêt à l’emploi, conserve les discussions épinglées en tête et se met en pause pendant le glisser-déposer.

## Installation

Installez directement depuis npm ([`@ddnoodles/dsh-active-top`](https://www.npmjs.com/package/@ddnoodles/dsh-active-top)) :

```bash
# Profil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-active-top

# Profil Desktop (après avoir fermé Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-active-top
```

```bash
git clone https://github.com/DDNdles/dsh-active-top.git
cd dsh-active-top
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-active-top-0.1.4.tgz
```

Dans le client Desktop, installez le `.tgz` via **Paramètres → Plugins → Installer depuis un fichier**. Documentation complète : [English README](README.en.md).
