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
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <strong>Português</strong> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

**Suíte tudo-em-um de plugins para DeepSeek Harness (DSH).** Reúne 21 plugins `dsh-*` independentes em um monorepo `pnpm` (preservando todo o histórico via `git subtree`), gerando um único pacote `.tgz` offline sem dependências externas em tempo de execução, com alternância a quente por módulo, isolamento de falhas via sub-fibers Cordis, detecção automática de conflitos com plugins legados e painel nativo (`@deepseek-ai/dsh-client-ui-primitives`).

<p align="center">
  <img alt="Prévia do painel Better DeepSeek Harness e dos 21 módulos" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Módulos e Instalação

- **Todos os 21/21 módulos ativos (v0.4.10)**: `model-hub`, `orchestrator`, `workflow` (carregamento sob demanda), `autocompact`, `toolsearch`, `sidebar-chat`, `side-question`, `turn-rail`, `followups`, `output-style`, `grill-me`, `office-annotate`, `active-top`, `archive-manager`, `session-import`, `share`, `notify`, `skill-manager`, `agent-md`, `usage`, `clean`

Instale diretamente pelo npm ([`better-deepseek-harness`](https://www.npmjs.com/package/better-deepseek-harness), com atualização automática em segundo plano):

```bash
# Perfil CLI / Web
dsh plugin --profile web add better-deepseek-harness

# Perfil Desktop (após fechar o Desktop)
dsh plugin --profile desktop add better-deepseek-harness
```

> **Instalação via GitHub**: A branch `main` é a raiz fonte do monorepo (sem `dsh.bundle`), causando erro `not-bundle` no DSH. Para instalar pelo GitHub, use a branch pré-compilada `dist` mantida pela CI (`github:DDNdles/Better-DeepSeek-Harness#dist`). O pacote npm `better-deepseek-harness` continua sendo o método recomendado para atualizações automáticas.

Ou compile e instale o arquivo `.tgz` a partir do código-fonte:

```bash
git clone https://github.com/DDNdles/Better-DeepSeek-Harness.git
cd Better-DeepSeek-Harness
pnpm install
pnpm run verify
dsh plugin --profile web add ./.tmp-install/pack/better-deepseek-harness-0.4.10.tgz
```

Documentação completa: [English README](README.en.md) · [简体中文 README](../../README.md).
