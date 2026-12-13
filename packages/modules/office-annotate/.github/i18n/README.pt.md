<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-office-annotate" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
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
  <a href="../../README.md">缁犫偓娴ｆ挷鑵戦弬?/a> 璺?  <a href="README.en.md">English</a> 璺?  <a href="README.ja.md">閺冦儲婀扮懢?/a> 璺?  <a href="README.de.md">Deutsch</a> 璺?  <a href="README.es.md">Espa甯給l</a> 璺?  <a href="README.fr.md">Fran鑾絘is</a> 璺?  <strong>Portugu閿歴</strong> 璺?  <a href="README.ru.md">琚瑜嬭娉绘噲娉?/a>
</p>
</div>

Um plugin de **anota鑾借尗o visual por regi鑼玱 e pedidos de altera鑾借尗o no estilo Codex** para o **DeepSeek Harness (DSH)**. Integrado de forma n鑼玱 invasiva sobre o visualizador oficial de **PDF, Word (`.doc`/`.docx`), PowerPoint (`.ppt`/`.pptx`) e Excel (`.xlsx`/`.xls`/`.csv`/`.tsv`)**, permite acionar o modo de sele鑾借尗o (`Ctrl+Shift+X` / `閳?閳?X`), marcar m鐓tiplas regi鐜玡s entre p璋ゞinas, capturar recortes PNG em alta resolu鑾借尗o junto com o texto extra閾哾o e preencher o compositor ou enviar diretamente para a conversa.

<p align="center">
  <img alt="dsh-office-annotate preview" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Arquitetura

| Camada | Componentes | Responsabilidades |
| --- | --- | --- |
| **Montagem n鑼玱 invasiva** | `sidebar.right.tab.document.actions` + `ReactDOM.createPortal` | Atua sobre os renderizadores oficiais de PDF, Office e Excel sem substitu閾?los e evita sobrepor os controles de zoom |
| **Camada multi-p璋ゞina** | `SurfaceOverlay` + `normalizeSelectionRect` | Coordenadas normalizadas `[0, 1]` que mant閿歮 caixas tracejadas, pinos e chips alinhados durante rolagem e zoom |
| **Recorte HD e texto** | `captureSurfaceCrop` + `extractTextInSelection` | Recorta PNG em alta resolu鑾借尗o do `<canvas>` e extrai texto de `[data-pdf-text]` ou da planilha/c鑼卨ula ativa no Excel |
| **Entrega nativa no DSH** | `conversation.createDrafts` + `conversation.sendSession` | Preenche o compositor ou envia diretamente com fallback autom璋﹖ico para texto estruturado caso o modelo recuse imagens |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Instala鑾借尗o e uso

Instale diretamente pelo npm ([`@ddnoodles/dsh-office-annotate`](https://www.npmjs.com/package/@ddnoodles/dsh-office-annotate)):

```bash
# Perfil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-office-annotate

# Perfil Desktop (após fechar o Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-office-annotate
```

```bash
git clone https://github.com/DDNdles/dsh-office-annotate.git
cd dsh-office-annotate
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-office-annotate-0.1.4.tgz
```

Abra um arquivo Office ou PDF na barra lateral direita, clique em **Pedir altera鑾界帿es** (`Ctrl+Shift+X` / `閳?閳?X`), arraste uma ou mais 璋﹔eas (`Enter` para salvar, `Ctrl+Enter` para enviar na hora) e escolha **No campo** ou **Enviar (N)**. Licen鑾絘: [MIT](../../LICENSE).
