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
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <strong>Français</strong> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

Un **éditeur natif `AGENTS.md` / `CLAUDE.md`** pour **DeepSeek Harness (DSH)** intégré directement dans **Paramètres → Général** (`settings.general.item`). Créez, modifiez et prévisualisez les instructions globales (`~/.dsh/AGENTS.md`, `~/.agents/AGENTS.md`) et par espace de travail (`AGENTS.md`, `CLAUDE.md`, `AGENTS.local.md`, `CLAUDE.local.md`) avec les composants natifs `@deepseek-ai/dsh-client-ui-primitives`, suivi du budget 64 Ko, protection contre les conflits et écriture atomique.

<p align="center">
  <img alt="Preview" src="../../docs/preview.svg" width="100%" />
</p>

## Installation

Installez directement depuis npm ([`@ddnoodles/dsh-agent-md`](https://www.npmjs.com/package/@ddnoodles/dsh-agent-md)) :

```bash
# Profil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-agent-md

# Profil Desktop (après avoir fermé Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-agent-md
```

```bash
git clone https://github.com/DDNdles/dsh-agent-md.git
cd dsh-agent-md
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-agent-md-0.1.4.tgz
```
