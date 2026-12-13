<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-side-question" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="src/core/prompt.ts"><img alt="Local Window <= 1.6K" src="https://img.shields.io/badge/context-local%20window%20%E2%89%A41.6K-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-side-question"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-side-question?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-side-question/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-side-question?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#设计概览">01 设计概览</a> &nbsp;&nbsp;
  <a href="#为什么不塞整段上下文">02 上下文边界</a> &nbsp;&nbsp;
  <a href="#安装与使用">03 安装与使用</a> &nbsp;&nbsp;
  <a href="#快捷键与交互">04 快捷键与交互</a> &nbsp;&nbsp;
  <a href="#仓库结构">05 仓库结构</a>
</p>
</div>

面向 **DeepSeek Harness (DSH)** 的**原生侧边栏划词追问插件**。在任意对话中选中一段文本，点击 DSH 原生选区胶囊里的 **轻量追问**（或按 `Ctrl+E` / `⌘E`），即可在独立右栏标签中开启本地空白会话并插入 DSH 原生引用芯片；官方 Quote 与实验性 Sidechat selection action 保持原样——**不克隆父会话历史，也不污染左侧工作区会话列表**。

<p align="center">
  <img alt="轻量追问界面预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **兼容说明**：轻量追问自行注册 `sidequestion` 资源协议与独立右栏 tab，不依赖 `dsh-sidebar-chat`。DSH 原生 Quote 仍由官方消息引用组件拥有；侧问仅向 `conversation.chat.selection-actions` 追加操作。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 设计概览

| 对比维度 | 主对话直接追问 | Fork 整段历史 | `dsh-side-question` |
| --- | --- | --- | --- |
| **侧边栏形态** | 打断主对话 | 切换主视图 | **独立右栏标签，直接复用 DSH Conversation** |
| **前端引用渲染** | 仅主对话输入框 | 需手动复制 | **原生 `insertQuote` 芯片 + `dsh-message-quotes` 气泡卡片** |
| **发送的上下文** | 整段对话 + 全部工具输出 | 克隆整段父对话历史 | **独立空白会话 + 仅注入局部窗口（≤ 1,600 字符）** |
| **左侧工作区列表** | 留在主会话 | 新增分支会话 | **归属同工作区（无「未分组」）、运行中隐藏、关闭自动归档** |
| **功能体量** | — | 重 | **极简无设置页、无自绘聊天框，卸载即恢复原生引用** |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 为什么不塞整段上下文

参考 ZCode `selection_side_chat` 的边界约束思路，但做了彻底精简——**绝不克隆整段父对话历史**：

1. **归属同工作区的本地空会话**：首次点击「轻量追问」时解析父会话所在 `workspaceId` 并创建全新空白会话，不 fork 父会话历史；之后在独立 `side-question` 右栏标签中打开。
2. **运行中隐藏 + 关闭自动归档**：轻量追问打开期间自动隐藏左侧栏对应会话行（不干扰主列表、无未读绿点）；关闭右侧标签页时，若已发过消息则自动调用 DSH 原生 `archiveSession` 归档收起（随时可在「已归档」中找回），空白未发送会话直接跳过。
3. **前端原生引用芯片**：自动调用 `ctx.conversation.input.for(scope).insertQuote(quote)` 将选中文本插入原生输入框，发送后由 DSH 原生 `dsh-message-quotes` 渲染为标准 `QuotePreview` 卡片。
4. **宿主侧按会话条件注入局部窗口**：仅当会话属于轻量追问时，宿主侧 `ctx.systemPrompt.section` 才会注入一段紧凑的只读边界与局部上下文窗口（≤ 1,600 字符，最多保留 4 条局部锚点，并同步父会话当前模型）；所有普通会话返回空字符串，**零额外 Token 开销**。
5. **自然生命周期**：侧边标签打开期间多次划词「轻量追问」会复用到同一原生侧边会话并追加引用芯片；关闭右侧标签后自动归档，下次点击自动新开一段干净会话。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 安装与使用

选中文字后按 Ctrl+E，在独立右栏会话引用选区和附近摘录。主会话历史留在原处。

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | 同时兼容 Web 与 Desktop 客户端 |
| Node.js | `>= 24.0.0` | 仅从源码构建/运行测试时需要 |

### 安装插件

已发布至 npm（[`@ddnoodles/dsh-side-question`](https://www.npmjs.com/package/@ddnoodles/dsh-side-question)），推荐直接一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-side-question

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-side-question
```

从 Releases 下载 `ddnoodles-dsh-side-question-0.1.5.tgz`，或从源码打包：

```bash
git clone https://github.com/DDNdles/dsh-side-question.git
cd dsh-side-question
npm install
npm run verify
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-side-question-0.1.5.tgz
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `ddnoodles-dsh-side-question-0.1.5.tgz`，或通过内置 CLI 安装：

```powershell
$dsh = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
& $dsh plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-side-question-0.1.5.tgz"
```

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 快捷键与交互

| 操作 | Windows / Linux | macOS | 效果 |
| --- | --- | --- | --- |
| 划词后点击 **引用** | `Ctrl+L` | `⌘L` | 保留 DSH 原生行为，将选段插入当前对话输入框 |
| 划词后点击 **轻量追问** | `Ctrl+E` | `⌘E` | 在独立右栏标签打开本地空会话并插入原生引用 |
| 未划词直接触发 | `Ctrl+E` | `⌘E` | 直接打开 / 聚焦当前对话对应的原生右侧栏提问标签 |

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-side-question/
├── src/
│   ├── core/
│   │   ├── types.ts          # 宿主上下文注入 RPC 类型定义
│   │   └── prompt.ts         # 局部窗口截断与轻量追问 systemPrompt 片段构造
│   ├── host/
选中文字后按 Ctrl+E，在独立右栏会话引用选区和附近摘录。主会话历史留在原处。
│   │   ├── session.ts        # 单会话文本轮次环形缓冲与单轮锚点匹配
│   │   ├── service.ts        # 侧边上下文按会话存储、父模型同步与 TTL 清理
│   │   └── rpc.ts            # dshSideQuestion.attachContext 权限门控 RPC
│   └── client/
选中文字后按 Ctrl+E，在独立右栏会话引用选区和附近摘录。主会话历史留在原处。
│       ├── SelectionPill.tsx # 划词悬浮胶囊（Quote Ctrl+L | Side Question Ctrl+E）
│       ├── rpc.ts            # 客户端 RPC 调用封装
│       ├── locale.ts         # 8 语种字典展平工具
│       └── styles.ts         # 悬浮胶囊样式
├── locale/                   # 8 门 DSH 界面语言包
├── docs/                     # 插件详情文档与预览 SVG
├── tests/                    # Core / Host / Client / 真实 Tarball 强依赖激活测试
└── scripts/                  # esbuild 无 SourceMap 构建、类型检查与 Profile 校验脚本
```

运行完整本地验证：

```bash
npm run verify
npm run verify:context
```
