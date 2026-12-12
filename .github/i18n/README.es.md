<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-office-annotate" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../client.js"><img alt="Pure Client UI" src="https://img.shields.io/badge/surface-client_UI-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-office-annotate"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-office-annotate?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-office-annotate/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-office-annotate?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
</p>
<p>
  <img alt="DeepSeek Harness" src="../assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>
<p>
  <a href="../../README.md">缁犫偓娴ｆ挷鑵戦弬?/a> 璺?  <a href="README.en.md">English</a> 璺?  <a href="README.ja.md">閺冦儲婀扮懢?/a> 璺?  <a href="README.de.md">Deutsch</a> 璺?  <strong>Espa甯給l</strong> 璺?  <a href="README.fr.md">Fran鑾絘is</a> 璺?  <a href="README.pt.md">Portugu閿歴</a> 璺?  <a href="README.ru.md">琚瑜嬭娉绘噲娉?/a>
</p>
</div>

Plugin de **anotaci璐竛 visual de regiones y solicitud de cambios estilo Codex** para **DeepSeek Harness (DSH)**. Se integra de forma no invasiva sobre el visor oficial de **PDF, Word (`.doc`/`.docx`), PowerPoint (`.ppt`/`.pptx`) y Excel (`.xlsx`/`.xls`/`.csv`/`.tsv`)**, permitiendo activar con `Ctrl+Shift+X` (`閳?閳?X`) el modo de selecci璐竛, dibujar m鐓tiples marcos discontinuos en distintas p璋ゞinas, capturar recortes PNG en alta resoluci璐竛 con texto extra閾哾o y enviarlos al editor o directamente a la conversaci璐竛.

<p align="center">
  <img alt="dsh-office-annotate preview" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Arquitectura

| Capa | Componentes | Responsabilidades |
| --- | --- | --- |
| **Montaje no invasivo** | `sidebar.right.tab.document.actions` + `ReactDOM.createPortal` | Se acopla al visor oficial sin reemplazar los renderizadores de PDF, Office o Excel y evita solaparse con los controles de zoom |
| **Regiones normalizadas** | `SurfaceOverlay` + `normalizeSelectionRect` | Coordenadas `[0, 1]` por p璋ゞina que mantienen los marcos, pines azules y globos perfectamente alineados al desplazarse o hacer zoom |
| **Recorte HD y extracci璐竛** | `captureSurfaceCrop` + `extractTextInSelection` | Recorta PNG en alta resoluci璐竛 desde el `<canvas>` y extrae texto de `[data-pdf-text]` o la hoja/celda activa en Excel |
| **Env閾唎 nativo a DSH** | `conversation.createDrafts` + `conversation.sendSession` | Inserci璐竛 en el compositor o env閾唎 directo con respaldo autom璋﹖ico a solo texto si el modelo rechaza im璋ゞenes |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Instalaci璐竛 y uso

Instala directamente desde npm ([`@ddnoodles/dsh-office-annotate`](https://www.npmjs.com/package/@ddnoodles/dsh-office-annotate)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-office-annotate

# Perfil Desktop (tras cerrar Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-office-annotate
```

```bash
git clone https://github.com/DDNdles/dsh-office-annotate.git
cd dsh-office-annotate
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-office-annotate-0.1.3.tgz
```

Abre un documento Office o PDF en el panel derecho, pulsa **Pedir cambios** (`Ctrl+Shift+X` / `閳?閳?X`), arrastra una o varias 璋﹔eas (`Enter` para guardar, `Ctrl+Enter` para enviar al instante) y elige **Al editor** o **Enviar (N)**. Licencia: [MIT](../../LICENSE).
