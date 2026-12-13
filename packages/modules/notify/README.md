<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-notify" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="src/host/service.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="src/core/notifier.ts"><img alt="Native OS Alerts" src="https://img.shields.io/badge/notify-Windows_%7C_macOS_%7C_Linux-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-notify"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-notify?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-notify/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-notify?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#平台通道与降噪策略">04 平台通道与降噪策略</a> &nbsp;&nbsp;
  <a href="#仓库结构">05 仓库结构</a>
</p>
</div>

面向 **DeepSeek Harness (DSH)** 的**轻量级任务完成桌面通知插件**。每当 DSH 主会话完成一轮任务（`turn/end` 且 `reason.kind === "completed"`），宿主会发送一条**系统原生桌面通知**，附带工作区目录名、回复摘要与本轮耗时，无需浏览器授权。

<p align="center">
  <img alt="任务完成通知预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界**：插件仅在本地订阅 `session/event` 生命周期并在主会话完成时调用系统原生通知通道，不发起任何网络请求，不上传任何对话内容，也不注册前端设置页、斜杠命令或侧边栏标签页。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

| 层级 | 核心组件 | 职责说明 |
| --- | --- | --- |
| **通知文案与安全转义** | `src/core/format.ts` | 从 `assistant/message` 提取可见回复摘要，结合工作区目录名与本轮耗时生成标题与正文；清理控制字符、安全截断并执行 XML 转义 |
| **跨平台原生通知器** | `src/core/notifier.ts` | 零运行时依赖调用系统原生通知：Windows 使用 PowerShell WinRT Toast（`-EncodedCommand` 防注入，优先 DeepSeek Harness AppID），macOS 使用 `osascript`，Linux 使用 `notify-send` |
| **宿主事件监听与持久化** | `src/host/service.ts` + `settings.ts` + `rpc.ts` | 监听 `session/event` / `session/disposed`，自动过滤子智能体与未完成轮次并按 `(sessionId, turn)` 去重；原子持久化 `~/.dsh/dsh-notify/settings.json` 并暴露 `dshNotify` Typert RPC |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | 同时兼容 CLI、Web 与 Desktop 客户端 |
| Node.js | `>= 24.0.0` | 原生 ESM 运行时，无第三方运行依赖 |
| 系统通知服务 | Windows 10/11 · macOS · Linux (`notify-send`) | 直接调用操作系统原生通知通道，无需额外常驻服务 |

### 安装插件

已发布至 npm（[`@ddnoodles/dsh-notify`](https://www.npmjs.com/package/@ddnoodles/dsh-notify)），推荐直接一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-notify

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-notify
```

有正式发布包后，可从 [Releases](https://github.com/DDNdles/dsh-notify/releases) 查看。也可以从源码构建 `ddnoodles-dsh-notify-0.1.6.tgz`：

```bash
git clone https://github.com/DDNdles/dsh-notify.git
cd dsh-notify
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-notify-0.1.6.tgz
node scripts/verify-profile.mjs --profile web
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `.tgz` 包，或在客户端退出后使用内置 CLI 安装并重启：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-notify-0.1.6.tgz"
node scripts/verify-profile.mjs --profile desktop
```

安装重启后，任务完成通知默认开启。升级时保留已有的启用状态和提示音配置。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 通知行为

后台宿主服务监听主会话 `turn/end`（`reason.kind === "completed"`），自动发送包含工作区名称、助手回复摘要和任务耗时的通知。插件不再提供设置页；已有配置和测试通知接口仍由下方宿主 RPC 提供。

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 平台通道与降噪策略

- **单点宿主触发，杜绝重复弹窗**：无论同时打开多个 Web 标签页还是最小化 Desktop 窗口，甚至在纯 CLI 模式下运行，通知始终由 DSH 宿主进程统一发出一次，无需逐个浏览器授予通知权限。
- **精准过滤非完成噪声**：自动忽略子智能体会话（`origin === "subagent"` 或 `delegationDepth > 0`），自动忽略手动中断（`aborted`）、错误（`error`）与历史恢复事件，并对同一 `(sessionId, turn)` 去重。
- **安全命令调用与超时保护**：所有平台均采用 `spawn(..., { shell: false, windowsHide: true })` 与 8 秒超时保护——Windows 通过 UTF-16LE Base64 `-EncodedCommand` 传递经 XML 转义的 Toast 内容，macOS 通过 `argv` 传参给 `osascript`，Linux 通过 `--` 分隔符传参给 `notify-send`，彻底避免命令注入或进程挂起。

| 操作系统 | 底层通知通道 | 提示音支持 | 说明 |
| --- | --- | --- | --- |
| **Windows 10 / 11** | WinRT `ToastNotificationManager` | 支持（默认提示音 / `<audio silent="true"/>`） | 优先绑定 `electron.app.DeepSeek Harness` AppID，未安装桌面端时自动回退系统 PowerShell AppID |
| **macOS** | `osascript` (`display notification`) | 支持（`Glass` / 静音） | 通过 `on run argv` 安全传参，无需第三方工具 |
| **Linux** | `notify-send` | 遵循桌面环境设置 | 带 `--app-name=DeepSeek Harness` 标识，兼容主流桌面通知守护进程 |

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-notify/
├── src/
│   ├── core/                     # 纯领域逻辑：通知文案格式化、安全转义与跨平台原生通知器
│   └── host/                     # Cordis 插件入口、NotifyService 事件追踪、设置存储与 Typert RPC（dshNotify）
├── locale/                       # 8 门语言的插件元数据（zh / en / ja / de / es / fr / pt / ru）
├── docs/                         # DSH 插件详情页文档与矢量预览图（DETAIL.zh.md / DETAIL.md / preview*.svg）
├── scripts/                      # build / verify / verify-profile
└── tests/                        # 3 个测试套件（文案与平台命令 + Host 服务与权限 + 打包激活校验）
```

<details>
<summary>展开查看 dshNotify RPC 接口一览</summary>

| 名称 | 类型 | 作用 |
| --- | --- | --- |
| `dshNotify/settings` | Typert RPC | 读取当前通知设置（`enabled`、`sound`） |
| `dshNotify/updateSettings` | Typert RPC | 更新并持久化通知设置（仅限会话 owner） |
| `dshNotify/test` | Typert RPC | 立即发送一条测试桌面通知并返回通道结果（仅限会话 owner） |

</details>
