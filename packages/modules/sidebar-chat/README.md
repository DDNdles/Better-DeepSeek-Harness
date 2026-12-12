<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-sidebar-chat" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="client.js"><img alt="Protocol sidebarchat://" src="https://img.shields.io/badge/protocol-sidebarchat%3A%2F%2F-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-sidebar-chat?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-sidebar-chat/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-sidebar-chat?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#安装与使用">02 安装与使用</a> &nbsp;&nbsp;
  <a href="#协议与桥接">03 协议与桥接</a> &nbsp;&nbsp;
  <a href="#与工作流联动">04 与工作流联动</a> &nbsp;&nbsp;
  <a href="#仓库结构">05 仓库结构</a>
</p>
</div>

面向 **DeepSeek Harness (DSH)** 的**轻量级侧边栏原生对话插件**。可在右侧栏独立标签页中直接复用主对话的原生会话渲染器打开任意会话或子智能体，界面排版、思考过程、工具调用与代码块均与主对话完全一致，同时自动隐藏底部输入框，方便与左侧主对话并排对照查阅。

<p align="center">
  <img alt="侧边栏对话界面预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **单一职责边界**：插件采用 [MIT License](LICENSE)，**零外部依赖、零后端状态、零侵入修改主对话**。既可单独安装供任意插件按协议调用，也是 [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) 在右侧栏查阅子智能体对话轨迹的推荐搭档。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 设计概览

| 对比维度 | 普通转录抽屉 | 主对话页 | `dsh-sidebar-chat` |
| --- | --- | --- | --- |
| **渲染引擎** | 简陋文本列表 | DSH 原生对话视图 | **1:1 复用 DSH 原生对话视图** |
| **工具调用 / 思考折叠 / Diff** | 简略或缺失 | 完整支持 | **完整支持** |
| **底部输入框** | 无 | 有（易误操作） | **自动隐藏（纯净查阅）** |
| **位置与多标签** | 浮层遮挡 | 切换主视图 | **右侧栏独立 Tab，并排对照主对话** |

- **自动拦截 DSH 子智能体点击**：在主对话顶部「N 个子智能体」列表、原生工作流面板或 Agent Team 中点击子智能体时，自动重定向到右侧栏独立标签页打开，**不再占用主对话**；点击普通会话与分支仍正常切换主对话；卸载插件时自动恢复默认行为。
- 注册 `dsh-resource://sidebarchat/session/<sessionId>` 资源协议与 `dshSidebarChat` 右侧栏标签类型。
- 打开标签时自动 `sessions.retain(...)` 保活会话引用，标签关闭或中止时立即 `reference.release()` 释放资源。
- 子智能体会话支持沿用目录提供的真实模式（`continuable` / `one-shot`）或默认以 `mode=unknown` 向控制器发起保活请求，避免模式不匹配错误。

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | 同时兼容 Web 与 Desktop 客户端 |
| 运行时依赖 | 无 | 纯客户端 ESM 模块，开箱即用 |

### 安装插件

已发布至 npm（[`@ddnoodles/dsh-sidebar-chat`](https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat)），推荐直接一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-sidebar-chat

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-sidebar-chat
```

可直接从 [Releases](https://github.com/DDNdles/dsh-sidebar-chat/releases) 下载最新 `ddnoodles-dsh-sidebar-chat-0.1.4.tgz`，或从源码打包：

```bash
git clone https://github.com/DDNdles/dsh-sidebar-chat.git
cd dsh-sidebar-chat
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-sidebar-chat-0.1.4.tgz
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `.tgz` 包，或在客户端退出后通过内置 CLI 安装并重启：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-sidebar-chat-0.1.4.tgz"
```

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 协议与桥接

任何客户端插件都可通过以下两种方式免依赖调用 `dsh-sidebar-chat`：

### 方式一：资源 URI（`ctx.sidebarRight.openResource`）

```ts
const address =
  `dsh-resource://sidebarchat/session/${encodeURIComponent(sessionId)}` +
  `?parent=${encodeURIComponent(parentSessionId)}&mode=unknown&title=${encodeURIComponent(label)}`;

ctx.sidebarRight.openResource(address, {
  kind: 'dshSidebarChat',
  preferNewPane: false,
});
```

| 参数 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `<sessionId>` | 是 | — | 目标会话 ID（或子智能体 `childSessionId`） |
| `parent` | 否 | — | 若为子智能体会话，传入父会话 `parentSessionId` |
| `mode` | 否 | `unknown` | 子智能体模式：`unknown`（推荐，自动适配）/ `continuable` / `one-shot` |
| `title` | 否 | 会话标题 | 自定义右侧栏标签页显示标题 |
| `interactive` | 否 | `false` | 传 `1` 时保留原生底部输入框，供 [`dsh-side-question`](https://github.com/DDNdles/dsh-side-question) 等插件发起侧边交互提问 |

### 方式二：Cordis 服务（`ctx.dshSidebarChat`）与全局桥接（`globalThis.__DSH_SIDEBAR_CHAT__`）

```ts
ctx.dshSidebarChat.openSession({
  sessionId,
  parentSessionId,
  title: label,
  mode: 'unknown',
  interactive: false, // 传 true 时保留原生底部输入框
  preferNewPane: false,
});
```

> 兼容提示：客户端同时提供 Cordis 服务 `dshSidebarChat`、宿主提供 `dshSidebarChatHost`（供强依赖插件通过 Cordis `inject` 声明），并保留 `globalThis.__DSH_SIDEBAR_CHAT__` / `globalThis.__DSH_READONLY_CHAT__`。

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 与工作流联动

本插件与 [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) 原生配合：

1. 同时在 DSH 客户端启用 **动态工作流**（`dsh-workflow`）与 **侧边栏对话**（`dsh-sidebar-chat`）。
2. 在工作流运行中或完成后，点击聊天卡片、停靠栏或运行详情中的任意子智能体（如 `复核员·权威来源核查`）。
3. 右侧栏即刻以完整原生对话视图打开该子智能体的全部提示、推理与工具调用历史，并与主对话并排对照。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-sidebar-chat/
├── client.js                 # 客户端核心：sidebarchat:// 资源提供者、右侧栏 Tab、原生对话插槽与全局桥接
├── index.js                  # Cordis 宿主入口占位（用于加载器发现并下发 client 出口）
├── cordis.patch.yml          # Cordis bundle 声明
├── icon.svg                  # 64×64 极简线框蓝侧边栏对话图标
├── locale/                   # 8 门 DSH 界面语言包（zh / en / ja / de / es / fr / pt / ru）
├── docs/                     # 插件详情页文档与矢量预览图（DETAIL.zh.md / DETAIL.md）
├── test.mjs                  # 零依赖 Node 单元测试（URI 编解码、引用保活释放、清单校验）
└── package.json              # DSH bundle 元数据与客户端注入声明
```

运行本地测试：

```bash
npm test
```
