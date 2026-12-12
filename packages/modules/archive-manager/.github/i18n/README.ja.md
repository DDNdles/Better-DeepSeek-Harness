<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-archive-manager" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/client/settings.tsx"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="../../src/client/archives.ts"><img alt="Native Archives" src="https://img.shields.io/badge/archives-project_grouped-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-archive-manager?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-archive-manager/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-archive-manager?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
<p>
  <a href="#コアアーキテクチャ">01 アーキテクチャ</a> &nbsp;&nbsp;
  <a href="#インストールと使い方">02 インストール</a> &nbsp;&nbsp;
  <a href="#機能とインターフェース">03 機能と UI</a> &nbsp;&nbsp;
  <a href="#エコシステム連携">04 連携</a> &nbsp;&nbsp;
  <a href="#リポジトリ構成">05 構成</a>
</p>
</div>

**DeepSeek Harness (DSH)** 向けの**プロジェクト別アーカイブ管理・検索・復元プラグイン**です。ネイティブの「設定 → アーカイブ管理」でアーカイブ済み会話をワークスペース順に整理し、タイトル・セッション ID・プロジェクト名・パスで即座に検索、単体・検索結果・グループ単位で元のサイドバーへ復元できます。

<p align="center">
  <img alt="アーカイブ管理プレビュー" src="../../docs/preview.svg" width="100%" />
</p>

> **設計境界と帰属**：カスタムセッションイベントや独自ストレージを増やさず、左サイドバーの追加ページも作りません。すべてネイティブの「設定 → アーカイブ管理」に統合し、ホストのワークスペース状態と `remoteAccess` 権限チェックをそのまま再利用します。帰属詳細は [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) および [LICENSE](../../LICENSE) をご覧ください。

<img alt="01" src="../assets/route-01.svg" width="100%" />

## コアアーキテクチャ

| レイヤー | コンポーネント | 役割 |
| --- | --- | --- |
| **グルーピングと検索** | `src/client/archives.ts` | ネイティブワークスペース順の分類（同名異パスを分離、未所属は「未分類」）、`NFKC` 正規化マルチ語検索、重複排除・障害分離つき一括復元 |
| **ネイティブ設定 UI** | `src/client/settings.tsx` + `styles.ts` | `@deepseek-ai/dsh-client-ui-primitives` を再利用し、`useSyncExternalStore` でワークスペース・セッション・`remoteAccess` 権限をリアルタイム購読 |
| **スロット登録と多言語** | `src/client/index.tsx` + `locale/*.json` | `settings.section` / `settings.section.icon` へ登録し、8 言語バンドルとアンロード時の自動クリーンアップを提供 |
| **ホスト検出エントリ** | `src/host/index.ts` + `cordis.patch.yml` | DSH バンドルローダーがクライアント拡張を自動検出するための軽量エントリ |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## インストールと使い方

npm（[`@ddnoodles/dsh-archive-manager`](https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager)）から直接インストールできます：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-archive-manager

# Desktop クライアント（終了後に実行）
dsh plugin --profile desktop add @ddnoodles/dsh-archive-manager
```

```bash
git clone https://github.com/DDNdles/dsh-archive-manager.git
cd dsh-archive-manager
npm install
npm run verify
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-archive-manager-0.1.7.tgz
```

Desktop クライアントでは **設定 → プラグイン → ファイルからインストール** で `.tgz` を選択し、再起動後に **設定 → アーカイブ管理** を開いてください。

<img alt="03" src="../assets/route-03.svg" width="100%" />

## 機能とインターフェース

- **プロジェクト別グループ表示**：プロジェクト名・パス・件数を一覧表示し、同名異パスのプロジェクトも混在させません。
- **マルチフィールド検索と並び替え**：タイトル・ID・プロジェクト名・パスで絞り込み、「新しい順 / 古い順」で即座に並び替えます。
- **3 段階の原位置復元**：1 件復元、グループ全体復元、検索一致分のみ復元に対応し、元のプロジェクトとサイドバー順序を保持します。

<img alt="04" src="../assets/route-04.svg" width="100%" />

## エコシステム連携

DSH ネイティブのアーカイブ機能（プラグイン導入前の既存アーカイブを含む）および [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch) などの拡張プラグインと透過的に連携します。

<img alt="05" src="../assets/route-05.svg" width="100%" />

## リポジトリ構成

`src/client/`（設定 UI・グルーピング・検索・一括復元・スタイル）、`src/host/`（軽量ホストエントリ）、`locale/`（8 言語）、`docs/`（詳細ドキュメントと SVG プレビュー）、`scripts/`、`tests/`。
