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
  <strong>Español</strong> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
<p>
  <a href="#arquitectura">01 Arquitectura</a> &nbsp;&nbsp;
  <a href="#instalación-y-uso">02 Instalación</a> &nbsp;&nbsp;
  <a href="#capacidades-e-interfaz">03 Capacidades</a> &nbsp;&nbsp;
  <a href="#integración">04 Integración</a> &nbsp;&nbsp;
  <a href="#estructura">05 Estructura</a>
</p>
</div>

**Gestor de archivos por proyecto para DeepSeek Harness (DSH).** Abre **Configuración → Gestión de archivos** para explorar conversaciones archivadas agrupadas por proyecto, buscarlas al instante por título, ID o ruta, ordenarlas y restaurar una conversación, los resultados filtrados o un grupo completo en su barra lateral original.

<p align="center">
  <img alt="Vista previa de gestión de archivos" src="../../docs/preview.svg" width="100%" />
</p>

> **Alcance y atribución**: Sin eventos personalizados de sesión, sin almacenamiento extra y sin páginas adicionales en la barra lateral; reutiliza directamente el estado nativo de espacios de trabajo y las comprobaciones de permisos `remoteAccess` de DSH. Consulta [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) y [LICENSE](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Arquitectura

| Capa | Componentes | Responsabilidad |
| --- | --- | --- |
| **Agrupación y búsqueda** | `src/client/archives.ts` | Agrupa archivos por proyecto nativo (separando proyectos con igual nombre y distinta ruta), filtra con normalización `NFKC` y restaura en lote con deduplicación |
| **Interfaz nativa** | `src/client/settings.tsx` + `styles.ts` | Reutiliza `@deepseek-ai/dsh-client-ui-primitives` y sincroniza espacios de trabajo, sesiones y permisos `remoteAccess` en tiempo real |
| **Slots e i18n** | `src/client/index.tsx` + `locale/*.json` | Registra `settings.section` e icono nativo, incluye 8 idiomas y limpia recursos automáticamente al desactivar el plugin |
| **Entrada de host** | `src/host/index.ts` + `cordis.patch.yml` | Entrada ligera para descubrimiento automático por el cargador de paquetes de DSH |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Instalación y uso

Instala directamente desde npm ([`@ddnoodles/dsh-archive-manager`](https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-archive-manager

# Perfil Desktop (tras cerrar Desktop)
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

En el cliente Desktop, instala el `.tgz` desde **Configuración → Plugins → Instalar desde archivo** y reinicia para abrir **Configuración → Gestión de archivos**.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Capacidades e interfaz

- **Agrupación por proyecto**: Muestra nombre, ruta y contador por proyecto; los chats sin proyecto aparecen en «Sin grupo».
- **Búsqueda multicampo y orden**: Filtra por título, ID, proyecto o ruta y alterna entre «Archivados más recientes» y «Archivados más antiguos».
- **3 alcances de restauración**: Restaura una fila, las coincidencias filtradas o el grupo entero conservando su proyecto y orden original.

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Integración

Funciona de forma transparente con el archivado nativo de DSH (incluidos archivos previos a la instalación) y plugins complementarios como [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch).

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Estructura

`src/client/` (interfaz de ajustes, agrupación, búsqueda, restauración y estilos), `src/host/` (entrada de host), `locale/` (8 idiomas), `docs/`, `scripts/`, `tests/`.
