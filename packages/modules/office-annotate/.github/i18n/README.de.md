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
  <a href="../../README.md">缁犫偓娴ｆ挷鑵戦弬?/a> 璺?  <a href="README.en.md">English</a> 璺?  <a href="README.ja.md">閺冦儲婀扮懢?/a> 璺?  <strong>Deutsch</strong> 璺?  <a href="README.es.md">Espa甯給l</a> 璺?  <a href="README.fr.md">Fran鑾絘is</a> 璺?  <a href="README.pt.md">Portugu閿歴</a> 璺?  <a href="README.ru.md">琚瑜嬭娉绘噲娉?/a>
</p>
</div>

Ein **Codex-inspiriertes Plugin f鐪塺 visuelle Bereichs-Annotationen und 鑴沶derungsanfragen** in **DeepSeek Harness (DSH)**. Es erg鐩瞡zt die offizielle Dokumentvorschau f鐪塺 **PDF, Word (`.doc`/`.docx`), PowerPoint (`.ppt`/`.pptx`) und Excel (`.xlsx`/`.xls`/`.csv`/`.tsv`)** um einen schwebenden Ausl鏋歴er (`Ctrl+Shift+X` / `閳?閳?X`), gestrichelte Mehrfach-Markierungen 鐪塨er mehrere Seiten, automatische HD-Ausschnitt-Screenshots, Textextraktion sowie Ein-Klick-鑴篵ergabe an den Chat-Eingabebereich oder den direkten Versand.

<p align="center">
  <img alt="dsh-office-annotate preview" src="../../docs/preview.svg" width="100%" />
</p>

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architektur

| Ebene | Komponenten | Aufgaben |
| --- | --- | --- |
| **Nicht-invasiver Mount** | `sidebar.right.tab.document.actions` + `ReactDOM.createPortal` | 鑴篵erlagert offizielle PDF-, Office- und Excel-Renderer ohne sie zu 鐪塨erschreiben; weicht nativen Zoom-Steuerelementen automatisch aus |
| **Normalisierte Seiten-Layer** | `SurfaceOverlay` + `normalizeSelectionRect` | Speichert Markierungen in `[0, 1]`-Koordinaten, sodass Rahmen, Pins und Popover beim Scrollen und Zoomen exakt verankert bleiben |
| **HD-Zuschnitt & Textextraktion** | `captureSurfaceCrop` + `extractTextInSelection` | Schneidet hochaufl鏋歴ende PNG-Bereiche vom `<canvas>` aus und extrahiert Text aus `[data-pdf-text]` oder Excel-Blatt/Formelleiste |
| **Nativer DSH-Versand** | `conversation.createDrafts` + `conversation.sendSession` | Einf鐪塯en in das Eingabefeld (inkl. Anhang-Vorschau) oder Direktversand mit automatischem Text-Fallback |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Installation & Nutzung

Direkt über npm installieren ([`@ddnoodles/dsh-office-annotate`](https://www.npmjs.com/package/@ddnoodles/dsh-office-annotate)):

```bash
# CLI / Web-Profil
dsh plugin --profile web add @ddnoodles/dsh-office-annotate

# Desktop-Profil (nach dem Beenden von Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-office-annotate
```

```bash
git clone https://github.com/DDNdles/dsh-office-annotate.git
cd dsh-office-annotate
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-office-annotate-0.1.4.tgz
```

鑴癴fne eine PDF-, Word-, PowerPoint- oder Excel-Datei in der rechten Seitenleiste, aktiviere **鑴沶derungen anfragen** (`Ctrl+Shift+X` / `閳?閳?X`), markiere eine oder mehrere Stellen (`Enter` zum Speichern, `Ctrl+Enter` zum sofortigen Senden) und w鐩瞙le **In Eingabe** oder **Senden (N)**. Lizenz: [MIT](../../LICENSE).
