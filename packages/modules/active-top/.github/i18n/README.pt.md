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
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <strong>Português</strong> ·
  <a href="README.ru.md">Русский</a>
</p>
</div>

Plugin para **DeepSeek Harness (DSH)** que **move automaticamente para o topo da barra lateral esquerda os projetos com conversas ativas e as próprias conversas ativas**, sem arrastar manualmente e com zero dependências externas.

<p align="center">
  <img alt="Prévia dsh-active-top" src="../../docs/preview.svg" width="100%" />
</p>

## Destaques

- **Projetos ativos no topo**: Usa a API nativa `workspaces.insertBefore` com movimentos mínimos (incluindo pastas pai no modo `workspace-tree`).
- **Conversas ativas em primeiro lugar**: Mantém sessões em execução, aguardando ação e a conversa aberta no topo nos modos Atualizado e Manual, sem alterar timestamps reais.
- **Zero configuração e pausa ao arrastar**: Nenhuma aba extra de configurações — funciona imediatamente mantendo conversas fixadas no topo e pausando durante arraste manual.

## Instalação

```bash
git clone https://github.com/DDNdles/dsh-active-top.git
cd dsh-active-top
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/dsh-active-top-0.1.3.tgz
```

No Desktop, instale o `.tgz` em **Configurações → Plugins → Instalar de arquivo**. Documentação completa: [English README](README.en.md).
