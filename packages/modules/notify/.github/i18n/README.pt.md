<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-notify" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/host/service.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="../../src/core/notifier.ts"><img alt="Native OS Alerts" src="https://img.shields.io/badge/notify-Windows_%7C_macOS_%7C_Linux-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-notify"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-notify?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-notify/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-notify?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="README.fr.md">Français</a> ·
  <strong>Português</strong> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

Plugin leve de **notificações na área de trabalho ao concluir tarefas para o DeepSeek Harness (DSH)**. Sempre que uma sessão principal conclui uma tarefa (`turn/end` com `reason.kind === "completed"`), o `dsh-notify` envia um alerta nativo do sistema operacional (Windows Toast / macOS `osascript` / Linux `notify-send`). Subagentes e turnos cancelados são ignorados automaticamente.

<p align="center">
  <img alt="Prévia de notificações de tarefas" src="../../docs/preview.svg" width="100%" />
</p>

## Instalação

Instale diretamente pelo npm ([`@ddnoodles/dsh-notify`](https://www.npmjs.com/package/@ddnoodles/dsh-notify)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-notify

# Perfil Desktop (após fechar o Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-notify
```

```bash
git clone https://github.com/DDNdles/dsh-notify.git
cd dsh-notify
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-notify-0.1.6.tgz
```

No cliente Desktop, selecione o pacote `.tgz` em **Configurações → Plugins → Instalar de arquivo** e reinicie.

## Destaques

- **Simples e pronto para uso**: Alerta apenas ao concluir tarefas principais com nome do projeto, trecho da resposta e duração.
- **Notificações nativas no host**: Funciona no CLI, Web e Desktop sem prompts de permissão do navegador ou alertas duplicados.
