<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-grill-me" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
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
  <strong>Deutsch</strong> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
<p>
  <a href="#architektur">01 Architektur</a> &nbsp;&nbsp;
  <a href="#installation--nutzung">02 Installation</a> &nbsp;&nbsp;
  <a href="#funktionen--interaktion">03 Funktionen</a> &nbsp;&nbsp;
  <a href="#ökosystem-integration">04 Integration</a> &nbsp;&nbsp;
  <a href="#repository-struktur">05 Repository</a>
</p>
</div>

**Bringt Antigravitys interaktives `/grill-me`-Design-Interview nach DeepSeek Harness (DSH).** Registriert genau einen nativen Skill (`grill-me`) und einen Slash-Befehl (`/grill-me`)—und nichts weiter. Statt auf vagen Annahmen Code zu schreiben, prüft der Agent zuerst Fakten im Repository, geht jeden Zweig des Entscheidungsbaums mit empfohlenen Antworten durch und schließt mit einer strukturierten Entscheidungszusammenfassung ab.

<p align="center">
  <img alt="dsh-grill-me Vorschau" src="../../docs/preview.svg" width="100%" />
</p>

> **Designumfang & Danksagung**: Bewusst minimal—**null externe Abhängigkeiten, keine dauerhafte System-Prompt-Belastung und genau zwei Registrierungen (1 Skill + 1 Slash-Befehl)**. Keine zusätzlichen Seitenleisten-Seiten, kein Eingriff in normale Unterhaltungen. Inspiriert von Google Antigravitys `/grill-me` und Matt Pococks `grill-me`-Skill-Muster; lizenziert unter [MIT](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architektur

| Schicht | Kernkomponenten | Verantwortung |
| --- | --- | --- |
| **Dualer Einstieg** | `index.js` (`inject = ['skills', 'commands']`) | Registriert `grill-me`-Skill und `/grill-me`-Befehl über `ctx.effect(...)` inkl. Anhang-Support und sauberem HMR-/Unload-Cleanup; weicht bei Namenskollision sicher mit Warnung aus |
| **Interview-Spezifikation** | `skills/grill-me/SKILL.md` | Definiert die `/grill-me`-Regeln: schreibgeschützt bleiben, Repo-Fakten selbst prüfen, Entscheidungsbaum Ast für Ast durchgehen, `(Recommended)`-Empfehlungen geben, Entscheidungszusammenfassung ausgeben |
| **Deterministische Injektion** | `dsh-tool-skill`-Geste + Fallback | Der Befehls-Handler sendet eine standardisierte `user`-Nachricht mit `/grill-me`-Präfix über `agent.followup(...)`, sodass DSH `<skill_content>` automatisch ohne Duplikate injiziert (Inline-Fallback ohne `dsh-tool-skill`) |
| **Frontend-Metadaten** | `icon.svg` + `locale/*.json` + `docs/` | 64×64-Linienicon, 8 DSH-UI-Sprachen, zweisprachige Detaildokumentation, Vektorvorschauen und Seitenleisten-Vorschau von `SKILL.md` |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation & Nutzung

### Voraussetzungen

| Abhängigkeit | Anforderung | Hinweise |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Kompatibel mit CLI, Web, Desktop und ACP |
| Node.js | `>= 20.0.0` | Reines Node-ESM-Modul ohne Build-Schritt |
| DSH `/plan` · [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) (optional) | — | Erst mit `/grill-me` alle Entscheidungen klären, dann nahtlos an `/plan` oder `/workflow` übergeben |

### Plugin installieren

Direkt über npm installieren ([`@ddnoodles/dsh-grill-me`](https://www.npmjs.com/package/@ddnoodles/dsh-grill-me)):

```bash
# CLI / Web-Profil
dsh plugin --profile web add @ddnoodles/dsh-grill-me

# Desktop-Profil (nach dem Beenden von Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-grill-me
```

Lade `ddnoodles-dsh-grill-me-0.1.6.tgz` aus [Releases](https://github.com/DDNdles/dsh-grill-me/releases) herunter oder packe aus dem Quellcode:

```bash
git clone https://github.com/DDNdles/dsh-grill-me.git
cd dsh-grill-me
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1: CLI / Web-Profil**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-grill-me-0.1.6.tgz
```

**Option 2: Desktop-Client**

Über **Einstellungen → Plugins → Aus Datei installieren** die `.tgz`-Datei wählen oder per eingebauter CLI installieren und neu starten:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-grill-me-0.1.6.tgz"
```

Nach dem Neustart:
1. Unter **Einstellungen → Plugins** prüfen, dass **Grill Me** (`dsh-grill-me`) aktiviert ist.
2. In einer Unterhaltung `/grill-me <Plan oder Idee>` (optional mit Anhängen) oder nur `/grill-me` eingeben:

```text
/grill-me Auth-Middleware für OIDC-Token-Validierung umbauen
/grill-me
/plan
/grill-me Offline-first Sync-Engine für lokale Notizen entwerfen
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Funktionen & Interaktion

| Funktion | Auslöser | Details |
| --- | --- | --- |
| **Slash-Befehl `/grill-me`** | `/`-Menü oder direkte Eingabe | Optionaler Parameter `[<plan, idea, or topic>]` plus Bild-/Dateianhänge (`attachments: true`); ohne Argument wird das laufende Gesprächsthema aufgegriffen |
| **Nativer Skill `grill-me`** | `<available_skills>` / Modellaufruf | Vom Modell automatisch auffindbar, wenn du in natürlicher Sprache um ein Design-Interview bittest |
| **Fakten vs. Entscheidungen** | Nur-Lese-Tools zuerst | Prüft Code, Konfigurationen, Git-Historie und Docs selbst statt offensichtliche Projektfakten abzufragen |
| **Entscheidungsbaum-Interview** | `ask_user_question`-Karten oder Text | Zielt von Ziel → Workflow → Architektur → Constraints → Edge Cases → Abnahmekriterien, je 1–3 fokussierte Fragen mit `(Recommended)`-Vorschlag |
| **Entscheidungszusammenfassung** | Alle Zweige geklärt oder Stopp | Keine Dateiänderungen während des Interviews; liefert strukturierte Zusammenfassung vor dem Start der Umsetzung |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Ökosystem-Integration

- **Mit DSH `ask_user_question`**: Nutzt automatisch interaktive Auswahlkarten mit empfohlener Option an erster Stelle, sonst kompakten Klartext.
- **Mit DSH `/plan`**: Klärt erst alle versteckten Annahmen per `/grill-me` und übergibt das Ergebnis direkt an `/plan`.
- **Mit [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)**: Erst Anforderungen und Abnahmekriterien per `/grill-me` schärfen, dann Multi-Agent-Ausführung mit `/workflow` starten.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository-Struktur

```text
dsh-grill-me/
├── index.js                  # Cordis-Host-Einstieg: registriert grill-me-Skill und /grill-me-Befehl
├── client.js                 # Client-Dekoration: natives /-Menü-Icon, 8-Sprachen-Titel/Beschreibung & Suche
├── skills/grill-me/SKILL.md  # Antigravity-/grill-me-Interview-Spezifikation
├── cordis.patch.yml          # Cordis-Bundle-Deklaration
├── icon.svg                  # Minimalistisches 64×64-Linienicon
├── locale/                   # 8 DSH-UI-Sprachen (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # DSH-Plugin-Detailseiten und Vorschau-SVGs
├── test.mjs                  # Abhängigkeitsfreie Node-Tests
└── package.json              # DSH-Bundle-Metadaten
```

<details>
<summary>Registrierungsvertrag und 6 Phasen des Entscheidungsbaums anzeigen</summary>

| Kategorie | Kennung / Phase | Beschreibung |
| --- | --- | --- |
| **Skill** | `grill-me` | `source: 'bundled'`, `modelInvocable: true`, `userInvocable: true`, Seitenleisten-Vorschau für `SKILL.md` |
| **Befehl** | `/grill-me` | `definitionId: 'dsh-grill-me'`, `input: { hint: '[<plan, idea, or topic>]', attachments: true }` |
| **Phase 1** | Ziel & Nicht-Ziele | Problemstellung, Erfolgskriterien und klare Abgrenzungen |
| **Phase 2** | Nutzer & Kernabläufe | Akteure, Einstiegspunkte und End-to-End-Abläufe |
| **Phase 3** | Architektur & Daten | Modulzuständigkeiten, Schnittstellen und Persistenzgrenzen |
| **Phase 4** | Constraints & Trade-offs | Performance, Kompatibilität, Sicherheit und Prioritäten |
| **Phase 5** | Edge Cases & Fehlerfälle | Fehlerbehandlung, Fallbacks und Rollback-Sicherheit |
| **Phase 6** | Abnahme & Übergabe | Strukturierte Entscheidungszusammenfassung vor Implementierung oder `/plan` |

</details>
