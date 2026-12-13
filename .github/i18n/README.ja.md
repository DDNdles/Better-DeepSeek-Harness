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
  <strong>日本語</strong> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

**DeepSeek Harness (DSH)** 向けの軽量な**タスク完了デスクトップ通知プラグイン**です。メインセッションのタスクが完了（`turn/end`・`reason.kind === "completed"`）すると、OS ネイティブ通知（Windows Toast / macOS `osascript` / Linux `notify-send`）を即座に送信します。サブエージェントや中断されたターンは自動的に除外されます。

<p align="center">
  <img alt="タスク完了通知プレビュー" src="../../docs/preview.svg" width="100%" />
</p>

## インストールと使い方

npm（[`@ddnoodles/dsh-notify`](https://www.npmjs.com/package/@ddnoodles/dsh-notify)）から直接インストールできます：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-notify

# Desktop クライアント（終了後に実行）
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

Desktop クライアントでは **設定 → プラグイン → ファイルからインストール** で `ddnoodles-dsh-notify-0.1.6.tgz` を選択するか、CLI で `--profile desktop` に追加して再起動してください。

## 主な特徴

- **単一目的・設定不要**：メインセッションの完了時のみ通知し、作業ディレクトリ名・応答抜粋・所要時間を簡潔に表示します。
- **ホスト側ネイティブ通知**：CLI / Web / Desktop を問わずホストプロセスから 1 回だけ通知するため、ブラウザの権限ダイアログや重複通知が発生しません。
