<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-archive-manager" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/client/settings.tsx"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="../../src/client/archives.ts"><img alt="Native Archives" src="https://img.shields.io/badge/archives-project_grouped-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-archive-manager?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-archive-manager/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-archive-manager?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
<p>
  <a href="#architecture">01 Architecture</a> &nbsp;&nbsp;
  <a href="#installation-et-utilisation">02 Installation</a> &nbsp;&nbsp;
  <a href="#fonctionnalités">03 Fonctionnalités</a> &nbsp;&nbsp;
  <a href="#intégration">04 Intégration</a> &nbsp;&nbsp;
  <a href="#structure">05 Structure</a>
</p>
</div>

**Gestionnaire d’archives par projet pour DeepSeek Harness (DSH).** Ouvrez **Paramètres → Gestion des archives** pour parcourir vos conversations archivées groupées par projet, rechercher par titre, identifiant ou chemin, trier chaque groupe et restaurer une conversation, les résultats filtrés ou tout un groupe dans sa barre latérale d’origine.

<p align="center">
  <img alt="Aperçu de la gestion des archives" src="../../docs/preview.svg" width="100%" />
</p>

> **Périmètre et attribution** : Aucun événement de session personnalisé, aucun stockage supplémentaire et aucune page latérale ajoutée ; le plugin s’appuie directement sur les espaces de travail natifs de DSH et les vérifications `remoteAccess`. Voir [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) et [LICENSE](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Couche | Composants | Responsabilité |
| --- | --- | --- |
| **Groupement & recherche** | `src/client/archives.ts` | Regroupe les archives selon l’ordre natif des projets, normalise la recherche (`NFKC`) et orchestre la restauration par lot dédupliquée |
| **Paramètres natifs** | `src/client/settings.tsx` + `styles.ts` | Réutilise `@deepseek-ai/dsh-client-ui-primitives` et s’abonne en direct aux espaces de travail, sessions et permissions `remoteAccess` |
| **Slots & i18n** | `src/client/index.tsx` + `locale/*.json` | Enregistre `settings.section` et son icône, embarque 8 langues et nettoie automatiquement styles et slots à la désactivation |
| **Entrée hôte** | `src/host/index.ts` + `cordis.patch.yml` | Point d’entrée minimal permettant la découverte par le chargeur de bundles DSH |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation et utilisation

Installez directement depuis npm ([`@ddnoodles/dsh-archive-manager`](https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager)) :

```bash
# Profil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-archive-manager

# Profil Desktop (après avoir fermé Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-archive-manager
```

```bash
git clone https://github.com/DDNdles/dsh-archive-manager.git
cd dsh-archive-manager
npm install
npm run verify
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-archive-manager-0.1.7.tgz
```

Sur Desktop, sélectionnez le `.tgz` dans **Paramètres → Plugins → Installer depuis un fichier**, puis redémarrez et ouvrez **Paramètres → Gestion des archives**.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Fonctionnalités

- **Navigation par projet** : Affiche nom, chemin et compteur par projet ; les conversations sans espace de travail sont placées dans « Sans groupe ».
- **Recherche multicritère & tri** : Filtre par titre, ID, projet ou chemin et bascule entre « Plus récents » et « Plus anciens ».
- **3 portées de restauration** : Restaure une conversation, les résultats filtrés ou tout le groupe à son emplacement d’origine.

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Intégration

Fonctionne nativement avec l’archivage DSH (y compris les archives antérieures à l’installation) et les plugins compagnons tels que [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch).

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Structure

`src/client/` (interface paramètres, groupement, recherche, restauration et styles), `src/host/` (entrée hôte), `locale/` (8 langues), `docs/`, `scripts/`, `tests/`.
