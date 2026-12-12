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
  <strong>Deutsch</strong> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
<p>
  <a href="#architektur">01 Architektur</a> &nbsp;&nbsp;
  <a href="#installation--nutzung">02 Installation</a> &nbsp;&nbsp;
  <a href="#funktionen--oberfläche">03 Funktionen &amp; UI</a> &nbsp;&nbsp;
  <a href="#ökosystem">04 Integration</a> &nbsp;&nbsp;
  <a href="#projektstruktur">05 Struktur</a>
</p>
</div>

**Projektbasierte Archivverwaltung, Suche und Wiederherstellung für DeepSeek Harness (DSH).** Öffnen Sie **Einstellungen → Archivverwaltung**, um archivierte Unterhaltungen nach Projekt gruppiert zu durchsuchen, nach Archivierungsreihenfolge zu sortieren und einzelne Chats, Suchtreffer oder ganze Gruppen wieder an ihren ursprünglichen Platz in der Seitenleiste zurückzuholen.

<p align="center">
  <img alt="Archivverwaltung Vorschau" src="../../docs/preview.svg" width="100%" />
</p>

> **Designgrenzen & Hinweise**: Keine eigenen Sitzungsereignisse, kein zusätzlicher Speicher und keine extra Seitenleisten-Seite – alles lebt nativ in **Einstellungen → Archivverwaltung**, liest direkt die DSH-Workspaces und respektiert `remoteAccess`-Berechtigungen. Siehe [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) und [LICENSE](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architektur

| Schicht | Komponenten | Verantwortung |
| --- | --- | --- |
| **Gruppierung & Suche** | `src/client/archives.ts` | Gruppierung nach nativer Workspace-Reihenfolge (gleichnamige Projekte bleiben getrennt, freie Chats unter „Ohne Gruppe“), `NFKC`-Suche und fehlertolerante Sammel-Wiederherstellung |
| **Native Einstellungen** | `src/client/settings.tsx` + `styles.ts` | Nutzt `@deepseek-ai/dsh-client-ui-primitives` und abonniert Workspaces, Sitzungen sowie `remoteAccess` live via `useSyncExternalStore` |
| **Slots & Lokalisierung** | `src/client/index.tsx` + `locale/*.json` | Bindet `settings.section` & `settings.section.icon` ein, liefert 8 Sprachen und räumt beim Entladen rückstandsfrei auf |
| **Host-Einstieg** | `src/host/index.ts` + `cordis.patch.yml` | Minimaler Host-Einstieg für automatische Erkennung durch den DSH-Bundle-Loader |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation & Nutzung

Direkt über npm installieren ([`@ddnoodles/dsh-archive-manager`](https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager)):

```bash
# CLI / Web-Profil
dsh plugin --profile web add @ddnoodles/dsh-archive-manager

# Desktop-Profil (nach dem Beenden von Desktop)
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

Im Desktop-Client wählen Sie das `.tgz`-Paket unter **Einstellungen → Plugins → Aus Datei installieren** und öffnen nach dem Neustart **Einstellungen → Archivverwaltung**.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Funktionen & Oberfläche

- **Projektgruppen**: Zeigt Projektname, Pfad und Anzahl archivierter Chats pro Gruppe; gleichnamige Projekte mit unterschiedlichem Pfad bleiben getrennt.
- **Live-Suche & Sortierung**: Filtert nach Titel, ID, Projektname oder Pfad und wechselt zwischen „Zuletzt archiviert“ und „Zuerst archiviert“.
- **3 Wiederherstellungsbereiche**: Einzelne Unterhaltung, Suchtreffer oder die komplette Gruppe direkt an die ursprüngliche Seitenleisten-Position zurückholen.

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Ökosystem

Arbeitet nahtlos mit dem nativen DSH-Archiv (inklusive bereits vor der Installation archivierter Chats) sowie Begleit-Plugins wie [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch) zusammen.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Projektstruktur

`src/client/` (Einstellungs-UI, Gruppierung, Suche, Wiederherstellung, Styles), `src/host/` (minimaler Host-Einstieg), `locale/` (8 Sprachen), `docs/`, `scripts/`, `tests/`.
