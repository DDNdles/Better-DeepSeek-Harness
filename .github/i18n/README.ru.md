<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-notify" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/host/service.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="../../src/core/notifier.ts"><img alt="Native OS Alerts" src="https://img.shields.io/badge/notify-Windows_%7C_macOS_%7C_Linux-3A7BE0?style=flat-square&labelColor=24292F" /></a>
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
  <a href="README.pt.md">Português</a> ·
  <strong>Русский</strong>
</p>
</div>

Лёгкий плагин **системных уведомлений о завершении задач для DeepSeek Harness (DSH)**. Как только основная сессия завершает ход (`turn/end` с `reason.kind === "completed"`), `dsh-notify` отправляет нативное уведомление ОС (Windows Toast / macOS `osascript` / Linux `notify-send`). Субагенты и отменённые ходы автоматически игнорируются, а в разделе **Настройки → Уведомления** доступны два переключателя и кнопка проверки.

<p align="center">
  <img alt="Предпросмотр уведомлений о задачах" src="../../docs/preview.svg" width="100%" />
</p>

## Установка

```bash
git clone https://github.com/DDNdles/dsh-notify.git
cd dsh-notify
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/dsh-notify-0.1.0.tgz
```

В Desktop-клиенте выберите `.tgz` в разделе **Настройки → Плагины → Установить из файла** и перезапустите приложение.

## Основные возможности

- **Простота и готовность из коробки**: Уведомляет только о завершённых основных задачах, показывая имя проекта, фрагмент ответа и время выполнения.
- **Нативные уведомления со стороны хоста**: Работает в CLI, Web и Desktop без запросов разрешений браузера и дубликатов.
- **Нативный UI DSH**: Использует официальные компоненты `@deepseek-ai/dsh-client-ui-primitives` (`Switch` и `Button`).
