<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="Better-DeepSeek-Harness" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="packages/bundle/package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="packages/bundle/src/host/index.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="https://www.npmjs.com/package/better-deepseek-harness"><img alt="npm" src="https://img.shields.io/npm/v/better-deepseek-harness?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/Better-DeepSeek-Harness?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/DDNdles/Better-DeepSeek-Harness/ci.yml?branch=main&style=flat-square&labelColor=24292F&label=CI" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/actions/workflows/sync-upstream.yml"><img alt="Upstream Sync" src="https://img.shields.io/github/actions/workflow/status/DDNdles/Better-DeepSeek-Harness/sync-upstream.yml?style=flat-square&labelColor=24292F&label=upstream%20sync" /></a>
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
  <a href="#模块清单与进度">03 模块清单与进度</a> &nbsp;&nbsp;
  <a href="#隔离机制与-ci-cd">04 隔离机制与 CI/CD</a> &nbsp;&nbsp;
  <a href="#仓库结构">05 仓库结构</a>
</p>
</div>

面向 **DeepSeek Harness (DSH)** 的**一站式全家桶插件合集（All-in-One Plugin Suite）**。将 21 个独立开源的 `dsh-*` 插件收拢到单一 `pnpm` Monorepo（通过 `git subtree` 完整保留全部上游提交历史），构建输出**单个零运行时依赖的 `.tgz` 离线安装包**，支持**按模块即时热启停**、**Cordis 子 Fiber 故障隔离**、**旧版独立插件自动冲突避让**，并在 **设置 → Better DSH** 中提供原生总控管理页。

<p align="center">
  <img alt="Better DeepSeek Harness 插件总控与 21 模块能力预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界与兼容性**：合集包严格遵循 DSH `dsh-client-modules` 单包客户端加载规范，将所有模块编译为单份 Host 入口与单份懒加载 Client 工厂（零 `.map` 文件与 `sourceMappingURL`）；各模块原有 `~/.dsh/dsh-*/` 持久化目录、RPC 命名空间与命令名保持完全向后兼容，从独立插件迁移零数据丢失。前端总控页严格复用官方 `@deepseek-ai/dsh-client-ui-primitives` 与 `--dsw-alias-*` 主题变量，自动适配浅色与深色模式。

## DSH 版本通道

| DSH 版本 | 整合包版本 | 安装 |
| --- | --- | --- |
| `0.3.0-rc.1` 及后续 `0.3.x` | `0.5.0-rc.2` 及 `next` | `dsh plugin --profile desktop add better-deepseek-harness@next` |
| `0.2.x` | `0.4.10` 稳定版 | 从 [Releases](https://github.com/DDNdles/Better-DeepSeek-Harness/releases) 安装对应 `.tgz`，或使用 npm `latest` |

每个独立插件仓库沿用相同约定：适配 DSH 0.3 的包发布到 npm `next` 与 GitHub Pre-release，原有适配 DSH 0.2.x 的稳定版与 Release 保留不动。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

| 层级 | 核心组件 | 职责说明 |
| --- | --- | --- |
| **共享底座** | `packages/shared` (`@bdsh/shared`) | 统一维护 21 模块注册表与 5 大功能分组元数据、旧版独立 `dsh-*` 插件冲突检测、Cordis 子 Fiber 故障隔离封装，以及共享的 `dsh-primitives` 与 Typert 错误码类型声明 |
| **上游模块源** | `packages/modules/*` | 全部 21 个独立插件仓库通过 `git subtree` 原样导入（完整保留 259+ 条历史提交），上游源码零侵入，便于持续同步与独立回归测试 |
| **聚合编排与总控** | `packages/bundle/src/host/` + `src/client/` | Host 侧按依赖拓扑顺序挂载 Cordis 子 Fiber 并通过 `bdshControl` Typert RPC 暴露状态与热启停控制；Client 侧提供 `ModuleErrorBoundary` 隔离与基于 `@deepseek-ai/dsh-client-ui-primitives` 的「设置 → Better DSH」总控页 |
| **构建与质量门禁** | `scripts/build.mjs` + `check-conflicts.mjs` + `pack.mjs` | esbuild 统一打包 Host/Client，内置 `legacyClientAdapterPlugin` 无侵入适配纯 JS 零构建模块；构建后强制校验无 sourcemap、无跨模块 RPC/清单冲突与 `.tgz` 产物完整性 |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | 同时兼容 CLI、Web 与 Desktop 客户端 |
| Node.js | `>= 24.0.0` | 原生 ESM 运行时与 esbuild 打包构建 |
| pnpm | `>= 11.x` | 仅本地源码开发与构建需要；最终 `.tgz` 包零外部运行时依赖 |

### 安装插件

已发布至 npm（[`better-deepseek-harness`](https://www.npmjs.com/package/better-deepseek-harness)），推荐直接通过 npm 名称一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add better-deepseek-harness@next

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add better-deepseek-harness@next
```

> **从 GitHub 安装提示**：`main` 分支是源码 Monorepo 根目录（不含 `dsh.bundle`），直接在 DSH 中填写仓库默认地址会报「缺少组合包」（`not-bundle`）。如需通过 GitHub 安装，请使用 CI 自动维护的预编译分支 `dist-next`（`github:DDNdles/Better-DeepSeek-Harness#dist-next`）；日常更推荐直接使用上方的 npm 包名 `better-deepseek-harness`（体积更小且支持内置自动更新）。

也可直接从 [Releases](https://github.com/DDNdles/Better-DeepSeek-Harness/releases) 下载 `better-deepseek-harness-<version>.tgz` 及 `SHA256SUMS.txt`，或从源码本地验证并打包：

```bash
git clone https://github.com/DDNdles/Better-DeepSeek-Harness.git
cd Better-DeepSeek-Harness
pnpm install
pnpm run verify
```

产物位于 `.tmp-install/pack/better-deepseek-harness-0.5.0-rc.2.tgz`。

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ./.tmp-install/pack/better-deepseek-harness-0.5.0-rc.2.tgz
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `.tgz` 包，或在客户端退出后使用内置 CLI 安装并重启：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add ".\.tmp-install\pack\better-deepseek-harness-0.5.0-rc.2.tgz"
```

安装重启后在 **设置 → 插件 → Better DeepSeek Harness** 详情页中即可逐个启停全部 21 个独立模块，不额外占用设置侧边栏。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 模块清单与进度

| 领域分组 | 已接入模块（21/21 全量完成） | 覆盖能力 |
| --- | --- | --- |
| **模型与编排** | `model-hub`、`orchestrator`、`workflow`（独立懒加载块）、`autocompact`、`toolsearch` | 模型中心与 11 本地反代、双模型编排、多 Agent 动态工作流（按需加载 `dist/host/workflow.js` 与内置 skill）、自动压缩、工具按需检索 |
| **对话与侧栏** | `sidebar-chat`、`side-question`、`turn-rail`、`followups`、`output-style`、`grill-me`、`office-annotate` | 右侧栏对话与划词侧问、轮次导航轨、追问建议、六种输出风格、`/grill-me` 访谈与内置 skill、文档框选批注 |
| **工作区与会话** | `active-top`、`archive-manager`、`session-import`、`share` | 活跃会话置顶、归档浏览恢复、多端会话导入、按轮次导出分享 |
| **配置与通知** | `notify`、`skill-manager`、`agent-md` | 桌面任务提醒、工作区技能管理与市场、`AGENTS.md` 编辑 |
| **统计与清理** | `usage`、`clean` | Token 用量与实时定价/TPS/TTFT 统计、磁盘占用分析与安全清理 |

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 隔离机制与 CI/CD

为保证 21 个模块合包后依然稳定、可维护且易于排查问题，仓库内置四层工程保障：

- **Cordis 子 Fiber 故障隔离**：每个模块在独立的 `ctx.plugin(...)` 子上下文中挂载并包裹异常捕获；单个模块抛出同步/异步错误只会在总控页标记为 `Error`，不会拖垮其余模块或宿主进程。
- **设置页边界** · 插件详情页只负责模块启停；各模块原有设置仍留在 DSH「设置」页，模型中心保持原来的独立「设置 → 模型」页面。
- **兼容版本** · `0.5.x` 适用于 DSH `0.3.0-rc.1`，`0.4.x` 适用于 DSH `0.2.x`。
- **旧版独立插件自动避让**：启动时安全探测本机 Cordis Loader 是否已激活同名独立 `dsh-*` 插件；若存在冲突则自动跳过对应内置模块并在总控页顶部提示，避免重复注册导致命令、工具或 RPC 冲突。
- **自动化上游同步、发版与客户端自动更新**：`.github/workflows/sync-upstream.yml` 每小时自动巡检全部 21 个独立上游仓库（也支持 `repository_dispatch`、手动 `workflow_dispatch` 或本地执行 `pnpm run sync:modules`）。检测到旧仓库有新提交后，自动通过 `git subtree pull` 增量合入并运行完整 `pnpm run verify`；全绿时自动递增 patch 版本、同步更新 Hero 图 / 预览图 / 多语言 README 版本号、推送 `main` 并通过 OIDC 直接发布至 npm 与 GitHub Release（含 `.tgz` 与 `SHA256SUMS.txt`），通过 npm 安装的 DSH 客户端会在后台自动静默检查更新；若发生合并冲突或门禁失败，则自动创建待审查 PR / Issue 提醒人工处理，绝不污染 `main`。
- **自动化 CI / Release 流水线**：每次 Push / PR 触发 `.github/workflows/ci.yml`（Ubuntu + Node 24 + pnpm 缓存），自动执行构建、源码/测试类型检查、跨模块冲突门禁、Vitest 单元与真 Cordis/Typert 端到端测试、纯 JS 遗留测试及 `.tgz` 打包验证；手动推送 `v*` tag 仍可触发 `.github/workflows/release.yml`。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
Better-DeepSeek-Harness/
├── .github/
│   ├── assets/                     # 深浅双色路径轮廓 Hero 图、route-01~05 分割线与 DSH 徽标
│   ├── i18n/                       # 7 门多语言 README（en / ja / de / es / fr / pt / ru）
│   └── workflows/                  # ci.yml（verify 门禁）、sync-upstream.yml（上游自动同步与发版）与 release.yml
├── packages/
│   ├── shared/                     # @bdsh/shared：21 模块注册表、冲突检测、故障隔离与共享类型声明
│   ├── modules/                    # 21 个上游 dsh-* 仓库（git subtree 完整保留提交历史，保持零改动）
│   └── bundle/                     # better-deepseek-harness 聚合插件（Host/Client/总控页/manifest）
├── scripts/                        # build / check-conflicts / pack / verify / sync-modules / bump-version
├── tests/                          # bundle-integration.test.ts 与 upstream-sync.test.ts
├── upstream-modules.json           # 21 个上游仓库跟踪清单（记录最新已同步 commit SHA）
├── pnpm-workspace.yaml             # Workspace 声明与 pnpm 11 allowBuilds 策略
└── package.json                    # 根目录统一共享 devDependencies 与验证/同步脚本
```

<details>
<summary>展开查看 bdshControl RPC 接口一览</summary>

| 名称 | 权限 | 作用 |
| --- | --- | --- |
| `bdshControl/call` (`status`) | 只读 | 返回 21 个模块的状态快照、开关映射与已检测到的旧版独立插件冲突列表 |
| `bdshControl/call` (`toggleModule`) | Owner | 持久化单个模块开关并即时热挂载/卸载对应 Cordis 子 Fiber（含依赖级联） |
| `bdshControl/call` (`resetDefaults`) | Owner | 将所有模块恢复默认启用状态并重新协调子 Fiber 生命周期 |

</details>
