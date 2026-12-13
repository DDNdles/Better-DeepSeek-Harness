<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-grill-me" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="index.js"><img alt="Command /grill-me" src="https://img.shields.io/badge/command-%2Fgrill--me-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="skills/grill-me/SKILL.md"><img alt="Skill grill-me" src="https://img.shields.io/badge/skill-grill--me-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-grill-me"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-grill-me?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-grill-me/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-grill-me?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#能力与交互">03 能力与交互</a> &nbsp;&nbsp;
  <a href="#生态联动">04 生态联动</a> &nbsp;&nbsp;
  <a href="#仓库结构">05 仓库结构</a>
</p>
</div>

面向 **DeepSeek Harness (DSH)** 的**审问式需求澄清插件**。将 Antigravity 的 `/grill-me` 交互式追问工作流引入 DSH，注册为一个原生技能（`grill-me`）和一个斜杠命令（`/grill-me`）。在你抛出模糊想法或方案时，Agent 不再急于猜着写代码，而是先自行核查代码库事实，再沿决策树逐枝追问并附上推荐选项，直到所有关键决策达成共识并输出结构化决策摘要。

<p align="center">
  <img alt="dsh-grill-me 审问流程预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界与致谢**：插件坚持极简职责边界——**零外部依赖、零常驻系统提示污染、只注册 1 个技能与 1 个斜杠命令**，不改动普通对话行为，不新增独立侧边栏固化页面。交互理念致敬 Google Antigravity 原生 `/grill-me` 工作流及 Matt Pocock 的 `grill-me` 技能范式；完整许可见 [LICENSE](LICENSE)。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

| 层级 | 核心组件 | 职责说明 |
| --- | --- | --- |
| **双入口注册** | `index.js`（`inject = ['skills', 'commands']`） | 通过 `ctx.effect(...)` 注册原生 `grill-me` 技能与 `/grill-me` 斜杠命令，支持参数提示与附件上传，卸载或 HMR 时干净回滚；若宿主已注册同名命令则记录告警安全避让 |
| **技能规范** | `skills/grill-me/SKILL.md` | 内置 Antigravity `/grill-me` 审问规则：动手前只读不改代码、先查证仓库事实再问决策、按决策树逐枝追问、每题提供 `(Recommended)` 推荐项、收敛输出决策摘要 |
| **零冗余注入链路** | `dsh-tool-skill` 手势联动 + 极简 profile 回退 | `/grill-me` 处理器通过 `agent.followup(...)` 发送带 `/grill-me` 手势与附件的标准 `user` 消息，由 DSH 自动注入规范 `<skill_content>`；若 profile 未挂载 `dsh-tool-skill` 则自动内联回退 |
| **前端外观与元数据** | `client.js` + `icon.svg` + `locale/*.json` + `docs/` | 为 `/` 菜单中的 `/grill-me` 提供原生线框图标、8 门语言标题/简介与本地化模糊搜索（如输入 `/需求`、`/追问`），并附带插件详情页、矢量预览图与 `SKILL.md` 侧边栏预览 |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | 同时兼容 CLI、Web、Desktop 与 ACP 客户端 |
| Node.js | `>= 24.0.0` | 纯 Node ESM 运行时，零外部依赖、无需构建 |
| DSH `/plan` · [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)（推荐可选） | — | 先用 `/grill-me` 厘清全部决策，再无缝衔接 `/plan` 或 `/workflow` 落地执行 |

### 安装插件

已发布至 npm（[`@ddnoodles/dsh-grill-me`](https://www.npmjs.com/package/@ddnoodles/dsh-grill-me)），推荐直接一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-grill-me

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-grill-me
```

可直接从 [Releases](https://github.com/DDNdles/dsh-grill-me/releases) 下载最新 `ddnoodles-dsh-grill-me-0.1.7.tgz`，或从源码自行打包：

```bash
git clone https://github.com/DDNdles/dsh-grill-me.git
cd dsh-grill-me
npm run verify
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-grill-me-0.1.7.tgz
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `.tgz` 包，或在客户端退出后使用内置 CLI 安装并重启：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-grill-me-0.1.7.tgz"
```

安装重启后：
1. 在客户端 **设置 → 插件** 中确认 **审问式需求澄清（Grill Me）**（`dsh-grill-me`）已处于启用状态。
2. 在任意对话输入 `/grill-me <你的模糊想法或方案>`（也支持附带架构图/需求文档），或直接输入裸 `/grill-me` 对当前讨论的方案发起追问：

```text
# 1. 携带具体需求触发审问
/grill-me 重构我们的鉴权中间件，平滑支持 OIDC 令牌校验

# 2. 围绕当前会话已经讨论的方案直接追问
/grill-me

# 3. 与 /plan 联动：先审问清楚，再出结构化执行计划
/plan
/grill-me 设计一个支持离线同步的本地笔记同步引擎
```

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 能力与交互

| 能力 / 触点 | 触发方式 | 特性说明 |
| --- | --- | --- |
| **斜杠命令 `/grill-me`** | 输入框 `/` 菜单或直接键入 | 支持可选主题参数 `[<plan, idea, or topic>]` 与图片/文件附件（`attachments: true`）；空参自动围绕当前会话话题开问 |
| **原生技能 `grill-me`** | `<available_skills>` 目录 / 模型自主调用 | 即使未输入斜杠命令，只要用自然语言要求“审问/追问这个方案”，模型也能自动通过 `skill` 工具加载 `grill-me` |
| **事实自查与决策分离** | 只读工具优先 | 凡是能从代码库、配置、Git 历史或文档查证的事实均由 Agent 自行核查，只向用户追问真正的偏好与权衡 |
| **决策树逐枝追问** | `ask_user_question` 卡片或简洁文本 | 按目标 → 场景 → 架构 → 约束 → 边界 → 验收逐层推进，每轮 1 个焦点问题（或最多 2–3 个紧耦合问题），每题均附 `(Recommended)` 推荐选项 |
| **结构化决策摘要** | 全部分支收敛或用户喊停 | 审问期间严禁修改项目文件；完成后汇总目标范围、已确认事实、已达成决策、约束边界与验收标准，等待确认后再动手 |

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 生态联动

`dsh-grill-me` 与 DSH 原生能力及其他社区插件**零硬依赖自然配合**：

- **与 DSH 原生 `ask_user_question` 联动**：会话启用用户提问工具时，优先通过交互式多选/单选卡片呈现决策项与首项推荐答案；未启用时自动退回清爽纯文本。
- **与 DSH 原生 `/plan` 模式联动**：先 `/grill-me` 消除全部隐藏假设，再将收敛后的决策摘要直接交棒给 `/plan` 生成可执行蓝图。
- **与 [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) 联动**：复杂多智能体任务可先用 `/grill-me` 敲定目标、分工与验收口径，再用 `/workflow` 编排并行子智能体落地执行。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-grill-me/
├── index.js                  # Cordis 宿主入口：注册 grill-me 技能与 /grill-me 斜杠命令
├── client.js                 # 客户端装饰：为 / 菜单提供原生图标、8 门语言标题/简介与中文模糊检索
├── skills/grill-me/SKILL.md  # Antigravity /grill-me 审问式需求澄清技能正文
├── cordis.patch.yml          # Cordis bundle 声明
├── icon.svg                  # 64×64 极简线框蓝审问图标
├── locale/                   # 8 门 DSH 界面语言包（zh / en / ja / de / es / fr / pt / ru）
├── docs/                     # DSH 插件详情页文档与矢量预览图（DETAIL.zh.md / DETAIL.md）
├── test.mjs                  # 零依赖 Node 单元测试（技能解析、命令派发、回退逻辑、8 语言清单校验）
└── package.json              # DSH bundle 元数据
```

<details>
<summary>展开查看注册契约与审问决策树阶段一览</summary>

| 类别 | 标识 / 阶段 | 说明 |
| --- | --- | --- |
| **注册技能** | `grill-me` | `source: 'bundled'`，`modelInvocable: true`，`userInvocable: true`，支持侧边栏预览 `skills/grill-me/SKILL.md` |
| **注册命令** | `/grill-me` | `definitionId: 'dsh-grill-me'`，`input: { hint: '[<plan, idea, or topic>]', attachments: true }` |
| **阶段 1** | 目标与非目标 | 明确核心问题、成功定义与明确排除的范围 |
| **阶段 2** | 用户与核心流程 | 厘清使用角色、调用入口与关键交互路径 |
| **阶段 3** | 架构与数据边界 | 确定模块职责、接口契约与状态持久化边界 |
| **阶段 4** | 硬约束与权衡 | 明确性能、兼容性、安全与优先级取舍 |
| **阶段 5** | 边界与失败模式 | 覆盖异常路径、降级策略与回滚安全边界 |
| **阶段 6** | 验收标准与交棒 | 收敛输出结构化决策摘要，等待确认后进入实现或 `/plan` |

</details>
