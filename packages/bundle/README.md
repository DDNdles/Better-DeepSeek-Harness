<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="Better DeepSeek Harness" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="packages/bundle/package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://github.com/DDNdles/Better-DeepSeek-Harness/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/DDNdles/Better-DeepSeek-Harness/ci.yml?branch=main&style=flat-square&labelColor=24292F&label=CI" /></a>
</p>
</div>

面向 **DeepSeek Harness (DSH)** 的一站式全家桶插件合集。将 21 个独立 `dsh-*` 插件收拢为单一 pnpm Monorepo（通过 `git subtree` 完整保留全部上游提交历史），构建输出**单个零运行时依赖的 `.tgz` 插件包**，提供模块级热启停开关、Cordis 子 Fiber 故障隔离、旧版独立插件自动冲突跳过，以及复用官方 `@deepseek-ai/dsh-client-ui-primitives` 的总控设置页。

## 核心架构

| 层级 | 路径 | 说明 |
| --- | --- | --- |
| **共享底座** | `packages/shared` | 21 模块注册表与分类元数据、旧插件冲突检测、Cordis 子 Fiber 故障隔离封装、统一 `dsh-primitives` 与 Typert 类型声明 |
| **上游模块源** | `packages/modules/*` | 全部 21 个独立仓库通过 `git subtree` 无修改导入，保留完整 commit 历史 |
| **聚合插件包** | `packages/bundle` | 输出单个 `better-deepseek-harness-x.y.z.tgz`（单 Host + 单 Client，0 sourcemap，0 外部运行时依赖），内置 `bdshControl` RPC 与「设置 → Better DSH」总控页 |
| **构建与门禁** | `scripts/` & `.github/workflows/` | 统一 esbuild 打包（含纯 JS 客户端适配器）、跨模块冲突检测门禁、Cordis 端到端集成测试、Push/PR CI 与 Tag 自动发版 |

## 集成进度（21 个模块）

| 分组 | 已接入（Phase 1） | 已导入待接入（Phase 2 / 3） |
| --- | --- | --- |
| **模型与编排** | — | `model-hub`、`orchestrator`、`workflow`、`autocompact`、`toolsearch` |
| **对话与侧栏** | `sidebar-chat`、`side-question` | `turn-rail`、`followups`、`output-style`、`grill-me`、`office-annotate` |
| **工作区与会话** | — | `active-top`、`archive-manager`、`session-import`、`share` |
| **配置与通知** | `notify` | `skill-manager`、`agent-md` |
| **统计与清理** | — | `usage`、`clean` |

## 本地开发与验证

```bash
pnpm install
pnpm run verify
```

验证通过后，可在 `.tmp-install/pack/better-deepseek-harness-<version>.tgz` 获取可直接拖入 DSH Desktop「设置 → 插件 → 从文件安装」的离线安装包。

## 许可证

[Apache-2.0](LICENSE)
