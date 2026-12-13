<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-office-annotate" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="client.js"><img alt="Pure Client UI" src="https://img.shields.io/badge/surface-client_UI-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-office-annotate"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-office-annotate?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-office-annotate/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-office-annotate?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
</p>
<p>
  <img alt="DeepSeek Harness" src=".github/assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>
<p>
  <strong>简体中文</strong> ·
  <a href=".github/i18n/README.en.md">English</a> ·
  <a href=".github/i18n/README.ja.md">日本語</a> ·
  <a href=".github/i18n/README.de.md">Deutsch</a> ·
  <a href=".github/i18n/README.es.md">Español</a> ·
  <a href=".github/i18n/README.fr.md">Français</a> ·
  <a href=".github/i18n/README.pt.md">Português</a> ·
  <a href=".github/i18n/README.ru.md">Русский</a>
</p>
<p>
  <a href="#核心架构">01 核心架构</a> &nbsp;&nbsp;
  <a href="#安装与使用">02 安装与使用</a> &nbsp;&nbsp;
  <a href="#能力与界面">03 能力与界面</a> &nbsp;&nbsp;
  <a href="#生态联动">04 生态联动</a> &nbsp;&nbsp;
  <a href="#仓库结构">05 仓库结构</a>
</p>
</div>

面向 **DeepSeek Harness (DSH)** 的 **Codex 风格办公文档框选批注插件**。直接挂载在官方右侧边栏文档预览器之上，在预览 **PDF、Word（`.doc`/`.docx`）、PPT（`.ppt`/`.pptx`）与 Excel（`.xlsx`/`.xls`/`.csv`/`.tsv`）** 时，可通过悬浮胶囊或 `Ctrl+Shift+X` 进入框选模式，像 Codex 一样在任意页拖拽一个或多个虚线选区并写下修改意见，自动截取高清选区图、提取框内准确文本与页码坐标，一键填入输入框或直接发送至当前对话。

<p align="center">
  <img alt="文档框选批注交互预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界与原则**：插件坚持无侵入、零开销原则——**零外部依赖、无需构建步骤、不覆盖官方文档渲染器、不注入额外系统提示词（零 KV Cache 影响）**。当视觉模型可用时自动附带高清局部 PNG 截图；若当前模型不支持图片输入，自动无缝回退为带文件路径、页码/工作表坐标与选区引用文本的结构化提示。卸载或停用即干净回收全部 Portal、监听器与样式表；完整许可见 [LICENSE](LICENSE)。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

| 层级 | 核心组件 | 职责说明 |
| --- | --- | --- |
| **预览器无侵入挂载** | `sidebar.right.tab.document.actions` + `ReactDOM.createPortal` | 注入轻量顶部开关按钮，并自动感知 `[data-textpreview-content]`、`[data-pdf-page]` 与 `[data-excel-preview]` 渲染层；不替换任何官方 PDF / LibreOffice / FortuneSheet 渲染器，且智能避让原生底部缩放控件 |
| **归一化跨页选区层** | `SurfaceOverlay` + `normalizeSelectionRect` | 在每一页 `[data-document-zoom-surface]` 上以 `[0, 1]` 归一化坐标渲染蓝色虚线框、水滴形批注徽章、折叠文字气泡与悬浮输入弹窗，滚动与缩放始终像素级贴合原文档位置 |
| **高清裁图与文本提取** | `captureSurfaceCrop` + `extractTextInSelection` + `assembleExtractedLines` | 从渲染 `<canvas>` 按原生高分像素裁剪选区 PNG 局部图，同时按面积交叠从 `[data-pdf-text]` 文本层重组中英文阅读顺序摘录（Excel 则提取活动工作表名、单元格引用与公式栏内容） |
| **DSH 原生会话投递** | `conversation.createDrafts` + `input.addAttachments` + `conversation.sendSession` | 支持「填入输入框」（保留已有草稿并把高清截图加入原生附件栏）与「直接发送」（等待上传就绪后带图发送，拒图时自动降级纯文本坐标发送）；原生注册 `Ctrl+Shift+X` / `⌘+⇧+X` 快捷键 |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | 兼容官方 Web 与 Desktop 内置 PDF / Office / Excel 预览器 |
| Node.js | `>= 24.0.0` | 纯 ESM 客户端插件，零外部依赖、无需构建 |
| 官方 `present` 与 `office-kit`（已内置） | — | 点击对话中模型 `present` 交付的 Office/PDF 卡片即可直接侧栏预览并框选返修 |

### 安装插件

已发布至 npm（[`@ddnoodles/dsh-office-annotate`](https://www.npmjs.com/package/@ddnoodles/dsh-office-annotate)），推荐直接一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-office-annotate

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-office-annotate
```

可直接从 [Releases](https://github.com/DDNdles/dsh-office-annotate/releases) 下载最新 `ddnoodles-dsh-office-annotate-0.1.4.tgz`，或从源码自行打包：

```bash
git clone https://github.com/DDNdles/dsh-office-annotate.git
cd dsh-office-annotate
npm run verify
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-office-annotate-0.1.4.tgz
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `.tgz` 包，或在客户端退出后使用内置 CLI 安装并重启：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-office-annotate-0.1.4.tgz"
```

### 使用流程

1. 在右侧边栏打开任意 **PDF、Word（`.doc`/`.docx`）、PPT（`.ppt`/`.pptx`）或 Excel（`.xlsx`/`.xls`/`.csv`/`.tsv`）** 预览。
2. 点击预览底部的 **`框选提要求 · Ctrl Shift X`** 悬浮胶囊（或按 `Ctrl+Shift+X` / macOS `⌘+⇧+X`，或点击右上角工具栏图标）进入选区模式，底部切换为可自由拖动的深色选区控制条。
3. 在任意页面拖拽绘制蓝色虚线框，在弹出的白色圆角输入框中写下修改要求或提问：
   - 按 **`Enter`**（或点击蓝色 `✓`）：保存该选区批注为折叠气泡，可继续在同一页或翻页框选更多区域；
   - 按 **`Ctrl+Enter` / `⌘+Enter`**：保存当前批注并**一步直接发送**给当前对话；
   - 点击任意蓝色水滴徽章或气泡可随时重新编辑或删除。
4. 在底部深色控制条选择 **`填入输入框`**（继续补充整体说明后发送）或 **`发送 (N)`**（直接发出）；点击相机图标可按需开关高清选区截图附件，点击 **`取消`** 或按 **`Esc`** 退出。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 能力与界面

| 界面 / 能力 | 位置 | 特性说明 |
| --- | --- | --- |
| **Codex 风格悬浮胶囊** | 预览区底部居中 | 待机时显示 `框选提要求 · Ctrl Shift X`，有已存批注时带计数徽章；原生缩放条出现时自动平滑上移防遮挡 |
| **可拖动深色选区条** | 预览区底部（支持拖拽） | 左侧六点把手可自由拖动定位，集成截图开关、`填入输入框`、`发送 (N)` 与 `取消` 控件 |
| **跨页多选区虚线框与水滴徽章** | 各 PDF / Office 页面及表格层 | 蓝色虚线框 + 右上角水滴形序号徽章 + 折叠评论气泡，缩放与滚动始终精准锚定原位置 |
| **智能防遮挡输入弹窗** | 选区框上方/下方 | 靠近页顶自动向下翻转、靠左右边界自动对齐，内含选区缩略图与删除按钮，正确拦截 `Esc` 不误关文件树 |
| **高清局部截图 + 极简批注气泡** | 自动裁图 + 对话消息气泡 | Canvas 原生高分裁图自动保留上下文留白与蓝色选区边框；发出的消息在对话流中折叠为清爽的 `N 条批注` 胶囊，悬停或点击展开完整批注列表与选区缩略图，无图或纯文本模型自动降级附带 `> 引用文本` |
| **8 门语言与明暗双主题** | 全局自适应 | 完整内置 `zh / en / ja / de / es / fr / pt / ru` 界面文案与提示词模板，自动适配 DSH 亮色/暗色主题 |

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 生态联动

`dsh-office-annotate` 与 DSH 官方 Office 能力及其他社区插件**零硬依赖自然协同**：

- **与官方 `present` & `dsh-tool-office` 形成闭环**：Agent 使用 `dsh-skill-office` / `office_convert` 生成 Word/PPT/PDF 并通过 `present` 呈递卡片 → 点击卡片在右侧栏打开预览 → 用 `dsh-office-annotate` 圈出图表、排版或公式问题一键返修 → Agent 精准定位改动并重新呈递。
- **与 [`dsh-active-top`](https://github.com/DDNdles/dsh-active-top) · [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) 协同**：在多项目并行审阅报告与论文时，提交框选批注后对应会话立即活跃置顶，全程清晰可控。
- **运行时调试桥接**：客户端挂载 `globalThis.__DSH_OFFICE_ANNOTATE__`，提供 `getSettings()`、`updateSettings(patch)`、`resetSettings()`、`toggleActive()` 与 `getState()`，方便按需开启 `includeAllPreviews`（扩展到图片/HTML/Markdown 预览）或自动化联调。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-office-annotate/
├── index.js                  # Cordis 宿主垫片：声明插件包并向浏览器分发 ./client（零提示词开销）
├── client.js                 # 核心客户端插件：Codex 风格悬浮控制条、跨页多选区、高清裁图与会话投递
├── cordis.patch.yml          # Cordis bundle 声明
├── icon.svg                  # 64×64 线框蓝文档选区批注图标
├── locale/                   # 8 门 DSH 界面语言元数据（zh / en / ja / de / es / fr / pt / ru）
├── docs/                     # DSH 插件详情页文档与中英双语预览图（DETAIL*.md / preview*.svg）
├── test.mjs                  # 零依赖 Node 单元测试与集成测试（13 项覆盖几何、提取、投递与生命周期）
└── package.json              # DSH bundle 元数据
```

<details>
<summary>展开查看高级运行时参数（`__DSH_OFFICE_ANNOTATE__`）</summary>

| 配置键 | 默认值 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 文档框选批注总开关 |
| `attachScreenshots` | `true` | 提交批注时自动附带每个选区的高清 PNG 局部截图（也可在深色选区条一键切换） |
| `includeExtractedText` | `true` | 自动从 PDF/Office 文本层或表格公式栏提取框内文本并写入结构化提示词 |
| `includeAllPreviews` | `false` | 默认聚焦办公文档（PDF / Word / PPT / Excel）；开启后也可对图片、HTML、Markdown 与代码预览画框批注 |
| `showFloatingPill` | `true` | 待机时是否在预览底部显示 `框选提要求 · Ctrl Shift X` 悬浮胶囊（关闭后仍可通过顶部按钮或快捷键触发） |

</details>
