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
  <strong>Español</strong> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

Un **editor nativo de `AGENTS.md` / `CLAUDE.md`** para **DeepSeek Harness (DSH)** integrado en **Ajustes → General** (`settings.general.item`). Permite editar y previsualizar las instrucciones globales (`~/.dsh/AGENTS.md`, `~/.agents/AGENTS.md`) y de cada espacio de trabajo (`AGENTS.md`, `CLAUDE.md`, `AGENTS.local.md`, `CLAUDE.local.md`) usando 100 % componentes nativos `@deepseek-ai/dsh-client-ui-primitives`, con control de presupuesto de 64 KB, detección de conflictos y escritura atómica.

<p align="center">
  <img alt="Preview" src="../../docs/preview.svg" width="100%" />
</p>

## Instalación

Instala directamente desde npm ([`@ddnoodles/dsh-agent-md`](https://www.npmjs.com/package/@ddnoodles/dsh-agent-md)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-agent-md

# Perfil Desktop (tras cerrar Desktop)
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
