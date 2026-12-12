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
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <strong>Português</strong> ·
  <a href="README.ru.md">Русский</a>
</p>
<p>
  <a href="#arquitetura">01 Arquitetura</a> &nbsp;&nbsp;
  <a href="#instalação-e-uso">02 Instalação</a> &nbsp;&nbsp;
  <a href="#recursos-e-interface">03 Recursos</a> &nbsp;&nbsp;
  <a href="#integração">04 Integração</a> &nbsp;&nbsp;
  <a href="#estrutura">05 Estrutura</a>
</p>
</div>

**Gerenciador de arquivos por projeto para DeepSeek Harness (DSH).** Abra **Configurações → Gerenciamento de arquivos** para navegar por conversas arquivadas agrupadas por projeto, buscar por título, ID ou caminho, ordenar cada grupo e restaurar uma conversa, os resultados filtrados ou o grupo inteiro de volta à barra lateral original.

<p align="center">
  <img alt="Prévia do gerenciamento de arquivos" src="../../docs/preview.svg" width="100%" />
</p>

> **Escopo e atribuição**: Zero eventos customizados de sessão, zero armazenamento extra e zero páginas adicionais na barra lateral; lê diretamente os workspaces nativos do DSH e aplica as permissões `remoteAccess`. Veja [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) e [LICENSE](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Arquitetura

| Camada | Componentes | Responsabilidade |
| --- | --- | --- |
| **Agrupamento e busca** | `src/client/archives.ts` | Agrupa arquivos pela ordem nativa de projetos, realiza busca multicampo com normalização `NFKC` e restauração em lote deduplicada |
| **Configurações nativas** | `src/client/settings.tsx` + `styles.ts` | Reutiliza `@deepseek-ai/dsh-client-ui-primitives` e acompanha workspaces, sessões e permissões `remoteAccess` em tempo real |
| **Slots e i18n** | `src/client/index.tsx` + `locale/*.json` | Registra `settings.section` e ícone, inclui 8 idiomas e remove estilos e slots automaticamente ao descarregar |
| **Entrada do host** | `src/host/index.ts` + `cordis.patch.yml` | Entrada leve para descoberta automática pelo carregador de bundles do DSH |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Instalação e uso

Instale diretamente pelo npm ([`@ddnoodles/dsh-archive-manager`](https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-archive-manager

# Perfil Desktop (após fechar o Desktop)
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

No cliente Desktop, selecione o `.tgz` em **Configurações → Plugins → Instalar de arquivo**, reinicie e abra **Configurações → Gerenciamento de arquivos**.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Recursos e interface

- **Navegação por projeto**: Exibe nome, caminho e contagem por projeto; conversas sem workspace ficam em «Sem grupo».
- **Busca e ordenação**: Filtra por título, ID, projeto ou caminho e alterna entre «Mais recentes» e «Mais antigos».
- **3 escopos de restauração**: Restaura uma conversa, os resultados filtrados ou o grupo inteiro preservando projeto e ordem originais.

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Integração

Funciona perfeitamente com o arquivamento nativo do DSH (incluindo arquivos anteriores à instalação) e plugins complementares como [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch).

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Estrutura

`src/client/` (UI de configurações, agrupamento, busca, restauração e estilos), `src/host/` (entrada do host), `locale/` (8 idiomas), `docs/`, `scripts/`, `tests/`.
