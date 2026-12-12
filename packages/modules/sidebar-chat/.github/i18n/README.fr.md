<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-sidebar-chat" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../client.js"><img alt="Protocol sidebarchat://" src="https://img.shields.io/badge/protocol-sidebarchat%3A%2F%2F-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-sidebar-chat?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-sidebar-chat/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-sidebar-chat?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#aperçu">01 Aperçu</a> &nbsp;&nbsp;
  <a href="#installation-et-utilisation">02 Installation</a> &nbsp;&nbsp;
  <a href="#protocole-et-pont">03 Protocole</a> &nbsp;&nbsp;
  <a href="#intégration-workflow">04 Intégration</a> &nbsp;&nbsp;
  <a href="#structure-du-dépôt">05 Dépôt</a> &nbsp;&nbsp;
</p>
</div>

**Une visionneuse légère et native en lecture seule dans la barre latérale droite pour DeepSeek Harness (DSH).** Ouvrez toute session ou historique de sous-agent avec le rendu natif exact du chat principal (raisonnement, appels d'outils, diffs, Markdown) tout en masquant automatiquement la zone de saisie.

<p align="center">
  <img alt="Aperçu de la Chat en barre latérale" src="../../docs/preview.svg" width="100%" />
</p>

> **Conception ciblée** : Sous [licence MIT](../../LICENSE), **zéro dépendance externe, zéro état côté hôte et aucune modification du chat principal**. Utilisable seul ou comme compagnon recommandé de [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Aperçu

| Critère | Tiroir de transcription | Chat principal | `dsh-sidebar-chat` |
| --- | --- | --- | --- |
| **Moteur de rendu** | Liste texte simplifiée | Chat natif DSH | **Chat natif DSH 1:1** |
| **Outils / Raisonnement / Diffs** | Partiel | Complet | **Complet** |
| **Zone de saisie** | Aucune | Présente | **Masquée automatiquement (lecture seule)** |
| **Position** | Superposition | Remplace la vue | **Onglet dédié dans la barre latérale droite** |

- Enregistre le protocole `dsh-resource://sidebarchat/session/<sessionId>` et le type d'onglet `dshSidebarChat`.
- Conserve la référence de session (`sessions.retain`) pendant l'ouverture et la libère immédiatement (`reference.release()`) à la fermeture.
- Utilise `mode=unknown` par défaut afin de charger indifféremment les sous-agents `continuable` et `one-shot`.

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation et utilisation

### Prérequis

| Dépendance | Exigence | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Compatible Web et Desktop |
| Dépendances runtime | Aucune | Module ESM purement client |

### Installer le plugin

Installez directement depuis npm ([`@ddnoodles/dsh-sidebar-chat`](https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat)) :

```bash
# Profil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-sidebar-chat

# Profil Desktop (après avoir fermé Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-sidebar-chat
```

Téléchargez `ddnoodles-dsh-sidebar-chat-0.1.4.tgz` depuis [Releases](https://github.com/DDNdles/dsh-sidebar-chat/releases) ou créez l'archive localement :

```bash
git clone https://github.com/DDNdles/dsh-sidebar-chat.git
cd dsh-sidebar-chat
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1 : Profil CLI / Web**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-sidebar-chat-0.1.4.tgz
```

**Option 2 : Client Desktop**

Installez le `.tgz` via **Paramètres → Plugins → Installer depuis un fichier** ou avec la CLI Desktop, puis redémarrez :

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-sidebar-chat-0.1.4.tgz"
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Protocole et pont

Tout plugin client peut ouvrir un onglet en lecture seule sans couplage fort :

### Option 1 : URI de ressource (`ctx.sidebarRight.openResource`)

```ts
const address =
  `dsh-resource://sidebarchat/session/${encodeURIComponent(sessionId)}` +
  `?parent=${encodeURIComponent(parentSessionId)}&mode=unknown&title=${encodeURIComponent(label)}`;

ctx.sidebarRight.openResource(address, {
  kind: 'dshSidebarChat',
  preferNewPane: false,
});
```

| Paramètre | Requis | Défaut | Description |
| --- | --- | --- | --- |
| `<sessionId>` | Oui | — | ID de session cible (ou `childSessionId` du sous-agent) |
| `parent` | Non | — | ID parent `parentSessionId` pour un sous-agent |
| `mode` | Non | `unknown` | Mode : `unknown` (détection auto recommandée) / `continuable` / `one-shot` |
| `title` | Non | Titre de session | Titre personnalisé de l'onglet |

### Option 2 : Pont global (`globalThis.__DSH_SIDEBAR_CHAT__`)

```ts
globalThis.__DSH_SIDEBAR_CHAT__?.openSession({
  sessionId,
  parentSessionId,
  title: label,
  mode: 'unknown',
  preferNewPane: false,
});
```

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Intégration workflow

S'associe nativement avec [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) :

1. Activez **Workflows dynamiques** (`dsh-workflow`) et **Chat en barre latérale** (`dsh-sidebar-chat`).
2. Cliquez sur n'importe quel sous-agent dans une carte, le dock ou l'onglet de détail.
3. Son historique complet s'ouvre immédiatement en lecture seule dans la barre latérale droite.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Structure du dépôt

```text
dsh-sidebar-chat/
├── client.js                 # Cœur client : sidebarchat://, onglet latéral, chat natif et pont global
├── index.js                  # Shim hôte Cordis pour exposer exports["./client"]
├── cordis.patch.yml          # Déclaration du bundle Cordis
├── icon.svg                  # Icône minimaliste bleue 64×64
├── locale/                   # 8 langues DSH (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Documentation de détail et aperçus SVG
├── test.mjs                  # Tests Node sans dépendance
└── package.json              # Métadonnées du bundle DSH
```

Exécuter les tests locaux :

```bash
npm test
```
