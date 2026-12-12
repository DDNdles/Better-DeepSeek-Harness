<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-output-style" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="src/core/styles.ts"><img alt="Styles 6" src="https://img.shields.io/badge/styles-6-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-output-style"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-output-style?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-output-style/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-output-style?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
</p>
<p>
  <img alt="DeepSeek Harness" src=".github/assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>
<p>
  <strong>简体中文</strong> · <a href=".github/i18n/README.en.md">English</a>
</p>
<p>
  <a href="#核心架构">01 核心架构</a> &nbsp;&nbsp;
  <a href="#安装与使用">02 安装与使用</a> &nbsp;&nbsp;
  <a href="#六种风格">03 六种风格</a> &nbsp;&nbsp;
  <a href="#卡片与设置页">04 卡片与设置页</a> &nbsp;&nbsp;
  <a href="#仓库结构">05 仓库结构</a>
</p>
</div>

面向 **DeepSeek Harness (DSH)** 的**输出风格插件**。复刻 Claude Desktop / Claude Code 的 **默认 / 简洁 / 讲解 / 学习 / 主动** 五种输出风格，并新增 DSH 独有的 **建议（Suggest）** 模式：对较大的任务先给出最佳工作流、依赖和实现方案，确认后再动手；小修小改和日常聊天照常直接处理。讲解、学习、建议三种模式还会把模型输出的结构化块渲染成**单色批注卡片**。

<p align="center">
  <img alt="输出风格设置页与卡片预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界**：插件只往系统提示里加一段文字，不改写请求、不绕过工具审批。主动风格仍会在删除数据或改动共享系统前确认。Claude 输出风格的调研笔记见 [docs/RESEARCH.md](docs/RESEARCH.md)。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

| 层级 | 核心组件 | 职责说明 |
| --- | --- | --- |
| **风格提示词** | `src/core/styles.ts` | 六套风格正文；卡片开关决定输出 `dsh-*` 代码块还是纯文本格式；Suggest 判定规则 `suggestGate()` |
| **系统提示注入** | `src/host/index.ts` | `systemPrompt.section`，order = `DEPLOYMENT_PERSONA_SUFFIX - 50`，`interpolate: false`；provider 每次组装时读取当前风格，切换后发 `system-prompt/change` |
| **设置持久化** | `src/host/settings.ts` | `~/.dsh/dsh-output-style/settings.json`，原子写入与校验 |
| **RPC** | `src/host/rpc.ts` | `dshOutputStyle`：`settings` / `updateSettings`（仅所有者）/ `preview` |
| **客户端** | `src/client/*` | 设置页（`settings.section`）、对话卡片（`conversation.chat.markdown.fence`） |

> 为什么不拦截 `llm/stream`？主循环构建的请求是深度冻结的，必须能从会话日志原样重建。风格作为 section 进入 `system/message`，既可重建，又能在 `in-history` 路由下追加而不重写第 0 条消息，保住提示缓存。

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

| 依赖 | 要求 |
| --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` |
| Node.js | `>= 24.0.0` |

已发布至 npm（[`@ddnoodles/dsh-output-style`](https://www.npmjs.com/package/@ddnoodles/dsh-output-style)），推荐直接一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-output-style

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-output-style
```

```bash
git clone https://github.com/DDNdles/dsh-output-style.git
cd dsh-output-style
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
```

**CLI / Web**：

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-output-style-0.1.6.tgz
```

**Desktop**：**设置 → 插件 → 从文件安装** 选择 `.tgz`，或退出客户端后：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-output-style-0.1.6.tgz"
```

重启后打开 **设置 → 输出风格** 即可切换。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 六种风格

| 风格 | 行为 | 卡片 |
| --- | --- | --- |
| **默认** | 不注入任何内容 | — |
| **简洁** | 首句给结论，跳过铺垫与复述 | — |
| **讲解** | 写代码前后解释实现选择与代码库模式 | Insight |
| **学习** | 关键设计插入唯一的 `TODO(human)`，请你写 2-10 行后再继续 | Learn + Insight |
| **主动** | 立即实施、合理假设；危险操作仍确认 | — |
| **建议** | 较大任务先给方案（工作流 / 依赖 / 实现方式 / 风险），确认后执行 | Suggest |

**建议模式什么时候先出方案**：新功能 / 模块 / 插件、预计跨 3 个以上文件或约 50 行以上、重构迁移、选库选架构、需求有歧义。**直接执行**：闲聊、提问、解释、代码阅读、小改（错别字、重命名、格式、单函数修复、配置），以及你已经给了明确步骤的任务。说“直接做”或批准方案后不会再重复提议；拿不准时倾向直接做。

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 卡片与设置页

模型在卡片开启时输出：

````markdown
```dsh-insight
title: section 注入而非请求拦截
- 主循环请求是深度冻结的
- in-history 路由追加系统提示，不破坏缓存
```
````

支持 `conversation.chat.markdown.fence` 的客户端会按语言标签渲染卡片，不读取或改写对话 DOM。批注卡片使用单色细边框、独立标题和正文排版；保留行内代码、加粗和列表。普通代码块不变。未加载插件或宿主不提供该插槽时，带标签的内容仍以普通代码块显示。

设置侧栏显示单色棱镜 Logo。六种风格集中在一张自绘玻璃卡片内，选中透镜在支持的浏览器中折射底纹，切换时会拉伸、回弹；支持方向键和系统减少动态效果。注入预览随当前风格和附加指令更新，支持 Markdown 源码高亮、行号和复制。卡片开关和子代理设置保持原有行为。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-output-style/
├── src/
│   ├── core/        # 风格 ID、设置类型、六套提示词与 Suggest 判定规则
│   ├── host/        # Cordis 入口、system prompt section、设置存储、dshOutputStyle RPC
│   └── client/      # 设置页、卡片解析与渲染、样式
├── locale/          # 8 门界面语言包
├── docs/            # DETAIL / 预览图 / Claude 输出风格调研
├── scripts/         # build / verify / verify-profile
└── tests/           # 风格提示词、设置存储、卡片解析
```
