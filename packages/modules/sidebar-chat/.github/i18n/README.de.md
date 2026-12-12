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
  <strong>Deutsch</strong> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
<p>
  <a href="#überblick">01 Überblick</a> &nbsp;&nbsp;
  <a href="#installation--nutzung">02 Installation</a> &nbsp;&nbsp;
  <a href="#protokoll--bridge">03 Protokoll</a> &nbsp;&nbsp;
  <a href="#workflow-integration">04 Integration</a> &nbsp;&nbsp;
  <a href="#repository-struktur">05 Repository</a> &nbsp;&nbsp;
</p>
</div>

**Ein leichtgewichtiger, nativer schreibgeschützter Chat-Viewer für die rechte Seitenleiste von DeepSeek Harness (DSH).** Öffnet jede Sitzung oder Subagenten-Historie mit dem exakten nativen Hauptchat-Renderer (inkl. Denkschritten, Tool-Aufrufen, Diffs und Markdown) und blendet das untere Eingabefeld automatisch aus.

<p align="center">
  <img alt="Vorschau des Seitenleisten-Chats" src="../../docs/preview.svg" width="100%" />
</p>

> **Klares Einzelzweck-Design**: Unter [MIT-Lizenz](../../LICENSE), mit **null externen Abhängigkeiten, null Backend-Zustand und ohne Eingriff in den Hauptchat**. Ideal eigenständig oder als Partner für [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Überblick

| Kriterium | Einfaches Transkript | Hauptchat | `dsh-sidebar-chat` |
| --- | --- | --- | --- |
| **Renderer** | Einfache Textliste | Nativer DSH-Chat | **1:1 Nativer DSH-Chat** |
| **Tools / Denken / Diffs** | Teilweise | Vollständig | **Vollständig** |
| **Eingabefeld** | Keines | Vorhanden | **Automatisch ausgeblendet (nur lesen)** |
| **Position** | Overlay | Ersetzt Hauptansicht | **Eigener Tab rechts neben dem Hauptchat** |

- Registriert das Ressourcenprotokoll `dsh-resource://sidebarchat/session/<sessionId>` und den Tab-Typ `dshSidebarChat`.
- Hält Sitzungsreferenzen mit `sessions.retain(...)` aktiv und gibt sie beim Schließen sofort via `reference.release()` frei.
- Verwendet standardmäßig `mode=unknown`, sodass sowohl `continuable`- als auch `one-shot`-Subagenten ohne Modusfehler geladen werden.

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation & Nutzung

### Voraussetzungen

| Abhängigkeit | Anforderung | Hinweise |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Kompatibel mit Web und Desktop |
| Laufzeit-Abhängigkeiten | Keine | Reines Client-ESM-Modul |

### Plugin installieren

Direkt über npm installieren ([`@ddnoodles/dsh-sidebar-chat`](https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat)):

```bash
# CLI / Web-Profil
dsh plugin --profile web add @ddnoodles/dsh-sidebar-chat

# Desktop-Profil (nach dem Beenden von Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-sidebar-chat
```

Laden Sie `ddnoodles-dsh-sidebar-chat-0.1.4.tgz` aus den [Releases](https://github.com/DDNdles/dsh-sidebar-chat/releases) herunter oder packen Sie es lokal:

```bash
git clone https://github.com/DDNdles/dsh-sidebar-chat.git
cd dsh-sidebar-chat
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1: CLI- / Web-Profil**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-sidebar-chat-0.1.4.tgz
```

**Option 2: Desktop-Client**

Installieren Sie das `.tgz` über **Einstellungen → Plugins → Aus Datei installieren** oder über die Desktop-CLI und starten Sie die App neu:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-sidebar-chat-0.1.4.tgz"
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Protokoll & Bridge

Jedes Client-Plugin kann ohne harte Abhängigkeit eine schreibgeschützte Ansicht öffnen:

### Option 1: Ressourcen-URI (`ctx.sidebarRight.openResource`)

```ts
const address =
  `dsh-resource://sidebarchat/session/${encodeURIComponent(sessionId)}` +
  `?parent=${encodeURIComponent(parentSessionId)}&mode=unknown&title=${encodeURIComponent(label)}`;

ctx.sidebarRight.openResource(address, {
  kind: 'dshSidebarChat',
  preferNewPane: false,
});
```

| Parameter | Pflicht | Standard | Beschreibung |
| --- | --- | --- | --- |
| `<sessionId>` | Ja | — | Ziel-Sitzungs-ID (oder Subagenten-`childSessionId`) |
| `parent` | Nein | — | Übergeordnete `parentSessionId` bei Subagenten |
| `mode` | Nein | `unknown` | Subagenten-Modus: `unknown` (empfohlen) / `continuable` / `one-shot` |
| `title` | Nein | Sitzungstitel | Benutzerdefinierter Tab-Titel |

### Option 2: Globale Bridge (`globalThis.__DSH_SIDEBAR_CHAT__`)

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

## Workflow-Integration

Harmoniert nahtlos mit [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow):

1. Aktivieren Sie sowohl **Dynamische Workflows** (`dsh-workflow`) als auch **Seitenleisten-Chat** (`dsh-sidebar-chat`).
2. Klicken Sie in einer Workflow-Karte, im Dock oder im Detail-Tab auf einen beliebigen Subagenten.
3. Der vollständige native Verlauf öffnet sich sofort schreibgeschützt in der rechten Seitenleiste.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository-Struktur

```text
dsh-sidebar-chat/
├── client.js                 # Client-Kern: sidebarchat://, Seitenleisten-Tab, nativer Chat-Slot, Bridge
├── index.js                  # Cordis-Host-Shim zum Ausliefern des Client-Exports
├── cordis.patch.yml          # Cordis-Bundle-Deklaration
├── icon.svg                  # Scharfes 64×64 Minimalist-Icon in Blau
├── locale/                   # 8 DSH-UI-Sprachen (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Detailseiten und SVG-Vorschauen
├── test.mjs                  # Abhängigkeitsfreie Node-Tests
└── package.json              # DSH-Bundle-Metadaten
```

Lokale Tests ausführen:

```bash
npm test
```
