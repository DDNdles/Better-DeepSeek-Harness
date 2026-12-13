<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-grill-me" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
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
  <a href="#recursos-e-interação">03 Recursos</a> &nbsp;&nbsp;
  <a href="#integração-no-ecossistema">04 Integração</a> &nbsp;&nbsp;
  <a href="#estrutura-do-repositório">05 Repositório</a>
</p>
</div>

**Traz a entrevista interativa de design `/grill-me` do Antigravity para o DeepSeek Harness (DSH).** Registra exatamente uma skill nativa (`grill-me`) e um comando slash (`/grill-me`)—e nada além disso. Antes de escrever código, o agente verifica fatos diretamente no repositório, percorre cada ramo da árvore de decisões com respostas recomendadas e encerra com um resumo estruturado de decisões.

<p align="center">
  <img alt="Prévia do dsh-grill-me" src="../../docs/preview.svg" width="100%" />
</p>

> **Escopo e créditos**: Deliberadamente enxuto—**zero dependências externas, zero sobrecarga permanente no prompt de sistema e apenas dois registros (1 skill + 1 comando slash)**. Não cria páginas fixas na barra lateral nem interfere em conversas comuns. Inspirado no `/grill-me` do Google Antigravity e no padrão `grill-me` de Matt Pocock; licença [MIT](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Arquitetura

| Camada | Componentes | Responsabilidade |
| --- | --- | --- |
| **Entrada dupla** | `index.js` (`inject = ['skills', 'commands']`) | Registra a skill `grill-me` e o comando `/grill-me` em `ctx.effect(...)` com suporte a anexos e limpeza automática em HMR/descarregamento |
| **Especificação** | `skills/grill-me/SKILL.md` | Define as regras do `/grill-me`: somente leitura durante a entrevista, checagem prévia do código-fonte, árvore de decisões ramo a ramo, opções `(Recommended)` e resumo final |
| **Injeção determinística** | Gesto `dsh-tool-skill` + fallback | O handler envia uma mensagem `user` padrão com prefixo `/grill-me` via `agent.followup(...)`, deixando o DSH injetar `<skill_content>` sem duplicação (fallback em linha sem `dsh-tool-skill`) |
| **Metadados de UI** | `icon.svg` + `locale/*.json` + `docs/` | Ícone 64×64, 8 idiomas oficiais do DSH, páginas de detalhes, prévias vetoriais e visualização do `SKILL.md` na barra lateral |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Instalação e uso

### Requisitos

| Dependência | Requisito | Observações |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | Compatível com CLI, Web, Desktop e ACP |
| Node.js | `>= 20.0.0` | Módulo Node ESM puro, sem etapa de build |
| DSH `/plan` · [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) (opcional) | — | Resolva todas as decisões com `/grill-me` antes de seguir para `/plan` ou `/workflow` |

Instale diretamente pelo npm ([`@ddnoodles/dsh-grill-me`](https://www.npmjs.com/package/@ddnoodles/dsh-grill-me)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-grill-me

# Perfil Desktop (após fechar o Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-grill-me
```

### Instalar o plugin

Baixe `ddnoodles-dsh-grill-me-0.1.7.tgz` em [Releases](https://github.com/DDNdles/dsh-grill-me/releases) ou empacote a partir do código-fonte:

```bash
git clone https://github.com/DDNdles/dsh-grill-me.git
cd dsh-grill-me
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Opção 1: Perfil CLI / Web**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-grill-me-0.1.7.tgz
```

**Opção 2: Cliente Desktop**

Instale o `.tgz` em **Configurações → Plugins → Instalar de arquivo**, ou execute a CLI integrada e reinicie o DeepSeek Harness:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-grill-me-0.1.7.tgz"
```

Após reiniciar:
1. Confirme em **Configurações → Plugins** que **Grill Me** (`dsh-grill-me`) está ativo.
2. Digite `/grill-me <plano ou ideia>` (com imagens/arquivos opcionais) ou apenas `/grill-me`:

```text
/grill-me Refatorar o middleware de autenticação para suportar OIDC
/grill-me
/plan
/grill-me Projetar um motor de sincronização offline-first para notas locais
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Recursos e interação

| Recurso | Gatilho | Detalhes |
| --- | --- | --- |
| **Comando `/grill-me`** | Menu `/` ou digitação direta | Aceita `[<plan, idea, or topic>]` e anexos (`attachments: true`); sem argumento, retoma o assunto atual da conversa |
| **Skill nativa `grill-me`** | `<available_skills>` / modelo | Descoberta automaticamente pelo modelo quando você pede em linguagem natural para pressionar/validar um design |
| **Fatos vs. decisões** | Ferramentas somente leitura primeiro | Verifica código, configuração e histórico Git antes de perguntar ao usuário |
| **Entrevista por ramos** | `ask_user_question` ou texto conciso | Percorre Objetivo → Fluxos → Arquitetura → Restrições → Casos limite → Critérios de aceite com opção `(Recommended)` |
| **Resumo de decisões** | Árvore concluída ou pausa solicitada | Não edita arquivos durante a entrevista e apresenta um resumo estruturado antes da implementação |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Integração no ecossistema

- **Com `ask_user_question`**: Prioriza cartões interativos com a opção recomendada primeiro; na ausência da ferramenta, usa texto objetivo.
- **Com `/plan`**: Elimine premissas ocultas com `/grill-me` e passe o resumo pronto para `/plan`.
- **Com [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)**: Feche requisitos e critérios via `/grill-me` antes de orquestrar subagentes em paralelo com `/workflow`.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Estrutura do repositório

```text
dsh-grill-me/
├── index.js                  # Entrada Cordis: registra a skill grill-me e o comando /grill-me
├── client.js                 # Decoração cliente: ícone nativo no /, título/descrição em 8 idiomas e busca
├── skills/grill-me/SKILL.md  # Especificação interativa /grill-me
├── cordis.patch.yml          # Declaração do bundle Cordis
├── icon.svg                  # Ícone minimalista 64×64
├── locale/                   # 8 idiomas de interface DSH (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Documentação de detalhes e prévias SVG
├── test.mjs                  # Testes Node sem dependências
└── package.json              # Metadados do bundle DSH
```

<details>
<summary>Ver contrato de registro e as 6 etapas da árvore de decisões</summary>

| Categoria | Identificador / Etapa | Detalhes |
| --- | --- | --- |
| **Skill** | `grill-me` | `source: 'bundled'`, `modelInvocable: true`, `userInvocable: true`, prévia de `SKILL.md` |
| **Comando** | `/grill-me` | `definitionId: 'dsh-grill-me'`, `input: { hint: '[<plan, idea, or topic>]', attachments: true }` |
| **Etapa 1** | Objetivos e não-objetivos | Problema, critérios de sucesso e exclusões claras |
| **Etapa 2** | Usuários e fluxos centrais | Atores, pontos de entrada e jornadas principais |
| **Etapa 3** | Arquitetura e dados | Responsabilidades, interfaces e limites de persistência |
| **Etapa 4** | Restrições e trade-offs | Desempenho, compatibilidade, segurança e prioridades |
| **Etapa 5** | Casos limite e falhas | Tratamento de erros, fallbacks e rollback seguro |
| **Etapa 6** | Aceite e transição | Resumo estruturado de decisões antes de codar ou `/plan` |

</details>
