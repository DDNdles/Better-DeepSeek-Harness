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
  <a href="README.pt.md">Português</a> ·
  <strong>Русский</strong>
</p>
</div>

**Нативный редактор `AGENTS.md` / `CLAUDE.md`** для **DeepSeek Harness (DSH)**, встроенный в **Настройки → Общие** (`settings.general.item`). Редактируйте и просматривайте глобальные (`~/.dsh/AGENTS.md`, `~/.agents/AGENTS.md`) и проектные файлы инструкций (`AGENTS.md`, `CLAUDE.md`, `AGENTS.local.md`, `CLAUDE.local.md`) на официальных компонентах `@deepseek-ai/dsh-client-ui-primitives` с контролем лимита 64 КБ, защитой от конфликтов и атомарной записью.

<p align="center">
  <img alt="Preview" src="../../docs/preview.svg" width="100%" />
</p>

## Установка

Установите напрямую из npm ([`@ddnoodles/dsh-agent-md`](https://www.npmjs.com/package/@ddnoodles/dsh-agent-md)):

```bash
# Профиль CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-agent-md

# Профиль Desktop (после закрытия Desktop)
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
