<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-sidebar-chat" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../client.js"><img alt="Protocol sidebarchat://" src="https://img.shields.io/badge/protocol-sidebarchat%3A%2F%2F-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-sidebar-chat?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-sidebar-chat/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-sidebar-chat?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#概要">01 概要</a> &nbsp;&nbsp;
  <a href="#インストールと使い方">02 インストール</a> &nbsp;&nbsp;
  <a href="#プロトコルとブリッジ">03 プロトコル</a> &nbsp;&nbsp;
  <a href="#ワークフロー連携">04 連携</a> &nbsp;&nbsp;
  <a href="#リポジトリ構成">05 リポジトリ</a> &nbsp;&nbsp;
</p>
</div>

**DeepSeek Harness (DSH)** 向けの**軽量な右サイドバー専用ネイティブサイドバーチャット**です。メインチャットと完全に同一のネイティブレンダラーで任意のセッションやサブエージェントの履歴（思考過程・ツール呼び出し・Diff・Markdown）を開き、下部入力欄を自動非表示にして閲覧に集中できます。

<p align="center">
  <img alt="サイドバーチャット UI プレビュー" src="../../docs/preview.svg" width="100%" />
</p>

> **単一責務の設計**：[MIT License](../../LICENSE) で公開され、**外部依存ゼロ・バックエンド状態ゼロ・メイン会話への干渉ゼロ**です。単独で任意プラグインから利用できるほか、[`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) の推奨パートナーとして動作します。

<img alt="01" src="../assets/route-01.svg" width="100%" />

## 概要

| 比較軸 | 簡易トランスクリプト | メインチャット画面 | `dsh-sidebar-chat` |
| --- | --- | --- | --- |
| **描画エンジン** | 簡易テキスト一覧 | DSH ネイティブ UI | **1:1 DSH ネイティブ UI** |
| **ツール呼び出し・思考・Diff** | 一部のみ | 完全対応 | **完全対応** |
| **入力欄** | なし | あり（誤送信リスク） | **自動非表示（純粋な読み取り専用）** |
| **表示位置** | モーダル重ね表示 | メイン画面切替 | **右サイドバー独立タブで並列閲覧** |

- `dsh-resource://sidebarchat/session/<sessionId>` リソースプロトコルと `dshSidebarChat` 右サイドバータブ種別を登録します。
- タブ表示中は `sessions.retain(...)` でセッション参照を保持し、閉じた瞬間に `reference.release()` で即座に解放します。
- サブエージェント既定モードに `mode=unknown` を採用し、`continuable` と `one-shot` の双方をモード不一致エラーなく読み込みます。

<img alt="02" src="../assets/route-02.svg" width="100%" />

## インストールと使い方

### 動作要件

| 依存項目 | 要件 | 補足 |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Web・Desktop クライアント対応 |
| ランタイム依存 | なし | 純粋なクライアント ESM モジュール |

npm（[`@ddnoodles/dsh-sidebar-chat`](https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat)）から直接インストールできます：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-sidebar-chat

# Desktop クライアント（終了後に実行）
dsh plugin --profile desktop add @ddnoodles/dsh-sidebar-chat
```

### プラグインの導入

[Releases](https://github.com/DDNdles/dsh-sidebar-chat/releases) から `ddnoodles-dsh-sidebar-chat-0.1.4.tgz` を取得するか、ソースからパックします：

```bash
git clone https://github.com/DDNdles/dsh-sidebar-chat.git
cd dsh-sidebar-chat
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方法 1：CLI / Web プロファイル**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-sidebar-chat-0.1.4.tgz
```

**方法 2：Desktop クライアント**

**設定 → プラグイン → ファイルからインストール** で `.tgz` を選ぶか、同梱 CLI で追加して再起動します：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-sidebar-chat-0.1.4.tgz"
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## プロトコルとブリッジ

他プラグインからコンパイル時依存なしで以下の 2 通りで呼び出せます：

### 方法 1：リソース URI（`ctx.sidebarRight.openResource`）

```ts
const address =
  `dsh-resource://sidebarchat/session/${encodeURIComponent(sessionId)}` +
  `?parent=${encodeURIComponent(parentSessionId)}&mode=unknown&title=${encodeURIComponent(label)}`;

ctx.sidebarRight.openResource(address, {
  kind: 'dshSidebarChat',
  preferNewPane: false,
});
```

| パラメータ | 必須 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `<sessionId>` | はい | — | 対象セッション ID（またはサブエージェント `childSessionId`） |
| `parent` | いいえ | — | サブエージェントの場合は親セッション `parentSessionId` |
| `mode` | いいえ | `unknown` | サブエージェント種別：`unknown`（自動判定・推奨）/ `continuable` / `one-shot` |
| `title` | いいえ | セッション名 | 右サイドバータブのカスタムタイトル |

### 方法 2：グローバルブリッジ（`globalThis.__DSH_SIDEBAR_CHAT__`）

```ts
globalThis.__DSH_SIDEBAR_CHAT__?.openSession({
  sessionId,
  parentSessionId,
  title: label,
  mode: 'unknown',
  preferNewPane: false,
});
```

<img alt="04" src="../assets/route-04.svg" width="100%" />

## ワークフロー連携

[`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) とネイティブに連携します：

1. DSH で **動的ワークフロー**（`dsh-workflow`）と **サイドバーチャット**（`dsh-sidebar-chat`）の両方を有効化します。
2. チャットカード・入力欄ドック・実行詳細タブ内の任意のサブエージェントをクリックします。
3. プロンプト・思考・ツール呼び出し履歴が入力欄なしのネイティブ右サイドバータブで即座に開きます。

<img alt="05" src="../assets/route-05.svg" width="100%" />

## リポジトリ構成

```text
dsh-sidebar-chat/
├── client.js                 # クライアント本体：sidebarchat://・右タブ・ネイティブ会話スロット・ブリッジ
├── index.js                  # Cordis ホストエントリ（クライアント出力の検出用）
├── cordis.patch.yml          # Cordis バンドル定義
├── icon.svg                  # 64×64 極簡ラインアート青アイコン
├── locale/                   # DSH 公式 8 言語ロケール（zh / en / ja / de / es / fr / pt / ru）
├── docs/                     # プラグイン詳細ドキュメントとプレビュー SVG
├── test.mjs                  # 依存ゼロの Node 単体テスト
└── package.json              # DSH バンドルメタデータ
```

ローカルテストの実行：

```bash
npm test
```
