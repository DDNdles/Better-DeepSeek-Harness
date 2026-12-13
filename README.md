<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-skill-manager" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="src/host/skill-manager.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="src/core/policy.ts"><img alt="Per-Workspace Skills" src="https://img.shields.io/badge/skills-per--workspace-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-skill-manager"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-skill-manager?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-skill-manager/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-skill-manager?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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

面向 **DeepSeek Harness (DSH)** 的技能管理插件。在 DSH「设置 → 技能」中管理已安装技能和社区技能市场，支持按工作区独立启用或禁用、安全卸载、畸形 `SKILL.md` 诊断，以及自定义公开技能市场来源。MCP 服务配置和探活由 DSH 的「连接器」管理。

<p align="center">
  <img alt="技能设置与社区市场预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界与致谢**：插件坚持零宿主补丁与安全第一原则，前端采用 DSH 原生 `--dsw-alias-*` 语义色板与明暗主题；卸载软链接或 Windows NTFS Junction 技能时只移除链接，不触碰源目录；卸载插件后恢复 `ctx.skills` 原生方法描述符。工作区覆盖、来源分组与畸形技能诊断部分参考 `zai-org/ZCode`，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 [LICENSE](LICENSE)。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

> **DSH 0.3** · 技能配置和技能市场位于「设置 → 技能」。MCP 服务器配置位于「连接器」。

## 核心架构

| 层级 | 核心组件 | 职责说明 |
| --- | --- | --- |
| **策略与解析引擎** | `src/core/policy.ts` + `frontmatter.ts` | 跨平台规范路径与 `fs:<baseDir>:<name>` 技能键、工作区精确/祖先前缀覆盖解析、`SKILL.md` 前置 YAML 校验与诊断 |
| **技能宿主治理** | `src/host/skill-manager.ts` + `store.ts` | 通过 `ctx.effect` 无损包覆 `ctx.skills.snapshot`/`list`/`get` 并注册空同步 Provider 触发 `control.invalidate()`；扫描全局与项目 `.dsh/skills` / `.agents/skills` 及内置预设技能；内置 `lstat` 软链/Junction 保护卸载与原子状态落盘 |
| **原生设置页** | `src/client/SkillsSettingsPage.tsx` | 在「技能」页面管理已安装技能与技能市场，通过 `dshSkillManager` Typert RPC 与宿主通信 |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | 同时兼容 CLI、Web 与 Desktop 客户端 |
| Node.js | `>= 24.0.0` | 原生 ESM 运行时与构建打包 |
| [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch)（推荐搭配） | — | 由 ToolSearch 管理工具的按需加载设置 |

### 安装插件

DSH 0.3 兼容版使用 npm `next` 标签（[`@ddnoodles/dsh-skill-manager`](https://www.npmjs.com/package/@ddnoodles/dsh-skill-manager)）；DSH 0.2.x 用户继续使用兼容旧版，见仓库 [Releases](https://github.com/DDNdles/dsh-skill-manager/releases) 中标注的 0.2.x 版本。

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-skill-manager@next

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-skill-manager@next
```

可从 [Releases](https://github.com/DDNdles/dsh-skill-manager/releases) 下载与 DSH 版本对应的 `.tgz` 包，或从源码自行构建打包：

```bash
git clone https://github.com/DDNdles/dsh-skill-manager.git
cd dsh-skill-manager
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-skill-manager-0.3.7.tgz
node scripts/verify-profile.mjs --profile web
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `.tgz` 包，或在客户端退出后使用内置 CLI 安装并重启：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-skill-manager-0.3.7.tgz"
node scripts/verify-profile.mjs --profile desktop
```

安装重启后即刻自动生效：
1. 打开 **设置 → 技能**：顶部切换「全局默认」或任意工作区，单独开启/关闭技能、重置工作区覆盖、展开查看详情与目录文件、或安全卸载技能。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 能力与界面

| 界面 / 能力 | 位置 | 特性说明 |
| --- | --- | --- |
| **分工作区技能控制** | 设置 → 技能 | 自动同步 DSH 工作区列表并支持添加自定义目录；每个工作区独立维护「继承全局 / 强制启用 / 强制禁用」三态覆盖，支持按祖先目录匹配与一键重置 |
| **软链安全卸载与新建** | 设置 → 技能 | 针对全局/项目技能提供行内二次确认卸载；遇到符号链接或 Windows Junction 时明确标注并仅移除链接本身，绝不删除源目录；内置 `SKILL.md` 创建表单 |
| **技能市场** | 设置 → 技能 → 技能市场 | 在「技能」设置页顶部切换「已安装 / 技能市场」。默认同步 [`yzfly/awesome-dsh-skills`](https://github.com/yzfly/awesome-dsh-skills) 每日更新的 DSH 实测技能目录（仅收录通过 `SKILL.md` 校验的仓库，按 Star 排序，支持搜索、分页与刷新）；通过「管理来源」还可添加任意公开 GitHub 仓库与子目录。安装时实时固定提交哈希并校验文件完整性，不会自动执行脚本；移除来源不会卸载已安装技能。 |
| **畸形技能与遮蔽诊断** | 设置 → 技能 | 实时检测缺失 frontmatter、非法 kebab-case 名称、废弃字段与 YAML 语法错误，并提示同名高优先级技能遮蔽（Shadowed）来源 |

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 生态联动

`dsh-skill-manager` 与 DSH 原生能力及其他社区插件（如 [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch)、[`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)、[`dsh-autocompact`](https://github.com/DDNdles/dsh-autocompact)）**天然互补**：

- **搭配 `dsh-toolsearch` 使用**：由 `dsh-toolsearch` 按需加载工具，`dsh-skill-manager` 负责技能的工作区控制与市场管理。
- **搭配多仓库 / Magpie 软链技能生态使用**：将通用技能集中维护并通过软链/Junction 挂入 `~/.dsh/skills` 时，可为不同项目工作区独立开启或屏蔽特定技能，需要移除链接时也完全不用担心误删源仓库。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-skill-manager/
├── src/
│   ├── core/                     # 纯领域模块：技能类型、工作区覆盖策略与 SKILL.md 前置解析
│   ├── host/                     # Cordis 宿主入口、状态原子存储、ctx.skills 治理与 RPC
│   └── client/                   # 技能与技能市场设置页、DSH 样式表与 RPC/多语言封装
├── locale/                       # 8 门 DSH 界面语言包（zh / en / ja / de / es / fr / pt / ru）
├── docs/                         # DSH 插件详情页文档与矢量预览图（DETAIL.zh.md / DETAIL.md / preview*.svg）
├── scripts/                      # build / verify / verify-profile
└── tests/                        # 5 个测试套件（策略、校验、真实目录与软链卸载、真实 HTTP/SSE/Stdio 探活、打包激活校验）
```

<details>
<summary>展开查看 dshSkillManager RPC 端点一览</summary>

| 入口 | 类型 | 作用 |
| --- | --- | --- |
| `dshSkillManager/*` | Typert RPC | 技能市场浏览、安装和技能管理操作要求具备交互权限的 Owner。 |

</details>
