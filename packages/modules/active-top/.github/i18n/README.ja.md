<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-active-top" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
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

**DeepSeek Harness (DSH)** 向けの**アクティブなプロジェクトと会話を自動で最上位に並べ替えるプラグイン**です。実行中の会話、サブエージェント稼働、承認/質問待ち、現在開いているセッションをリアルタイムに検知し、該当プロジェクトと会話自体を左サイドバーの先頭へ自動配置します。

<p align="center">
  <img alt="dsh-active-top preview" src="../../docs/preview.svg" width="100%" />
</p>

## 主な機能

- **アクティブなプロジェクトを自動最上位表示**：DSH ネイティブの `workspaces.insertBefore` を使い、最小手数でアクティブなプロジェクトをサイドバー先頭へ移動（`workspace-tree` 階層表示でも親フォルダごと上位表示）。
- **アクティブな会話を自動先頭表示**：「更新順」「手動順」およびグループ/ツリー/フラット一覧のすべてでアクティブな会話を最上位に配置し、元の更新時刻は変更しません。
- **ゼロ設定＆ドラッグ保護**：余分な設定ページは追加せず、導入直後から自動で動作します。手動ピン留め会話を最優先で維持し、折りたたみ中プロジェクトを一度だけ自動展開、ドラッグ中は並べ替えを一時停止します。

## インストール

```bash
git clone https://github.com/DDNdles/dsh-active-top.git
cd dsh-active-top
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/dsh-active-top-0.1.3.tgz
```

Desktop クライアントでは **設定 → プラグイン → ファイルからインストール** から `.tgz` を選択して再起動してください。詳細は [English README](README.en.md) または [简体中文 README](../../README.md) をご参照ください。
