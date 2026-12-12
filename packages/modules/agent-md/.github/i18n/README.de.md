<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-agent-md" src="../assets/hero-en.svg" width="100%" />
</picture>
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
</div>

Ein **nativer `AGENTS.md` / `CLAUDE.md`-Anweisungseditor** für **DeepSeek Harness (DSH)** direkt in **Einstellungen → Allgemein** (`settings.general.item`). Bearbeiten, erstellen und prüfen Sie globale (`~/.dsh/AGENTS.md`, `~/.agents/AGENTS.md`) sowie projektbezogene Anweisungsdateien (`AGENTS.md`, `CLAUDE.md`, `AGENTS.local.md`, `CLAUDE.local.md`) vollständig mit offiziellen `@deepseek-ai/dsh-client-ui-primitives`-Komponenten, 64-KB-Budgetanzeige, Konfliktschutz und atomarem Speichern.

<p align="center">
  <img alt="Preview" src="../../docs/preview.svg" width="100%" />
</p>

## Installation

Direkt über npm installieren ([`@ddnoodles/dsh-agent-md`](https://www.npmjs.com/package/@ddnoodles/dsh-agent-md)):

```bash
# CLI / Web-Profil
dsh plugin --profile web add @ddnoodles/dsh-agent-md

# Desktop-Profil (nach dem Beenden von Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-agent-md
```

```bash
git clone https://github.com/DDNdles/dsh-agent-md.git
cd dsh-agent-md
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-agent-md-0.1.3.tgz
```
