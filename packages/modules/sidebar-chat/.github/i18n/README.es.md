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
  <strong>Español</strong> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
<p>
  <a href="#resumen">01 Resumen</a> &nbsp;&nbsp;
  <a href="#instalación-y-uso">02 Instalación</a> &nbsp;&nbsp;
  <a href="#protocolo-y-puente">03 Protocolo</a> &nbsp;&nbsp;
  <a href="#integración-con-flujos">04 Integración</a> &nbsp;&nbsp;
  <a href="#estructura-del-repositorio">05 Repositorio</a> &nbsp;&nbsp;
</p>
</div>

**Un visor nativo y ligero de conversaciones en modo solo lectura para la barra lateral derecha de DeepSeek Harness (DSH).** Abre cualquier sesión o subagente con el mismo renderizador nativo del chat principal —incluyendo razonamiento, llamadas a herramientas, diffs y Markdown— ocultando automáticamente el cuadro de entrada.

<p align="center">
  <img alt="Vista previa del Chat en barra lateral" src="../../docs/preview.svg" width="100%" />
</p>

> **Diseño de propósito único**: Bajo [licencia MIT](../../LICENSE), con **cero dependencias externas, cero estado en servidor y sin alterar el chat principal**. Funciona de forma independiente o como complemento recomendado de [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Resumen

| Aspecto | Panel de transcripción | Chat principal | `dsh-sidebar-chat` |
| --- | --- | --- | --- |
| **Renderizador** | Lista de texto simple | Chat nativo DSH | **Chat nativo DSH 1:1** |
| **Herramientas / Razonamiento / Diffs** | Parcial | Completo | **Completo** |
| **Cuadro de entrada** | Ninguno | Visible | **Oculto automáticamente (solo lectura)** |
| **Ubicación** | Superposición | Sustituye la vista | **Pestaña independiente en la barra derecha** |

- Registra el protocolo `dsh-resource://sidebarchat/session/<sessionId>` y el tipo de pestaña `dshSidebarChat`.
- Mantiene viva la referencia de sesión (`sessions.retain`) mientras la pestaña está abierta y la libera al instante (`reference.release()`) al cerrar.
- Usa `mode=unknown` por defecto para admitir subagentes `continuable` y `one-shot` sin errores de modo.

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Instalación y uso

### Requisitos

| Dependencia | Requisito | Notas |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Compatible con Web y Desktop |
| Dependencias en ejecución | Ninguna | Módulo ESM puro de cliente |

Instala directamente desde npm ([`@ddnoodles/dsh-sidebar-chat`](https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-sidebar-chat

# Perfil Desktop (tras cerrar Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-sidebar-chat
```

### Instalar el complemento

Descarga `ddnoodles-dsh-sidebar-chat-0.1.4.tgz` desde [Releases](https://github.com/DDNdles/dsh-sidebar-chat/releases) o empaquétalo localmente:

```bash
git clone https://github.com/DDNdles/dsh-sidebar-chat.git
cd dsh-sidebar-chat
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Opción 1: Perfil CLI / Web**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-sidebar-chat-0.1.4.tgz
```

**Opción 2: Cliente Desktop**

Instala el `.tgz` en **Ajustes → Complementos → Instalar desde archivo** o usa la CLI de Desktop y reinicia:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-sidebar-chat-0.1.4.tgz"
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Protocolo y puente

Cualquier plugin de cliente puede abrir una pestaña de solo lectura sin acoplamiento:

### Opción 1: URI de recurso (`ctx.sidebarRight.openResource`)

```ts
const address =
  `dsh-resource://sidebarchat/session/${encodeURIComponent(sessionId)}` +
  `?parent=${encodeURIComponent(parentSessionId)}&mode=unknown&title=${encodeURIComponent(label)}`;

ctx.sidebarRight.openResource(address, {
  kind: 'dshSidebarChat',
  preferNewPane: false,
});
```

| Parámetro | Obligatorio | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `<sessionId>` | Sí | — | ID de sesión destino (o `childSessionId` del subagente) |
| `parent` | No | — | ID de sesión padre `parentSessionId` si es subagente |
| `mode` | No | `unknown` | Modo: `unknown` (detección automática) / `continuable` / `one-shot` |
| `title` | No | Título de sesión | Título personalizado de la pestaña |

### Opción 2: Puente global (`globalThis.__DSH_SIDEBAR_CHAT__`)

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

## Integración con flujos

Se integra de forma nativa con [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow):

1. Activa **Flujos dinámicos** (`dsh-workflow`) y **Chat en barra lateral** (`dsh-sidebar-chat`).
2. Haz clic en cualquier subagente desde una tarjeta, la barra superior o el panel de detalles.
3. Su historial completo nativo se abrirá al instante en la barra lateral derecha sin cuadro de entrada.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Estructura del repositorio

```text
dsh-sidebar-chat/
├── client.js                 # Núcleo cliente: sidebarchat://, pestaña lateral, chat nativo y puente global
├── index.js                  # Shim de host Cordis para exponer exports["./client"]
├── cordis.patch.yml          # Declaración del paquete Cordis
├── icon.svg                  # Icono minimalista azul 64×64
├── locale/                   # 8 idiomas oficiales de DSH (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Documentación de detalle y vistas previas SVG
├── test.mjs                  # Pruebas Node sin dependencias
└── package.json              # Metadatos del paquete DSH
```

Ejecutar pruebas locales:

```bash
npm test
```
