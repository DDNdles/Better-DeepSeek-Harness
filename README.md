<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-active-top" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="client.js"><img alt="Pure Client UI" src="https://img.shields.io/badge/surface-client_UI-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-active-top"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-active-top?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-active-top/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-active-top?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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

面向 **DeepSeek Harness (DSH)** 的**活跃项目与活跃对话自动置顶插件**。实时感知真正开始工作（运行转圈、子智能体执行、待审批/提问交互）的会话，**全自动**将包含运行中对话的项目以及该对话本身平稳排序至左侧边栏最前；仅点击查看闲置对话绝不误触重排，同时支持分组视图、项目树嵌套视图与平铺列表，**零额外界面、零配置开箱即用**。

<p align="center">
  <img alt="活跃对话自动置顶界面预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界与原则**：插件坚持零侵扰轻量原则——**零外部依赖、无需构建步骤、不新增设置页或额外侧边栏页面、不篡改会话真实时间戳、不破坏手动拖拽与归档/置顶语义**。拖拽侧边栏期间自动暂停重排，卸载或停用即干净回收全部监听器与样式表；完整许可见 [LICENSE](LICENSE)。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

| 层级 | 核心组件 | 职责说明 |
| --- | --- | --- |
| **活跃信号感知** | `sessions.list` + `uiSession.sessionStatus` + `workspaces.list` | 实时聚合主会话运行状态（转圈中）、直属子智能体运行计数与待确认交互（`approval` / `plan-review` / `question`），仅在会话真正开始工作时触发置顶，点击闲置对话不误触 |
| **项目原生重排** | `computePromotedWorkspaceOrder` + `planInsertBeforeMoves` + `workspaces.insertBefore` | 计算最小前缀移动步数，通过 DSH 原生 `workspaces.insertBefore` 平滑上浮活跃项目并持久化到宿主；在 `workspace-tree` 嵌套树模式下同步上浮祖先路径 |
| **对话双模置顶** | 作用域 CSS Flex `order` + `viewStore.actions.syncSessionOrders` | 在默认的「按更新时间」模式下通过精准作用域样式将活跃对话置顶而不污染 `updatedAt`；在「手动排序」模式下同步更新原生视图状态，全视图一致生效 |
| **零 UI 与防冲突** | 拖拽防抖守卫 + 权限检查 + 单次展开记忆 | 不向设置页或侧边栏注入任何额外控件；拖拽侧边栏期间及落点冷却期内自动暂停重排，绝不与用户手动拖拽打架 |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | 同时兼容 Web 与 Desktop 客户端 |
| Node.js | `>= 20.0.0` | 纯 ESM 客户端插件，零外部依赖、无需构建 |
| [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) · [`dsh-sidebar-chat`](https://github.com/DDNdles/dsh-sidebar-chat)（可选） | — | 多项目并行跑动态工作流或子智能体时，正在执行的项目与会话自动浮至最前 |

### 安装插件

已发布至 npm（[`@ddnoodles/dsh-active-top`](https://www.npmjs.com/package/@ddnoodles/dsh-active-top)），推荐直接一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-active-top

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-active-top
```

可直接从 [Releases](https://github.com/DDNdles/dsh-active-top/releases) 下载最新 `ddnoodles-dsh-active-top-0.1.5.tgz`，或从源码自行打包：

```bash
git clone https://github.com/DDNdles/dsh-active-top.git
cd dsh-active-top
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-active-top-0.1.5.tgz
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `.tgz` 包，或在客户端退出后使用内置 CLI 安装并重启：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-active-top-0.1.5.tgz"
```

安装重启后即刻自动生效，**无需任何设置页或额外配置**：
1. 仅点击查看历史/闲置对话不会触发重排；当某个对话真正开始工作（出现运行转圈、子智能体执行或等待审批/提问）时，对应项目与该活跃对话会自动平稳排到左侧边栏最前。
2. 手动 Pin 置顶的对话默认始终保持在最前面（Pin 区内活跃对话仍优先）；拖拽项目或对话期间自动暂停重排。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 能力与界面

| 界面 / 能力 | 位置 | 特性说明 |
| --- | --- | --- |
| **活跃项目自动置顶** | 左侧边栏项目列表 | 仅当项目内有正在工作（运行转圈、子智能体运行或待审批/提问）的对话时自动上浮至最前；点击闲置对话不误触，闲置项目严格保持原有相对顺序 |
| **活跃对话自动最前** | 项目分组内 / 平铺列表 | 活跃对话自动排在所属项目与平铺列表的最前，同时保留新对话占位行与真实相对时间显示 |
| **项目树祖先联动** | 左侧边栏树形视图 | 在 `workspace-tree` 嵌套项目模式下，子目录项目活跃时自动连带其祖先目录同步浮至同级最前 |
| **一次性自动展开** | 折叠中的活跃项目 | 活跃对话出现在已折叠项目中时自动展开一次，方便立即查看；若用户随后再次手动折叠则不再反复打扰 |
| **手动置顶优先** | 项目内 / 平铺列表 | 默认保留手动 Pin 对话位于最前，Pin 区内活跃对话优先，其余活跃对话紧随其后 |
| **拖拽自动避让** | 左侧边栏交互 | 监听拖拽生命周期并在释放后保留冷却窗口，手动调整项目或对话顺序时自动暂停重排 |

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 生态联动

`dsh-active-top` 与 DSH 原生能力及其他社区插件**零硬依赖自然协同**：

- **与 [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) 协同**：在多个仓库并行运行多智能体工作流时，包含运行中子智能体或待答提问（`escalate`）的对话及其所属项目会自动浮到左侧边栏最前，不再漏看任何阻塞节点。
- **与 [`dsh-sidebar-chat`](https://github.com/DDNdles/dsh-sidebar-chat) 协同**：左侧边栏专注把当前活跃主会话与项目稳在最前，右侧边栏并行展开子智能体只读对话，左右分工互不干扰。
- **运行时调试桥接**：客户端挂载 `globalThis.__DSH_ACTIVE_TOP__`，提供 `getSettings()`、`updateSettings(patch)`、`resetSettings()`、`getState()` 与 `reconcileNow()` 以便自动化脚本或联调排查。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-active-top/
├── index.js                  # Cordis 宿主垫片：声明插件包并向浏览器分发 ./client
├── client.js                 # 核心客户端插件：活跃信号聚合、最小步数项目重排、双模对话置顶（零 UI 侵入）
├── cordis.patch.yml          # Cordis bundle 声明
├── icon.svg                  # 64×64 极简线框蓝活跃置顶图标
├── locale/                   # 8 门 DSH 界面语言包（zh / en / ja / de / es / fr / pt / ru）
├── docs/                     # DSH 插件详情页文档与矢量预览图（DETAIL.zh.md / DETAIL.md / preview*.svg）
├── test.mjs                  # 零依赖 Node 单元测试与集成测试（13 项覆盖运行中判定、排序、CSS、手动模式与生命周期）
└── package.json              # DSH bundle 元数据
```

<details>
<summary>展开查看默认排序规则与高级运行时参数（`__DSH_ACTIVE_TOP__`）</summary>

| 配置键 | 默认值 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 自动置顶总开关；关闭后立即清除排序样式并暂停监听 |
| `sortWorkspaces` | `true` | 通过原生 `workspaces.insertBefore` 将活跃项目自动排至最前 |
| `sortSessions` | `true` | 将活跃对话自动排至所属项目内及平铺列表最前 |
| `priorityMode` | `'runningOnly'` | 优先级策略：`runningOnly`（默认：仅真正工作/运行中置顶，点击闲置对话不重排）/ `runningFirst`（运行中优先，次选当前焦点）/ `currentFirst`（当前对话优先） |
| `autoExpandActive` | `true` | 活跃对话落在折叠项目内时自动展开一次（不与后续手动折叠对抗） |
| `promoteCompleted` | `false` | 是否将后台刚完成且带绿点提醒的未读对话也排至闲置历史之前 |
| `respectPinned` | `true` | 默认保持手动 Pin 会话位于活跃对话之前（Pin 区内活跃会话仍居最前）；关闭后活跃对话可排在闲置 Pin 之前 |

</details>
