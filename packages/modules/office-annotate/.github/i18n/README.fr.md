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
  <a href="../../README.md">缁犫偓娴ｆ挷鑵戦弬?/a> 璺?  <a href="README.en.md">English</a> 璺?  <a href="README.ja.md">閺冦儲婀扮懢?/a> 璺?  <a href="README.de.md">Deutsch</a> 璺?  <a href="README.es.md">Espa甯給l</a> 璺?  <strong>Fran鑾絘is</strong> 璺?  <a href="README.pt.md">Portugu閿歴</a> 璺?  <a href="README.ru.md">琚瑜嬭娉绘噲娉?/a>
</p>
</div>

Un plugin d閳?*annotation visuelle par zone et de demande de modifications fa鑾給n Codex** pour **DeepSeek Harness (DSH)**. Superpos鑼?sans intrusion 鑴?l閳ユ獌per鑾絬 officiel des documents **PDF, Word (`.doc`/`.docx`), PowerPoint (`.ppt`/`.pptx`) et Excel (`.xlsx`/`.xls`/`.csv`/`.tsv`)**, il permet d閳ユ獌ctiver le mode s鑼卨ection (`Ctrl+Shift+X` / `閳?閳?X`), d閳ユ獔ncadrer une ou plusieurs zones sur plusieurs pages, de capturer automatiquement des extraits PNG haute r鑼卻olution et le texte contenu, puis d閳ユ獙ns鑼卹er dans le champ de saisie ou d閳ユ獔nvoyer directement dans la conversation.

<p align="center">
  <img alt="dsh-office-annotate preview" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Couche | Composants | R涔坙e |
| --- | --- | --- |
| **Int鑼単ration non intrusive** | `sidebar.right.tab.document.actions` + `ReactDOM.createPortal` | S閳ユ獌ttache aux aper鑾絬s officiels PDF / Office / Excel sans remplacer les moteurs de rendu et 鑼卾ite la barre de zoom |
| **Zones multi-pages normalis鑼卐s** | `SurfaceOverlay` + `normalizeSelectionRect` | Coordonn鑼卐s `[0, 1]` par page garantissant l閳ユ獌ncrage exact des cadres bleus, 鑼卲ingles et bulles au d鑼協ilement comme au zoom |
| **Capture HD & extraction** | `captureSurfaceCrop` + `extractTextInSelection` | D鑼卌oupe PNG haute d鑼協inition depuis le `<canvas>` et lecture du texte depuis `[data-pdf-text]` ou la feuille Excel active |
| **Envoi natif DSH** | `conversation.createDrafts` + `conversation.sendSession` | Insertion dans le compositeur ou envoi direct avec repli automatique en texte structur鑼?si le mod鐚玪e refuse les images |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation et utilisation

Installez directement depuis npm ([`@ddnoodles/dsh-office-annotate`](https://www.npmjs.com/package/@ddnoodles/dsh-office-annotate)) :

```bash
# Profil CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-office-annotate

# Profil Desktop (après avoir fermé Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-office-annotate
```

```bash
git clone https://github.com/DDNdles/dsh-office-annotate.git
cd dsh-office-annotate
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-office-annotate-0.1.3.tgz
```

Ouvrez un document PDF ou Office dans le panneau droit, cliquez sur **Demander des modifications** (`Ctrl+Shift+X` / `閳?閳?X`), tracez vos zones (`Entr鑼卐` pour enregistrer, `Ctrl+Entr鑼卐` pour envoyer imm鑼卍iatement) puis choisissez **Ins鑼卹er** ou **Envoyer (N)**. Licence : [MIT](../../LICENSE).
