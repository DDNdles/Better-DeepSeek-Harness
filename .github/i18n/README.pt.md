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
  <a href="README.fr.md">Français</a> ·
  <strong>Português</strong> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

Um **editor nativo de `AGENTS.md` / `CLAUDE.md`** para **DeepSeek Harness (DSH)** integrado em **Configurações → Geral** (`settings.general.item`). Edite e pré-visualize instruções globais (`~/.dsh/AGENTS.md`, `~/.agents/AGENTS.md`) e por workspace (`AGENTS.md`, `CLAUDE.md`, `AGENTS.local.md`, `CLAUDE.local.md`) usando 100% primitivos nativos `@deepseek-ai/dsh-client-ui-primitives`, orçamento de 64 KB, proteção contra conflitos e gravação atômica.

<p align="center">
  <img alt="Preview" src="../../docs/preview.svg" width="100%" />
</p>

## Instalação

Instale diretamente pelo npm ([`@ddnoodles/dsh-agent-md`](https://www.npmjs.com/package/@ddnoodles/dsh-agent-md)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-agent-md

# Perfil Desktop (após fechar o Desktop)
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
