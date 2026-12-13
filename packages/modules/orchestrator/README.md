<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <img alt="dsh-orchestrator — DeepSeek Harness 模型编排" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node ≥24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.3.0-rc.1" src="https://img.shields.io/badge/dsh-0.3.0--rc.1-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="src/host/engine.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-orchestrator/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/DDNdles/dsh-orchestrator/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-orchestrator"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-orchestrator?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-orchestrator/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-orchestrator?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
</p>
<p><img alt="DeepSeek Harness" src=".github/assets/logo-dsh.png" width="22" height="22" align="absmiddle" /> &nbsp;<strong>DeepSeek Harness</strong></p>
<p><strong>简体中文</strong> · <a href=".github/i18n/README.en.md">English</a></p>
<p>
  <a href="#核心架构">01 核心架构</a> &nbsp;&nbsp;
  <a href="#安装与使用">02 安装与使用</a> &nbsp;&nbsp;
  <a href="#能力与界面">03 能力与界面</a> &nbsp;&nbsp;
  <a href="#权限与行为">04 权限与行为</a> &nbsp;&nbsp;
  <a href="#仓库结构">05 仓库结构</a>
</p>
</div>

面向 **DeepSeek Harness（DSH）** 的**同回合双模型编排插件**。从输入框的模型选择菜单打开「模型编排」，为规划和执行分别选择模型与推理强度。规划模型先只读查看项目；需要改动时，把计划交给执行模型继续完成。都在原会话里，不需要再开一个 Agent 或手动切模型。

<p align="center"><img alt="模型选择菜单中的编排入口与下钻子菜单示意" src="docs/preview.zh.svg" width="100%" /></p>

> 上图是界面示意，`Model A` / `Model B` 是占位。插件只使用 DSH 中已配置的模型，不连接 Antigravity 或 MiniMax；灵感来自「只读规划 → 同回合交接 → 卡点回退」的双模型协作模式，并非对任何厂商内部实现的复刻。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

| 阶段 | 行为 |
| --- | --- |
| **只读规划** | 规划模型使用 DSH 的 `read`、`glob`、`grep`；纯问答、代码评审和明确的只规划请求可以直接答复。 |
| **同回合交接** | 规划模型用 `orchestrator_handoff` 提交计划和验证步骤；执行模型在同一个回合接管。 |
| **执行与验证** | 执行模型沿用当前 DSH 工具、沙箱和审批，完成修改、验证与最终总结。 |
| **有界回退** | 遇到设计卡点可调用 `orchestrator_replan`；完全相同的 `bash` / `pwsh` 前台命令在不同步骤连续非零退出也会自动回退。每回合至多回退两次。 |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

已发布至 npm（[`@ddnoodles/dsh-orchestrator`](https://www.npmjs.com/package/@ddnoodles/dsh-orchestrator)），推荐直接一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-orchestrator

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-orchestrator
```

- **运行要求：** DeepSeek Harness `0.3.0-rc.1`（Desktop / Web），源码构建需要 Node.js `≥24`。
- 从 [GitHub Releases](https://github.com/DDNdles/dsh-orchestrator/releases) 下载发布包，或从源码构建。将包添加到 DSH「设置 → 插件」后重启；使用 CLI 时，将 `x.y.z` 替换为包的版本号：

```bash
dsh plugin --profile desktop add ./ddnoodles-dsh-orchestrator-0.1.11.tgz
# Web 版本改用 --profile web。
```

1. 先在 DSH 配置至少一个可用的模型。点击输入框下方的当前模型名称，在模型选择菜单里点击 **模型编排**。
2. 在同一张下拉卡片里，依次进入 **规划模型** 和 **执行模型** 选取模型。模型支持时可独立设置推理强度，再点击 **保存模型组合**。
3. 保存模型组合后，在编排子菜单里打开 **在此会话中启用**，再发送一条新消息。关闭它即可让后续新回合回到原模型。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 能力与界面

- **默认关闭、会话级控制。** 菜单项右侧显示当前会话的编排状态。模型组合会保存在本机，启用状态不会跨 Host 重启保留。
- **菜单按内容展开。** 长模型名称优先完整显示，窄窗口中自动换行；长选项列表仅纵向滚动。
- **两个角色独立选路。** 支持从不同提供方选模型，也可给同一模型配置不同推理强度。模型和推理设置都相同时，走单模型，不增加交接。
- **不影响当前工作。** 回合开始时冻结模型组合；本回合完成、取消或报错后，恢复插件接管前的会话模型。后续会话模型选择不会被插件强制覆盖。

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 权限与行为

规划阶段禁止执行写入、Shell 或委派工具，执行阶段不提升任何权限。插件不创建新会话，不保存对话正文；**同一会话的上下文和交接计划会由 DSH 发送给两个选中的提供方**，跨提供方切换也可能增加费用和延迟。模型须具备可用的上下文窗口；使用自定义提供方时，请在 DSH 中正确声明模型的 `contextWindow`。路由失效或原生切换失败会走 DSH 错误流程，不静默换用其他模型。自动回退只识别受支持的命令结果，不承诺识别后台任务、每种测试框架诊断或所有设计冲突。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

| 路径 | 内容 |
| --- | --- |
| [`src/host`](src/host) | 回合状态、工具限制、模型交接、RPC 与本地设置 |
| [`src/client`](src/client) | 模型与推理强度子菜单，复用 DSH 原生菜单项、分组、搜索框和开关 |
| [`tests`](tests) | 状态机、持久化和打包客户端测试 |
| [`docs`](docs) | 双语界面示意 |

```bash
npm ci
npm run verify
npm pack
```

视觉资产可用 `node scripts/artwork.mjs` 重新生成。许可证：[Apache-2.0](LICENSE)。依赖及品牌说明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
