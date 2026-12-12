<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-grill-me" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../index.js"><img alt="Command /grill-me" src="https://img.shields.io/badge/command-%2Fgrill--me-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../skills/grill-me/SKILL.md"><img alt="Skill grill-me" src="https://img.shields.io/badge/skill-grill--me-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-grill-me"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-grill-me?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-grill-me/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-grill-me?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#アーキテクチャ">01 アーキテクチャ</a> &nbsp;&nbsp;
  <a href="#インストールと使い方">02 インストール</a> &nbsp;&nbsp;
  <a href="#機能と対話フロー">03 機能と対話</a> &nbsp;&nbsp;
  <a href="#エコシステム連携">04 連携</a> &nbsp;&nbsp;
  <a href="#リポジトリ構成">05 構成</a>
</p>
</div>

**DeepSeek Harness (DSH)** 向けの**対話型要件インタビュー（Grill Me）プラグイン**です。Antigravity の `/grill-me` ワークフローを DSH に導入し、ネイティブスキル（`grill-me`）とスラッシュコマンド（`/grill-me`）の 2 つだけを登録します。曖昧な前提のまま実装へ進まず、エージェントがコードベースの事実を自ら確認したうえで、決定ツリーの分岐ごとに推奨案付きの質問を重ね、合意後に構造化された決定サマリーを出力します。

<p align="center">
  <img alt="dsh-grill-me プレビュー" src="../../docs/preview.svg" width="100%" />
</p>

> **設計方針とクレジット**：外部依存ゼロ・常駐システムプロンプト汚染ゼロ・登録は 1 スキルと 1 スラッシュコマンドのみ。通常会話への干渉や不要なサイドバー画面の追加は行いません。Google Antigravity の `/grill-me` および Matt Pocock の `grill-me` スキル設計に着想を得ています。ライセンスは [MIT](../../LICENSE) です。

<img alt="01" src="../assets/route-01.svg" width="100%" />

## アーキテクチャ

| レイヤー | 主要コンポーネント | 役割 |
| --- | --- | --- |
| **2 入口登録** | `index.js`（`inject = ['skills', 'commands']`） | `ctx.effect(...)` 内で `grill-me` スキルと `/grill-me` コマンド（添付対応）を登録。アンロード/HMR 時に完全クリーンアップし、同名コマンド既存時は警告して安全回避 |
| **インタビュー仕様** | `skills/grill-me/SKILL.md` | 実装禁止（読み取り専用）・コードベース事実確認優先・決定ツリー順の質問・`(Recommended)` 推奨案提示・決定サマリー収束を定義 |
| **決定論的注入** | `dsh-tool-skill` ジェスチャー連携 + フォールバック | コマンド実行時に先頭 `/grill-me` 付きの標準 `user` メッセージを `agent.followup(...)` で送信し、DSH が `<skill_content>` を重複なく自動注入（`dsh-tool-skill` 不在時はインライン補完） |
| **メタデータ＆UI** | `icon.svg` + `locale/*.json` + `docs/` | 64×64 ラインアイコン・8 言語ロケール・詳細ドキュメント・ベクタープレビューを同梱。チャット内の `/grill-me` バッジから `SKILL.md` を右サイドバーでプレビュー可能 |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## インストールと使い方

### 動作要件

| 依存項目 | 要件 | 補足 |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | CLI・Web・Desktop・ACP に対応 |
| Node.js | `>= 20.0.0` | 純粋な Node ESM、外部依存ゼロ・ビルド不要 |
| DSH `/plan`・[`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)（任意） | — | `/grill-me` で方針を固めた後、そのまま `/plan` や `/workflow` へ引き継ぎ可能 |

npm（[`@ddnoodles/dsh-grill-me`](https://www.npmjs.com/package/@ddnoodles/dsh-grill-me)）から直接インストールできます：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-grill-me

# Desktop クライアント（終了後に実行）
dsh plugin --profile desktop add @ddnoodles/dsh-grill-me
```

### プラグインの導入

[Releases](https://github.com/DDNdles/dsh-grill-me/releases) から `ddnoodles-dsh-grill-me-0.1.6.tgz` をダウンロードするか、ソースからパッケージ化します：

```bash
git clone https://github.com/DDNdles/dsh-grill-me.git
cd dsh-grill-me
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方法 1：CLI / Web プロファイル**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-grill-me-0.1.6.tgz
```

**方法 2：Desktop クライアント**

**設定 → プラグイン → ファイルからインストール** で `.tgz` を選択するか、同梱 CLI で導入して再起動します：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-grill-me-0.1.6.tgz"
```

再起動後：
1. **設定 → プラグイン** で **Grill Me（設計インタビュー）**（`dsh-grill-me`）が有効になっていることを確認します。
2. 会話で `/grill-me <計画やアイデア>`（画像・ファイル添付可）または引数なしの `/grill-me` を入力します：

```text
/grill-me 認証ミドルウェアを OIDC トークン検証に対応させるリファクタリング
/grill-me
/plan
/grill-me オフライン対応ローカルノート同期エンジンの設計
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## 機能と対話フロー

| 機能 / 接点 | 起動方法 | 詳細 |
| --- | --- | --- |
| **スラッシュコマンド `/grill-me`** | `/` メニューまたは直接入力 | `[<plan, idea, or topic>]` と添付ファイル（`attachments: true`）に対応。引数なしの場合は現在の会話トピックをそのまま深掘り |
| **ネイティブスキル `grill-me`** | `<available_skills>` / モデル自動呼出 | スラッシュコマンドを使わず自然言語で「この設計を詰めて」と頼んでも、モデルが `skill` ツールで自動読み込み |
| **事実確認と意思決定の分離** | 読み取り専用ツール優先 | リポジトリ・設定・Git 履歴で分かる事実は先に調べ、人間にしか決められない判断だけを質問 |
| **決定ツリー順次インタビュー** | `ask_user_question` または簡潔テキスト | 目的 → 利用フロー → 設計 → 制約 → 例外 → 受入基準の順で 1 問ずつ（最大 2–3 問）推奨案付きで進行 |
| **構造化決定サマリー** | 全分岐完了または中断指示 | インタビュー中はファイル変更を禁止し、完了時に目的・確認済み事実・合意決定・制約・受入基準を整理して提示 |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## エコシステム連携

- **DSH `ask_user_question` との連携**：利用可能なセッションでは選択肢カード（推奨案を先頭配置）を優先使用し、非対応環境では簡潔なテキスト質問に自動フォールバックします。
- **DSH `/plan` との連携**：`/grill-me` で隠れた前提をすべて洗い出してから `/plan` で実装計画を作成できます。
- **[`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) との連携**：要件と受入基準を `/grill-me` で確定させた後、`/workflow` で複数サブエージェントに並列実行を委譲できます。

<img alt="05" src="../assets/route-05.svg" width="100%" />

## リポジトリ構成

```text
dsh-grill-me/
├── index.js                  # Cordis ホストエントリ：grill-me スキルと /grill-me コマンドを登録
├── client.js                 # クライアント装飾：/ メニューのネイティブアイコン・8 言語タイトル/説明・曖昧検索
├── skills/grill-me/SKILL.md  # Antigravity /grill-me 対話インタビュー仕様
├── cordis.patch.yml          # Cordis バンドル宣言
├── icon.svg                  # 64×64 ラインアイコン
├── locale/                   # DSH 公式 8 言語ロケール（zh / en / ja / de / es / fr / pt / ru）
├── docs/                     # プラグイン詳細ドキュメント＆プレビュー SVG
├── test.mjs                  # ゼロ依存 Node テスト
└── package.json              # DSH バンドルメタデータ
```

<details>
<summary>登録コントラクトと決定ツリー 6 段階を表示</summary>

| 区分 | 識別子 / 段階 | 内容 |
| --- | --- | --- |
| **登録スキル** | `grill-me` | `source: 'bundled'`、`modelInvocable: true`、`userInvocable: true`、`SKILL.md` プレビュー対応 |
| **登録コマンド** | `/grill-me` | `definitionId: 'dsh-grill-me'`、`input: { hint: '[<plan, idea, or topic>]', attachments: true }` |
| **Stage 1** | 目的と非目的 | 課題定義・成功基準・対象外範囲の明確化 |
| **Stage 2** | 利用者と主要フロー | アクター・入口・主要操作経路の合意 |
| **Stage 3** | アーキテクチャとデータ境界 | 責務分割・インターフェース・永続化境界 |
| **Stage 4** | 制約とトレードオフ | 性能・互換性・セキュリティ・優先度 |
| **Stage 5** | 例外と障害モード | エラー処理・フォールバック・ロールバック安全性 |
| **Stage 6** | 受入基準と引き継ぎ | 決定サマリー出力後、承認を得て実装または `/plan` へ |

</details>
