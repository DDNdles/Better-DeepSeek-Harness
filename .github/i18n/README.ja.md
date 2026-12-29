<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-style-memory" src="../assets/hero-en.svg" width="100%" />
</picture>

<p>
  <a href="https://github.com/DDNdles/dsh-style-memory/releases"><img alt="Version" src="https://img.shields.io/badge/version-v0.1.1-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <img alt="DeepSeek Harness" src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4-3A7BE0?style=flat-square&labelColor=24292F" />
  <img alt="Zero Runtime Deps" src="https://img.shields.io/badge/runtime%20deps-0-3A7BE0?style=flat-square&labelColor=24292F" />
  <a href="../../LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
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

**`dsh-style-memory`** は、OpenAI Codex の 2 段階オフライン記憶蒸留（Memories Phase 1 / Phase 2）と Write Like Me に着想を得た DeepSeek Harness（DSH 0.3 / 0.4）向けスタイル記憶プラグインです。追加 API キーなしで DSH 自身のモデル設定を再利用し、口癖トリガーや文体をローカルで自動学習して `< 8 KB` の軽量サマリーとして漸進開示します。

<p align="center">
  <img alt="Style Memory Preview" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="02 INSTALLATION" src="../assets/route-02.svg" width="100%" />

## インストール

```bash
dsh plugin add @ddnoodles/dsh-style-memory
```

詳細な設計と設定ガイドは [English README](README.en.md) または [简体中文 README](../../README.md) をご参照ください。
