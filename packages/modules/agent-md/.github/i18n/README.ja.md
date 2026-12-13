<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-agent-md" src="../assets/hero-en.svg" width="100%" />
</picture>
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

**DeepSeek Harness (DSH)** 向けの**ネイティブ `AGENTS.md` / `CLAUDE.md` 指示ファイルエディター**です。クライアントの **設定 → 一般** (`settings.general.item`) から、会話コンテキストに注入されるグローバル指示（`~/.dsh/AGENTS.md`、`~/.agents/AGENTS.md`）および各ワークスペースの指示ファイル（`AGENTS.md` / `CLAUDE.md` / `AGENTS.local.md` / `CLAUDE.local.md`）を直接作成・編集・ライブプレビューできます。

<p align="center">
  <img alt="Preview" src="../../docs/preview.svg" width="100%" />
</p>

## 主な特徴

- **「設定 → 一般」へネイティブ統合**：公式スロット `settings.general.item` に直接登録し、余計なサイドバー項目を増やさずに `~/.dsh/AGENTS.md` の状態とワークスペース指示数を表示します。
- **100% 公式 DSH UI プリミティブ**：`@deepseek-ai/dsh-client-ui-primitives` の `Modal`、`Menu`、`Pill`、`SegmentedControl`、`MarkdownText`、`PathLabel`、`Tag`、`Button`、`Tooltip`、`Toast`、`RiskConfirmation` を使用しています。
- **64 KB 予算監視と安全な書き込み**：DSH の 64 KB チェーン上限と重複排除ロジックに完全準拠し、SHA-256 楽観的ロックによる競合検知と一時ファイル経由のアトミック保存を備えています。

## ビルドとインストール

npm（[`@ddnoodles/dsh-agent-md`](https://www.npmjs.com/package/@ddnoodles/dsh-agent-md)）から直接インストールできます：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-agent-md

# Desktop クライアント（終了後に実行）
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
