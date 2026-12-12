<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-archive-manager" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="src/client/settings.tsx"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="src/client/archives.ts"><img alt="Native Archives" src="https://img.shields.io/badge/archives-project_grouped-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-archive-manager?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-archive-manager/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-archive-manager?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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

面向 **DeepSeek Harness (DSH)** 的**按项目归档浏览、检索、恢复与永久删除插件**。在原生「设置 → 归档管理」中按可折叠工作区顺序集中展示所有已归档会话，支持多选、按标题/会话 ID/项目名/路径即时筛选、按「最近归档 / 最早归档」切换组内排序，将单条、多选、筛选结果或整组会话原位恢复至原项目侧栏，并支持在二次确认后永久删除已归档会话；未归属工作区的会话统一收拢至「未分组」。

<p align="center">
  <img alt="归档管理界面预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界与致谢**：插件坚持零自定义会话事件、零额外存储与最小侵入原则——所有交互融入客户端原生「设置 → 归档管理」页（不额外占用左侧边栏页面），直接订阅宿主原生的工作区与会话目录状态，恢复时严格遵守 `remoteAccess` 权限校验，停用或卸载即干净回收全部注册槽位与样式。归档交互流程参考同类社区插件并基于 DSH 0.2.2 官方客户端服务实现，完整归属见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 [LICENSE](LICENSE)。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

| 层级 | 核心组件 | 职责说明 |
| --- | --- | --- |
| **分组与检索核心** | `src/client/archives.ts` | 纯函数领域模块：依据原生 `workspaces` 与 `archivedSessionIds` 完成按项目归类（同名不同路径独立分组、无归属归入未分组）、`NFKC` 大小写无关多词筛选、多选集合管理，以及支持去重与错误隔离的批量恢复调度 |
| **原生设置界面** | `src/client/settings.tsx` + `styles.ts` + `rpc.ts` | 复用官方 `@deepseek-ai/dsh-client-ui-primitives` 控件（`Input` / `SegmentedControl` / `Checkbox` / `Button` / `Modal` / `Tag` / 原生图标），提供可折叠项目卡片、多选批量栏、危险删除二次确认弹窗，并通过 `useSyncExternalStore` 实时同步工作区与 `remoteAccess` 权限 |
| **客户端槽位与国际化** | `src/client/index.tsx` + `locale/*.json` | 通过 `settings.section` 与 `settings.section.icon` 挂载至原生设置导航，注册 8 种 DSH 界面语言并在卸载时通过 `ctx.effect` 自动清理样式与槽位 |
| **宿主永久删除服务** | `src/host/delete.ts` + `rpc.ts` + `index.ts` | 通过 `TypertRemoteService` (`dshArchiveManager`) 暴露 owner 鉴权的永久删除 RPC：校验目标已归档且无活跃任务后，按安全路径边界删除本地 JSONL 会话目录与投影缓存，并原子解绑工作区与归档集合 |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.5 < 0.3.0` | 同时兼容 Desktop 与 Web 客户端 |
| Node.js | `>= 24.0.0` | 原生 ESM 运行时、测试与打包构建 |
| `@deepseek-ai/dsh-client-ui-primitives`（宿主内置） | — | 自动复用宿主深浅色主题、字体与交互控件 |

### 安装插件

已发布至 npm（[`@ddnoodles/dsh-archive-manager`](https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager)），推荐直接一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-archive-manager

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-archive-manager
```

可从 [Releases](https://github.com/DDNdles/dsh-archive-manager/releases) 下载已发布版本。下方命令从源码构建并安装 `0.1.6`：

```bash
git clone https://github.com/DDNdles/dsh-archive-manager.git
cd dsh-archive-manager
npm install
npm run verify
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-archive-manager-0.1.7.tgz
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `.tgz` 包，或在客户端退出后使用内置 CLI 安装并重启：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-archive-manager-0.1.7.tgz"
```

安装重启后即刻自动生效：
1. 打开 **设置 → 归档管理**，即可看到按当前工作区顺序分组的全部已归档会话（含安装插件前已有的历史归档），点击任意项目标题栏可折叠或展开该分组。
2. 在顶部搜索框输入会话标题、会话 ID、项目名或路径即可即时筛选，切换「最近归档 / 最早归档」或一键全部展开/折叠；勾选单条、按组全选或全选当前列表后，可批量「恢复所选」或经二次确认后「永久删除」。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 能力与界面

| 界面 / 能力 | 位置 | 特性说明 |
| --- | --- | --- |
| **可折叠按项目分组** | 设置 → 归档管理 | 每组展示项目名称、工作区路径与归档计数，支持单组点击折叠/展开与一键全部折叠/展开；同名但路径不同的项目各自独立分组，未归属工作区的会话收拢至「未分组」 |
| **多选与批量操作栏** | 行首/组头复选框 + 批量栏 | 支持单条勾选、按组全选与全选当前列表，实时显示各组与全局已选计数，可一键「恢复所选」或「永久删除」选中的归档会话 |
| **多字段即时检索与排序** | 顶部工具栏 | 支持多关键词组合匹配会话标题、会话 ID、项目名、工作区路径与工作目录（`NFKC` 大小写无关），并可一键切换「最近归档 / 最早归档」 |
| **单条与批量原位恢复** | 行尾按钮 / 组头按钮 / 批量栏 | 支持单条恢复、多选恢复、恢复本组与搜索态恢复筛选结果；逐条订阅 `remoteAccess` 权限校验，恢复后保留原所属项目与侧栏排序 |
| **安全永久删除** | 行尾删除按钮 / 批量栏 + 确认弹窗 | 弹出官方危险确认 `Modal` 列出待删会话，仅允许宿主 owner 对已归档且非活跃会话执行彻底删除，同步清理磁盘 JSONL 目录、投影缓存与工作区记录 |
| **原生组件与 8 门语言** | 设置页全局 | 复用 DSH 官方 UI 原语自动适配浅色/深色主题，跟随宿主语言切换中、英、日、德、西、法、葡、俄 8 种界面语言 |

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 生态联动

`dsh-archive-manager` 与 DSH 原生侧栏归档及第三方插件（如 [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch)、[`dsh-active-top`](https://github.com/DDNdles/dsh-active-top)）**自动无缝协同**：

- **零迁移接管历史归档**：在 DSH 侧栏中归档的会话会实时同步到归档管理页，安装插件前已存在的原生归档无需导入即可直接浏览和恢复。
- **多工作区与远端权限一致**：恢复操作直接调用宿主原生的 `workspaces.unarchiveSession` 与 `remoteAccess` 权限模型，多端同步、受限远端会话及同名工作区均保持一致行为。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-archive-manager/
├── src/
│   ├── client/                   # 原生设置页、可折叠分组/多选/搜索/恢复领域逻辑、RPC 桥接与样式
│   └── host/                     # 宿主永久删除服务与 Typert RPC（dshArchiveManager）
├── locale/                       # 8 门 DSH 界面语言包（zh / en / ja / de / es / fr / pt / ru）
├── docs/                         # DSH 插件详情页文档与矢量预览图（DETAIL.zh.md / DETAIL.md / preview*.svg）
├── scripts/                      # esbuild 构建脚本（host ESM + client bundle）
└── tests/                        # 单元测试套件（分组/搜索/多选/恢复与宿主永久删除安全边界）
```

<details>
<summary>展开查看 3 种恢复范围与分组规则</summary>

| 操作 / 规则 | 触发条件 | 行为说明 |
| --- | --- | --- |
| **单条恢复** | 点击任意归档行尾的「恢复」 | 调用原生 `workspaces.unarchiveSession(id)`，将该会话原位恢复到原项目侧栏 |
| **恢复本组** | 未搜索且组内可恢复会话数 `> 1` | 按当前组内顺序逐条恢复该项目的全部可恢复归档，自动去重并跳过已恢复项 |
| **恢复筛选结果** | 搜索框非空且组内命中可恢复会话 `> 1` | 仅恢复当前分组中命中搜索条件的会话，不影响同组中未命中的其他归档 |

</details>
