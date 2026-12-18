<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-model-hub" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="src/host/service.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="src/core/types.ts"><img alt="11 Reverse Proxies" src="https://img.shields.io/badge/proxies-11_Magpie_adapters-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-model-hub"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-model-hub?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-model-hub/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-model-hub?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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

面向 **DeepSeek Harness (DSH)** 的模型管理插件。提供原来的独立「设置 → 模型」页面：精选常用供应商、紧凑模型列表、思考与多模态配置，并内置 **11 个 Magpie 同款本地反代**。支持多账号保存切换、凭证导入与模型同步。

<p align="center">
  <img alt="模型中心与反代导入界面预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界与致谢**：模型配置保留在插件原有的独立设置页，不复制到 DSH「插件」页；本机凭证以只读方式导入至 `~/.dsh/dsh-model-hub/auth.json`，绝不修改 Magpie 或 CLI 原文件。内置网关使用安装级随机 token；社区反代适配包与归属见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 [LICENSE](LICENSE)。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

| 层级 | 核心组件 | 职责说明 |
| --- | --- | --- |
| **智能能力引擎与协议适配** | `src/core/auto-config.ts` + `types.ts` | 优先使用实时目录提供的思考档位、输入类型和容量；资料不全时再用本机目录和内置规则补全 |
| **双栈反代运行时** | `src/host/opencode-runtime.ts` + `native-proxies.ts` | 纯 Node.js 24 运行时直接驱动 6 个 `@magpie-community/opencode-*-auth` 零依赖插件（覆盖 ZCode、Qoder、Qoder CN、WorkBuddy、WorkBuddy AI、Cursor、OpenCode、Kiro），并原生实现 Codex、Claude Code、Kimi Code 的 OAuth PKCE / 设备码登录、令牌自动续期与请求代理 |
| **嵌入式本地网关与凭证库** | `src/host/gateway.ts` + `auth-store.ts` | 仅监听 `127.0.0.1` 的轻量流式反代网关（默认 `3497`，冲突自动回退），原生支持 SSE 流透传与 `/v1/models` 发现；自动只读扫描 Magpie / Codex / Claude Code / Kimi CLI 登录态，一键导入至插件独立凭证库 |
| **独立模型设置页** | `src/client/ModelsHubSection.tsx` | 恢复原有的已配置、模型管理、本地反代与添加供应商页面布局 |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | 同时兼容 CLI、Web 与 Desktop 客户端 |
| Node.js | `>= 24.0.0` | 原生 ESM 运行时与打包构建 |
| Magpie / 本地 CLI（可选） | — | 若本机已登录 Magpie、Codex、Claude Code 或 Kimi CLI，可一键只读导入登录态；也可完全独立在 DSH 内完成登录 |

### 安装插件

已发布至 npm（[`@ddnoodles/dsh-model-hub`](https://www.npmjs.com/package/@ddnoodles/dsh-model-hub)），默认安装即为 DSH 0.3 正式版。DSH 0.2.x 用户可从 [Releases](https://github.com/DDNdles/dsh-model-hub/releases) 安装对应旧版。

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-model-hub

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-model-hub
```

可从 [Releases](https://github.com/DDNdles/dsh-model-hub/releases) 下载 `.tgz` 安装包。下方命令从源码构建并安装 `0.1.19`。

```bash
git clone https://github.com/DDNdles/dsh-model-hub.git
cd dsh-model-hub
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-model-hub-0.1.20.tgz
node scripts/verify-profile.mjs --profile web
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `.tgz` 包，或在客户端退出后使用内置 CLI 安装并重启：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-model-hub-0.1.20.tgz"
node scripts/verify-profile.mjs --profile desktop
```

安装后打开原有的 **设置 → 模型** 页面：

> 从 `0.1.6` 或更早版本升级到 `0.1.7` 或更高版本后，本地反代 URL 增加了安装级安全 token。请在「本地反代」页对已同步的路由重新点击一次「同步模型」，以更新旧的 `baseURL`。

1. 在 **已配置** 页管理供应商模型与思考/多模态能力。
2. 在 **本地反代** 页添加、切换或移除账号，并同步模型目录。
3. 在 **添加供应商** 页创建自定义兼容接口。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 能力与界面

| 原有痛点 / 能力 | 位置 | 解决方式与特性说明 |
| --- | --- | --- |
| **自定义兼容接口** | 设置 → 模型 → 添加供应商 | 设置路由 ID、显示名称、协议、Base URL 与 API Key |
| **供应商与模型管理** | 设置 → 模型 → 已配置 | 紧凑可搜索模型列表、思考强度与多模态配置 |
| **11 路 Magpie 本地反代** | 设置 → 模型 → 本地反代 | 多账号登录、只读导入凭证与同步模型 |
| **11 路 Magpie 同款反代** | 设置 → 模型 → 本地反代 | 严格按 `dsh-session-import` 顺序排列并复用同款官方 SVG 品牌图标，支持自动探测导入 Magpie / CLI 凭证、OAuth PKCE / 设备码 / API Key 登录与本地回环网关流式代理 |

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 生态联动

`dsh-model-hub` 写入标准 `llm-pi-ai.providers.<route>` 配置并保留全部官方扩展插槽，与 DSH 原生功能及社区插件无缝协同：

- **与原生 `/model` 切换器、思考强度选择器、多模态粘贴与子智能体无缝互通**：所有同步后的反代模型与智能补全配置均写入标准 DSH 设置，无需修改任何对话链路即可在主对话、子智能体与 [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) 中直接使用。
- **与 [`dsh-session-import`](https://github.com/DDNdles/dsh-session-import)、[`dsh-usage`](https://github.com/DDNdles/dsh-usage) 体验统一**：11 个本地反代严格沿用 `dsh-session-import` 的顺序与官方品牌图标，所有通过内置反代网关完成的对话均正常计入 DSH 原生会话日志与 `dsh-usage` 统计。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-model-hub/
├── src/
│   ├── core/                     # 纯领域引擎：11 反代元数据（对齐 dsh-session-import）、思考与多模态自动推理引擎
│   ├── host/                     # Cordis 插件入口、OpenCode 认证插件运行时、Codex/Claude/Kimi 原生反代、本地回环流式网关与 Typert RPC
│   └── client/                   # 复用 @deepseek-ai/dsh-client-ui-primitives 的原生模型设置页、配置弹窗、反代面板与 11 个官方品牌图标
├── locale/                       # 8 门 DSH 界面语言包（zh / en / ja / de / es / fr / pt / ru）
├── docs/                         # DSH 插件详情页文档与矢量预览图（DETAIL.zh.md / DETAIL.md / preview*.svg）
├── scripts/                      # build / verify / verify-profile
└── tests/                        # 5 个测试套件（自动配置、凭证与网关、OAuth、RPC 权限、打包激活校验）
```

<details>
<summary>展开查看内置的 11 个 Magpie 同款反代（按 dsh-session-import 顺序）</summary>

| 顺序 | 名称 | 路由 ID | 协议 | 登录与凭证来源 |
| --- | --- | --- | --- | --- |
| 1 | **OpenAI Codex** | `proxy-codex` | `openai-responses` | ChatGPT OAuth PKCE / 导入 `~/.codex/auth.json` 或 Magpie |
| 2 | **ZCode** | `proxy-zcode` | `anthropic-messages` | `@magpie-community/opencode-zcode-auth` / 导入 Magpie |
| 3 | **Qoder** | `proxy-qoder` | `openai-completions` | `@magpie-community/opencode-qoder-auth` (`qoder.com`) / 导入 Magpie |
| 4 | **Qoder CN** | `proxy-qodercn` | `openai-completions` | `@magpie-community/opencode-qoder-auth` (`qoder.cn`) / 导入 Magpie |
| 5 | **WorkBuddy** | `proxy-workbuddy` | `openai-completions` | `@magpie-community/opencode-workbuddy-auth`（国内版）/ 导入 Magpie |
| 6 | **WorkBuddy AI** | `proxy-workbuddy-intl` | `openai-completions` | `@magpie-community/opencode-workbuddy-auth`（国际版）/ 导入 Magpie |
| 7 | **Claude Code** | `proxy-claude-code` | `anthropic-messages` | Claude Pro/Max OAuth PKCE / 导入 `~/.claude/.credentials.json` 或 Magpie |
| 8 | **Cursor** | `proxy-cursor` | `openai-completions` | `@magpie-community/opencode-cursor-auth` / 导入 Magpie |
| 9 | **OpenCode** | `proxy-opencode` | `openai-completions` | `@magpie-community/opencode-zen-free-auth`（免登录即用） |
| 10 | **Kiro** | `proxy-kiro` | `openai-completions` | `@magpie-community/opencode-kiro-auth` / 导入 Magpie |
| 11 | **Kimi Code** | `proxy-kimi-code` | `openai-completions` | Kimi Code 设备码 OAuth / API Key / 导入 `~/.kimi/credentials` |

</details>
