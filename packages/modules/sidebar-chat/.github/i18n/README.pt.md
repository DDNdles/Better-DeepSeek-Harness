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
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <strong>Português</strong> ·
  <a href="README.ru.md">Русский</a>
</p>
<p>
  <a href="#visão-geral">01 Visão geral</a> &nbsp;&nbsp;
  <a href="#instalação-e-uso">02 Instalação</a> &nbsp;&nbsp;
  <a href="#protocolo-e-ponte">03 Protocolo</a> &nbsp;&nbsp;
  <a href="#integração-com-fluxos">04 Integração</a> &nbsp;&nbsp;
  <a href="#estrutura-do-repositório">05 Repositório</a> &nbsp;&nbsp;
</p>
</div>

**Um visualizador nativo e leve de conversas somente leitura na barra lateral direita para DeepSeek Harness (DSH).** Abre qualquer sessão ou histórico de subagente usando exatamente o mesmo renderizador do chat principal — preservando raciocínio, chamadas de ferramentas, diffs e Markdown — enquanto oculta automaticamente a caixa de entrada.

<p align="center">
  <img alt="Pré-visualização do Chat na barra lateral" src="../../docs/preview.svg" width="100%" />
</p>

> **Foco único**: Licenciado sob [MIT](../../LICENSE), com **zero dependências externas, zero estado no servidor e sem alterar o chat principal**. Funciona de forma independente ou como parceiro recomendado do [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Visão geral

| Critério | Transcrição simples | Chat principal | `dsh-sidebar-chat` |
| --- | --- | --- | --- |
| **Renderizador** | Lista de texto simples | Chat nativo DSH | **Chat nativo DSH 1:1** |
| **Ferramentas / Raciocínio / Diffs** | Parcial | Completo | **Completo** |
| **Caixa de entrada** | Nenhuma | Presente | **Oculta automaticamente (somente leitura)** |
| **Posição** | Sobreposição | Substitui a tela | **Aba dedicada na barra lateral direita** |

- Registra o protocolo `dsh-resource://sidebarchat/session/<sessionId>` e o tipo de aba `dshSidebarChat`.
- Retém automaticamente a referência da sessão (`sessions.retain`) enquanto a aba está aberta e a libera (`reference.release()`) ao fechar.
- Usa `mode=unknown` por padrão para suportar subagentes `continuable` e `one-shot` sem erro de modo.

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Instalação e uso

### Requisitos

| Dependência | Requisito | Notas |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Compatível com Web e Desktop |
| Dependências em runtime | Nenhuma | Módulo ESM puro de cliente |

Instale diretamente pelo npm ([`@ddnoodles/dsh-sidebar-chat`](https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-sidebar-chat

# Perfil Desktop (após fechar o Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-sidebar-chat
```

### Instalar o plugin

Baixe `ddnoodles-dsh-sidebar-chat-0.1.4.tgz` em [Releases](https://github.com/DDNdles/dsh-sidebar-chat/releases) ou empacote localmente:

```bash
git clone https://github.com/DDNdles/dsh-sidebar-chat.git
cd dsh-sidebar-chat
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Opção 1: Perfil CLI / Web**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-sidebar-chat-0.1.4.tgz
```

**Opção 2: Cliente Desktop**

Instale o `.tgz` em **Configurações → Plugins → Instalar de arquivo** ou pela CLI do Desktop e reinicie:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-sidebar-chat-0.1.4.tgz"
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Protocolo e ponte

Qualquer plugin cliente pode abrir uma aba somente leitura sem acoplamento:

### Opção 1: URI de recurso (`ctx.sidebarRight.openResource`)

```ts
const address =
  `dsh-resource://sidebarchat/session/${encodeURIComponent(sessionId)}` +
  `?parent=${encodeURIComponent(parentSessionId)}&mode=unknown&title=${encodeURIComponent(label)}`;

ctx.sidebarRight.openResource(address, {
  kind: 'dshSidebarChat',
  preferNewPane: false,
});
```

| Parâmetro | Obrigatório | Padrão | Descrição |
| --- | --- | --- | --- |
| `<sessionId>` | Sim | — | ID da sessão alvo (ou `childSessionId` do subagente) |
| `parent` | Não | — | ID da sessão pai `parentSessionId` para subagentes |
| `mode` | Não | `unknown` | Modo: `unknown` (detecção automática) / `continuable` / `one-shot` |
| `title` | Não | Título da sessão | Título personalizado da aba |

### Opção 2: Ponte global (`globalThis.__DSH_SIDEBAR_CHAT__`)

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

## Integração com fluxos

Funciona de forma integrada com [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow):

1. Ative **Fluxos dinâmicos** (`dsh-workflow`) e **Chat na barra lateral** (`dsh-sidebar-chat`).
2. Clique em qualquer subagente em um cartão, no dock ou na aba de detalhes.
3. Todo o histórico nativo do subagente abre instantaneamente na barra lateral direita sem caixa de entrada.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Estrutura do repositório

```text
dsh-sidebar-chat/
├── client.js                 # Núcleo cliente: sidebarchat://, aba lateral, chat nativo e ponte global
├── index.js                  # Shim de host Cordis para expor exports["./client"]
├── cordis.patch.yml          # Declaração do bundle Cordis
├── icon.svg                  # Ícone minimalista azul 64×64
├── locale/                   # 8 idiomas oficiais do DSH (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Documentação de detalhes e prévias SVG
├── test.mjs                  # Testes Node sem dependências
└── package.json              # Metadados do bundle DSH
```

Executar testes locais:

```bash
npm test
```
