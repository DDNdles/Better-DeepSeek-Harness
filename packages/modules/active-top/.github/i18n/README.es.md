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
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-active-top"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-active-top?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-active-top/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-active-top?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
</div>

Plugin para **DeepSeek Harness (DSH)** que **sube automáticamente al inicio de la barra lateral izquierda los proyectos con conversaciones activas y los propios chats activos**, sin arrastrar manualmente y con cero dependencias externas.

<p align="center">
  <img alt="Vista previa de dsh-active-top" src="../../docs/preview.svg" width="100%" />
</p>

## Aspectos clave

- **Proyectos activos arriba**: Usa la API nativa `workspaces.insertBefore` con movimientos mínimos (incluyendo carpetas padre en el modo `workspace-tree`).
- **Conversaciones activas primero**: Mantiene los chats en ejecución, pendientes de respuesta y el chat actual al principio tanto en modo Actualizado como Manual, sin alterar las marcas de tiempo.
- **Cero configuración y protección al arrastrar**: Sin página de ajustes adicional — funciona de inmediato manteniendo primero los chats fijados manualmente y pausando el reordenamiento al arrastrar.

## Instalación

Instala directamente desde npm ([`@ddnoodles/dsh-active-top`](https://www.npmjs.com/package/@ddnoodles/dsh-active-top)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-active-top

# Perfil Desktop (tras cerrar Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-active-top
```

```bash
git clone https://github.com/DDNdles/dsh-active-top.git
cd dsh-active-top
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-active-top-0.1.4.tgz
```

En Desktop, instala el archivo `.tgz` desde **Ajustes → Plugins → Instalar desde archivo**. Más detalles en [English README](README.en.md).
