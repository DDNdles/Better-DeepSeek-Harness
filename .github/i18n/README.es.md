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
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <strong>Español</strong> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
<p>
  <a href="#arquitectura">01 Arquitectura</a> &nbsp;&nbsp;
  <a href="#instalación-y-uso">02 Instalación</a> &nbsp;&nbsp;
  <a href="#capacidades-e-interacción">03 Capacidades</a> &nbsp;&nbsp;
  <a href="#integración-con-el-ecosistema">04 Integración</a> &nbsp;&nbsp;
  <a href="#estructura-del-repositorio">05 Repositorio</a>
</p>
</div>

**Lleva la entrevista interactiva de diseño `/grill-me` de Antigravity a DeepSeek Harness (DSH).** Registra exactamente una skill nativa (`grill-me`) y un comando slash (`/grill-me`)—y nada más. Antes de escribir código, el agente verifica los hechos directamente en el repositorio, recorre cada rama del árbol de decisiones con respuestas recomendadas y entrega un resumen estructurado de decisiones.

<p align="center">
  <img alt="Vista previa de dsh-grill-me" src="../../docs/preview.svg" width="100%" />
</p>

> **Alcance y créditos**: Deliberadamente minimalista—**cero dependencias externas, cero carga permanente en el prompt del sistema y solo dos registros (1 skill + 1 comando slash)**. No añade páginas laterales fijas ni altera turnos normales. Inspirado en `/grill-me` de Google Antigravity y el patrón `grill-me` de Matt Pocock; licencia [MIT](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Arquitectura

| Capa | Componentes | Responsabilidad |
| --- | --- | --- |
| **Entrada dual** | `index.js` (`inject = ['skills', 'commands']`) | Registra la skill `grill-me` y el comando `/grill-me` dentro de `ctx.effect(...)` con soporte de adjuntos y limpieza automática en HMR/descarga |
| **Especificación** | `skills/grill-me/SKILL.md` | Define las reglas de `/grill-me`: solo lectura durante la entrevista, verificación previa del repositorio, recorrido por árbol de decisiones, opciones `(Recommended)` y resumen final |
| **Inyección determinista** | Gesto `dsh-tool-skill` + respaldo | El handler envía un mensaje `user` estándar con prefijo `/grill-me` vía `agent.followup(...)`, dejando que DSH inyecte `<skill_content>` sin duplicación (con respaldo en línea sin `dsh-tool-skill`) |
| **Metadatos UI** | `icon.svg` + `locale/*.json` + `docs/` | Icono 64×64, 8 idiomas oficiales de DSH, páginas de detalle, vistas previas vectoriales y vista previa de `SKILL.md` en la barra lateral |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Instalación y uso

### Requisitos

| Dependencia | Requisito | Notas |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Compatible con CLI, Web, Desktop y ACP |
| Node.js | `>= 20.0.0` | Módulo Node ESM puro, sin paso de compilación |
| DSH `/plan` · [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) (opcional) | — | Resuelve decisiones primero con `/grill-me` y continúa con `/plan` o `/workflow` |

Instala directamente desde npm ([`@ddnoodles/dsh-grill-me`](https://www.npmjs.com/package/@ddnoodles/dsh-grill-me)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-grill-me

# Perfil Desktop (tras cerrar Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-grill-me
```

### Instalar el plugin

Descarga `ddnoodles-dsh-grill-me-0.1.6.tgz` desde [Releases](https://github.com/DDNdles/dsh-grill-me/releases) o empaqueta desde el código fuente:

```bash
git clone https://github.com/DDNdles/dsh-grill-me.git
cd dsh-grill-me
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Opción 1: Perfil CLI / Web**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-grill-me-0.1.6.tgz
```

**Opción 2: Cliente Desktop**

Instala el `.tgz` en **Configuración → Plugins → Instalar desde archivo**, o usa la CLI integrada y reinicia DeepSeek Harness:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-grill-me-0.1.6.tgz"
```

Tras reiniciar:
1. Comprueba en **Configuración → Plugins** que **Grill Me** (`dsh-grill-me`) está activo.
2. Escribe `/grill-me <plan o idea>` (con imágenes o archivos opcionales) o `/grill-me` sin argumentos:

```text
/grill-me Refactorizar el middleware de autenticación para soportar OIDC
/grill-me
/plan
/grill-me Diseñar un motor de sincronización offline-first para notas locales
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Capacidades e interacción

| Capacidad | Activación | Detalles |
| --- | --- | --- |
| **Comando `/grill-me`** | Menú `/` o escritura directa | Acepta `[<plan, idea, or topic>]` y adjuntos (`attachments: true`); sin argumentos retoma el tema actual de la conversación |
| **Skill nativa `grill-me`** | `<available_skills>` / modelo | El modelo puede invocarla automáticamente al pedirle en lenguaje natural que revise un plan |
| **Hechos vs. decisiones** | Herramientas de solo lectura primero | Consulta el código, configuración e historial git antes de preguntar al usuario |
| **Entrevista por ramas** | `ask_user_question` o texto breve | Avanza por Objetivo → Flujo → Arquitectura → Restricciones → Casos límite → Criterios de aceptación con opción `(Recommended)` |
| **Resumen de decisiones** | Al concluir o pedir detenerse | Nunca edita archivos durante la entrevista y entrega un resumen estructurado antes de implementar |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Integración con el ecosistema

- **Con `ask_user_question`**: Prioriza tarjetas interactivas con la opción recomendada primero; si no está disponible, usa texto plano conciso.
- **Con `/plan`**: Aclara primero todas las suposiciones ocultas con `/grill-me` antes de generar el plan con `/plan`.
- **Con [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)**: Define alcance y criterios con `/grill-me` y luego ejecuta en paralelo con `/workflow`.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Estructura del repositorio

```text
dsh-grill-me/
├── index.js                  # Entrada Cordis: registra la skill grill-me y el comando /grill-me
├── client.js                 # Decoración cliente: icono nativo en /, título/descripción en 8 idiomas y búsqueda
├── skills/grill-me/SKILL.md  # Especificación interactiva de /grill-me
├── cordis.patch.yml          # Declaración del bundle Cordis
├── icon.svg                  # Icono minimalista 64×64
├── locale/                   # 8 idiomas de interfaz DSH (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Documentación de detalle y vistas previas SVG
├── test.mjs                  # Pruebas Node sin dependencias
└── package.json              # Metadatos del bundle DSH
```

<details>
<summary>Ver contrato de registro y las 6 fases del árbol de decisiones</summary>

| Categoría | Identificador / Fase | Detalles |
| --- | --- | --- |
| **Skill** | `grill-me` | `source: 'bundled'`, `modelInvocable: true`, `userInvocable: true`, vista previa de `SKILL.md` |
| **Comando** | `/grill-me` | `definitionId: 'dsh-grill-me'`, `input: { hint: '[<plan, idea, or topic>]', attachments: true }` |
| **Fase 1** | Objetivo y exclusiones | Problema, criterios de éxito y límites fuera de alcance |
| **Fase 2** | Usuarios y flujos clave | Actores, puntos de entrada y recorridos principales |
| **Fase 3** | Arquitectura y datos | Responsabilidades, interfaces y persistencia |
| **Fase 4** | Restricciones y trade-offs | Rendimiento, compatibilidad, seguridad y prioridades |
| **Fase 5** | Casos límite y fallos | Manejo de errores, degradación y reversión segura |
| **Fase 6** | Aceptación y entrega | Resumen estructurado de decisiones antes de codificar o `/plan` |

</details>
