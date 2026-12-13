<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="Better-DeepSeek-Harness" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../packages/bundle/package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../packages/bundle/src/host/index.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="https://www.npmjs.com/package/better-deepseek-harness"><img alt="npm" src="https://img.shields.io/npm/v/better-deepseek-harness?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/Better-DeepSeek-Harness?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/DDNdles/Better-DeepSeek-Harness/ci.yml?branch=main&style=flat-square&labelColor=24292F&label=CI" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/actions/workflows/sync-upstream.yml"><img alt="Upstream Sync" src="https://img.shields.io/github/actions/workflow/status/DDNdles/Better-DeepSeek-Harness/sync-upstream.yml?branch=main&style=flat-square&labelColor=24292F&label=upstream%20sync" /></a>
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

**DeepSeek Harness (DSH)** 向けのオールインワンプラグインスイートです。21 個の独立した `dsh-*` プラグインを単一の `pnpm` Monorepo（`git subtree` で全コミット履歴を保持）へ統合し、**外部ランタイム依存ゼロの単一 `.tgz` オフラインパッケージ**として配布します。モジュールごとのホット切替、Cordis サブファイバー障害分離、既存の単体プラグインとの競合自動回避、および `@deepseek-ai/dsh-client-ui-primitives` ベースのコントロールセンター（設定 → Better DSH）を備えています。

<p align="center">
  <img alt="Better DeepSeek Harness コントロールセンターと 21 モジュール一覧プレビュー" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="01" src="../assets/route-01.svg" width="100%" />

## アーキテクチャとモジュール

- **全 21/21 モジュール統合完了（v0.4.10）**：`model-hub`、`orchestrator`、`workflow`（遅延読み込みチャンク）、`autocompact`、`toolsearch`、`sidebar-chat`、`side-question`、`turn-rail`、`followups`、`output-style`、`grill-me`、`office-annotate`、`active-top`、`archive-manager`、`session-import`、`share`、`notify`、`skill-manager`、`agent-md`、`usage`、`clean`

<img alt="02" src="../assets/route-02.svg" width="100%" />

## インストールと検証

npm（[`better-deepseek-harness`](https://www.npmjs.com/package/better-deepseek-harness)）から直接インストールできます（自動バックグラウンド更新対応）：

```bash
# CLI / Web profile
dsh plugin --profile web add better-deepseek-harness

# Desktop クライアント（終了後に実行）
dsh plugin --profile desktop add better-deepseek-harness
```

> **GitHub からインストールする場合**: `main` ブランチはモノレポのソースルート（`dsh.bundle` なし）のため、デフォルト URL をそのまま指定すると `not-bundle` エラーになります。GitHub 経由でインストールする場合は CI 自動更新のビルド済み `dist` ブランチ（`github:DDNdles/Better-DeepSeek-Harness#dist`）を指定してください。通常は上記の npm パッケージ `better-deepseek-harness` を推奨します。

またはソースからビルドして `.tgz` をインストールします：

```bash
git clone https://github.com/DDNdles/Better-DeepSeek-Harness.git
cd Better-DeepSeek-Harness
pnpm install
pnpm run verify
dsh plugin --profile web add ./.tmp-install/pack/better-deepseek-harness-0.4.10.tgz
```

詳細は [English README](README.en.md) または [简体中文 README](../../README.md) をご覧ください。
