<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-grill-me" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../index.js"><img alt="Command /grill-me" src="https://img.shields.io/badge/command-%2Fgrill--me-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../skills/grill-me/SKILL.md"><img alt="Skill grill-me" src="https://img.shields.io/badge/skill-grill--me-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-grill-me"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-grill-me?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-grill-me/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-grill-me?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#capacités-et-interaction">03 Capacités</a> &nbsp;&nbsp;
  <a href="#intégration-écosystème">04 Intégration</a> &nbsp;&nbsp;
  <a href="#structure-du-dépôt">05 Dépôt</a>
</p>
</div>

**Intègre l'entretien de conception interactif `/grill-me` d'Antigravity dans DeepSeek Harness (DSH).** Enregistre exactement une skill native (`grill-me`) et une commande slash (`/grill-me`)—rien de plus. Avant d'écrire du code, l'agent vérifie lui-même les faits dans le dépôt, parcourt chaque branche de l'arbre de décision avec des recommandations et conclut par un résumé structuré des décisions.

<p align="center">
  <img alt="Aperçu de dsh-grill-me" src="../../docs/preview.svg" width="100%" />
</p>

> **Périmètre et attributions** : Volontairement minimaliste—**zéro dépendance externe, zéro surcharge permanente du prompt système et exactement deux enregistrements (1 skill + 1 commande slash)**. Aucune page latérale permanente ni modification des tours ordinaires. Inspiré de `/grill-me` de Google Antigravity et du modèle `grill-me` de Matt Pocock ; sous licence [MIT](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Couche | Composants | Responsabilité |
| --- | --- | --- |
| **Double entrée** | `index.js` (`inject = ['skills', 'commands']`) | Enregistre la skill `grill-me` et la commande `/grill-me` dans `ctx.effect(...)` avec pièces jointes et nettoyage propre en HMR/déchargement |
| **Spécification** | `skills/grill-me/SKILL.md` | Définit les règles `/grill-me` : lecture seule pendant l'entretien, vérification du dépôt avant de questionner, arbre de décision branche par branche, options `(Recommended)` et résumé final |
| **Injection déterministe** | Geste `dsh-tool-skill` + secours | Le handler envoie un message `user` standard préfixé `/grill-me` via `agent.followup(...)`, permettant à DSH d'injecter `<skill_content>` sans doublon (secours en ligne sans `dsh-tool-skill`) |
| **Métadonnées UI** | `icon.svg` + `locale/*.json` + `docs/` | Icône 64×64, 8 langues officielles DSH, pages de détail, aperçus vectoriels et prévisualisation de `SKILL.md` dans la barre latérale |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation et utilisation

### Prérequis

| Dépendance | Exigence | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | Compatible CLI, Web, Desktop et ACP |
| Node.js | `>= 20.0.0` | Module Node ESM pur, sans étape de build |
| DSH `/plan` · [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) (optionnel) | — | Clarifiez toutes les décisions via `/grill-me` avant de passer à `/plan` ou `/workflow` |

### Installer le plugin

Installez directement depuis npm ([`@ddnoodles/dsh-grill-me`](https://www.npmjs.com/package/@ddnoodles/dsh-grill-me)) :

```bash
# Profil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-grill-me

# Profil Desktop (après avoir fermé Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-grill-me
```

Téléchargez `ddnoodles-dsh-grill-me-0.1.7.tgz` depuis [Releases](https://github.com/DDNdles/dsh-grill-me/releases) ou empaquetez depuis les sources :

```bash
git clone https://github.com/DDNdles/dsh-grill-me.git
cd dsh-grill-me
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1 : Profil CLI / Web**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-grill-me-0.1.7.tgz
```

**Option 2 : Client Desktop**

Installez le `.tgz` via **Paramètres → Plugins → Installer depuis un fichier**, ou exécutez la CLI embarquée puis redémarrez :

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-grill-me-0.1.7.tgz"
```

Après redémarrage :
1. Vérifiez dans **Paramètres → Plugins** que **Grill Me** (`dsh-grill-me`) est activé.
2. Tapez `/grill-me <plan ou idée>` (pièces jointes acceptées) ou simplement `/grill-me` :

```text
/grill-me Refactoriser le middleware d'authentification pour OIDC
/grill-me
/plan
/grill-me Concevoir un moteur de synchronisation hors-ligne pour notes locales
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Capacités et interaction

| Capacité | Déclencheur | Détails |
| --- | --- | --- |
| **Commande `/grill-me`** | Menu `/` ou saisie directe | Accepte `[<plan, idea, or topic>]` et les pièces jointes (`attachments: true`) ; sans argument, reprend le sujet courant |
| **Skill native `grill-me`** | `<available_skills>` / modèle | Découvrable automatiquement par le modèle lorsque vous demandez un entretien de conception en langage naturel |
| **Faits vs décisions** | Outils en lecture seule d'abord | Vérifie le code, la configuration et l'historique Git avant de poser des questions |
| **Entretien par branches** | `ask_user_question` ou texte concis | Parcourt Objectif → Flux → Architecture → Contraintes → Cas limites → Critères d'acceptation avec choix `(Recommended)` |
| **Résumé de décisions** | Fin de l'arbre ou arrêt demandé | Ne modifie aucun fichier pendant l'entretien et produit une synthèse structurée avant toute implémentation |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Intégration écosystème

- **Avec `ask_user_question`** : Privilégie les cartes de choix interactives avec l'option recommandée en premier, sinon bascule proprement en texte clair.
- **Avec `/plan`** : Élimine les hypothèses cachées avec `/grill-me` avant de générer le plan exécutable via `/plan`.
- **Avec [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)** : Stabilisez les décisions avec `/grill-me`, puis orchestrez l'exécution parallèle via `/workflow`.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Structure du dépôt

```text
dsh-grill-me/
├── index.js                  # Entrée Cordis : enregistre la skill grill-me et la commande /grill-me
├── client.js                 # Décoration client : icône native /, titre/description en 8 langues et recherche
├── skills/grill-me/SKILL.md  # Spécification interactive /grill-me
├── cordis.patch.yml          # Déclaration du bundle Cordis
├── icon.svg                  # Icône minimaliste 64×64
├── locale/                   # 8 langues d'interface DSH (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Documentation détaillée et aperçus SVG
├── test.mjs                  # Tests Node sans dépendance
└── package.json              # Métadonnées du bundle DSH
```

<details>
<summary>Afficher le contrat d'enregistrement et les 6 étapes de l'arbre de décision</summary>

| Catégorie | Identifiant / Étape | Détails |
| --- | --- | --- |
| **Skill** | `grill-me` | `source: 'bundled'`, `modelInvocable: true`, `userInvocable: true`, aperçu de `SKILL.md` |
| **Commande** | `/grill-me` | `definitionId: 'dsh-grill-me'`, `input: { hint: '[<plan, idea, or topic>]', attachments: true }` |
| **Étape 1** | Objectifs & hors périmètre | Problème, critères de succès et exclusions explicites |
| **Étape 2** | Utilisateurs & parcours | Acteurs, points d'entrée et flux principaux |
| **Étape 3** | Architecture & données | Responsabilités, interfaces et persistance |
| **Étape 4** | Contraintes & compromis | Performance, compatibilité, sécurité et priorités |
| **Étape 5** | Cas limites & pannes | Gestion d'erreurs, replis et sécurité de rollback |
| **Étape 6** | Acceptation & passage de relais | Résumé structuré des décisions avant codage ou `/plan` |

</details>
