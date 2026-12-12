<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-agent-md" src=".github/assets/hero.svg" width="100%" />
</picture>
<p>
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="src/host/service.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="src/client/AgentMdSettingsRow.tsx"><img alt="Native DSH Primitives" src="https://img.shields.io/badge/ui-DSH_primitives-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-agent-md"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-agent-md?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-agent-md/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-agent-md?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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

面向 **DeepSeek Harness (DSH)** 的**原生 `AGENTS.md` / `CLAUDE.md` 注入指令编辑器插件**。无需切出客户端手改隐藏目录文件，直接在原生「设置 → 通用」中即可查看、创建、编辑与预览注入到 DSH 会话上下文的全局与工作区指令文件（`~/.dsh/AGENTS.md`、`~/.agents/AGENTS.md` 及各项目 `AGENTS.md` / `CLAUDE.md` / `AGENTS.local.md` / `CLAUDE.local.md`），内置 DSH 64 KB 字节预算监测、去重状态提示、外部修改冲突保护与原子写入。

<p align="center">
  <img alt="Agent 指令设置入口、分栏编辑器及指令文件下拉菜单" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界与说明**：插件坚持零自定义会话事件与最小侵入原则——设置项直接注册至官方 `settings.general.item` 槽位（不额外新增左侧导航页），前端界面 100% 复用 `@deepseek-ai/dsh-client-ui-primitives` 原生组件与 `--dsw-alias-*` 主题令牌；宿主严格按白名单目标 ID 读写并强制所有者权限校验，不接受任意路径传入。完整归属见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 [LICENSE](LICENSE)。

<img alt="01" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

| 层级 | 核心组件 | 职责说明 |
| --- | --- | --- |
| **目标与预算引擎** | `src/core/targets.ts` + `budget.ts` + `templates.ts` | 完整对齐 `@deepseek-ai/dsh-agent-instructions` 的目标标识、候选项优先级（`AGENTS.md` / `CLAUDE.md` / `*.local.md`）、`trimmedInstructionDigest` 去重规则、64 KB 单链字节预算评估与双语模板 |
| **安全宿主服务** | `src/host/service.ts` | 基于 `@deepseek-ai/dsh-home-paths` 与宿主 `workspaces` 注册表发现全局及项目指令文件；提供白名单目标校验、1 MB 源文件上限保护、SHA-256 乐观并发冲突检测与临时文件原子落盘 |
| **Typert RPC 通道** | `src/host/rpc.ts` + `src/client/rpc.ts` | 暴露 `dshAgentMd` 远程服务（`overview` / `read` / `save` / `delete`），所有写操作强制 `owner + answer` 权限校验，同时兼容 Web 与 Desktop 客户端 |
| **通用设置原生界面** | `src/client/index.tsx` + `AgentMdSettingsRow.tsx` | 挂载至原生 `settings.general.item` 槽位；采用官方 `Modal`、`Menu`、`Pill`、`SegmentedControl`、`MarkdownText`、`PathLabel`、`Tag`、`Button`、`Toast`、`RiskConfirmation` 构建完整编辑器 |

<img alt="02" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 运行要求

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| <img alt="DSH" src=".github/assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | 同时兼容 CLI、Web 与 Desktop 客户端 |
| Node.js | `>= 24.0.0` | 原生 ESM 运行时与打包构建 |
| `@deepseek-ai/dsh-agent-instructions`（DSH 内置） | 自动联动 | 保存后由 DSH 官方指令加载器自动注入到新会话及后续同步中 |

### 安装插件

已发布至 npm（[`@ddnoodles/dsh-agent-md`](https://www.npmjs.com/package/@ddnoodles/dsh-agent-md)），推荐直接一键安装：

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-agent-md

# Desktop 客户端（退出 Desktop 后执行）
dsh plugin --profile desktop add @ddnoodles/dsh-agent-md
```

可从 [Releases](https://github.com/DDNdles/dsh-agent-md/releases) 下载已发布版本。下方命令从源码构建并安装 `0.1.2`：

```bash
git clone https://github.com/DDNdles/dsh-agent-md.git
cd dsh-agent-md
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
```

**方式一：CLI / Web profile 安装**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-agent-md-0.1.3.tgz
node scripts/verify-profile.mjs --profile web
```

**方式二：Desktop 客户端安装**

在客户端 **设置 → 插件 → 从文件安装** 中选择 `.tgz` 包，或在客户端退出后使用内置 CLI 安装并重启：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-agent-md-0.1.3.tgz"
node scripts/verify-profile.mjs --profile desktop
```

安装重启后即刻自动生效：
1. 打开 **设置 → 通用**，找到 **Agent 指令** 设置项。此处会显示已配置的工作区指令文件数量。
2. 点击 **编辑指令** 弹出原生编辑器：通过顶部下拉菜单切换主全局（`~/.dsh/AGENTS.md`）、共享全局（`~/.agents/AGENTS.md`）或任意已注册工作区的 `AGENTS.md` / `CLAUDE.md` / `AGENTS.local.md` / `CLAUDE.local.md`，支持 `Ctrl/Cmd + S` 快捷保存。

<img alt="03" src=".github/assets/route-03.svg" width="100%" />

## 能力与界面

| 界面 / 能力 | 位置 | 特性说明 |
| --- | --- | --- |
| **通用设置摘要行** | 设置 → 通用（`settings.general.item`） | 展示工作区指令计数，点击右侧按钮打开编辑器 |
| **全局与工作区切换** | 原生 `Menu` + `Pill` 候选条 | 按 DSH 注入优先级列出 `~/.dsh/AGENTS.md`、`~/.agents/AGENTS.md` 及全部已注册工作区；工作区内一键切换 4 类候选文件并标示存在绿点 |
| **编辑 / 分栏 / 预览三视图** | 原生 `SegmentedControl` + `MarkdownText` | 支持纯编辑、左右实时分栏与纯预览；预览直接调用 DSH 原生 `MarkdownText`，排版与对话气泡一致 |
| **64 KB 预算与去重感知** | 底部状态栏 + `Tag` 徽章 | 按 UTF-8 实时统计字节数与行数，对照 DSH 单链 64 KB 上限在 80% / 100% 时自动预警；当两份文件 trim 后内容一致时自动标示去重来源 |
| **冲突保护与原子写入** | 宿主 `AgentMdService` + `RiskConfirmation` | 保存前校验 SHA-256 哈希，若被外部工具（如 Magpie 或编辑器）修改则提示「加载磁盘版本 / 强制覆盖」；删除前需经官方二次风险确认 |
| **快捷操作与模板** | 工具栏 + 快捷键 | 支持一键插入中英文推荐模板、复制绝对路径、从磁盘刷新、`Tab` 缩进与 `Ctrl/Cmd + S` 保存，切换目标或关闭时自动拦截未保存改动 |

<img alt="04" src=".github/assets/route-04.svg" width="100%" />

## 生态联动

`dsh-agent-md` 与 DSH 官方指令加载机制及常用社区插件（如 [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch)、[`dsh-skill-manager`](https://github.com/DDNdles/dsh-skill-manager)）**自动无缝协同**：

- **与 `@deepseek-ai/dsh-agent-instructions` 原生对齐**：直接读写 DSH 官方识别的 `$DSH_HOME/AGENTS.md`、`$DSH_AGENTS_HOME/AGENTS.md` 与工作区候选文件，零重复注入、零劫持提示词链路，卸载插件后所有已保存的 `AGENTS.md` 文件完整保留并继续生效。
- **与外部记忆同步工具和平共处**：当 `~/.dsh/AGENTS.md` 同时被外部工具更新时，内置的 SHA-256 乐观并发保护会及时拦截过时保存，避免意外覆盖外部写入的记忆块。

<img alt="05" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-agent-md/
├── src/
│   ├── core/                     # 纯领域逻辑：目标 ID 校验、UTF-8 字节预算与去重摘要、推荐模板
│   ├── host/                     # Cordis 插件入口、安全白名单文件服务（原子写入/冲突检测）与 Typert RPC
│   └── client/                   # 挂载至 settings.general.item 的原生设置行与官方原语分栏编辑器弹窗
├── locale/                       # 8 门 DSH 界面语言包（zh / en / ja / de / es / fr / pt / ru）
├── docs/                         # DSH 插件详情页文档与矢量预览图（DETAIL.zh.md / DETAIL.md / preview*.svg）
├── scripts/                      # build / verify / verify-profile
└── tests/                        # 3 个测试套件（核心引擎 + 宿主文件并发/安全 + 真实 DSH 上下文打包激活校验）
```

<details>
<summary>展开查看 4 个 Host RPC 端点（<code>dshAgentMd</code>）</summary>

| 端点 | 权限 | 作用 |
| --- | --- | --- |
| `dshAgentMd/overview` | 只读 | 扫描 `~/.dsh/AGENTS.md`、`~/.agents/AGENTS.md` 及宿主已注册工作区的指令文件状态、字节预算与去重信息 |
| `dshAgentMd/read` | 只读 | 按白名单 `targetId` 读取目标指令文件内容、SHA-256 哈希与所属链路字节统计（超 1 MB 源文件上限自动拒绝） |
| `dshAgentMd/save` | 仅所有者 | 校验 `expectedHash` 防止外部修改覆盖（支持 `force` 强制覆盖），通过临时文件原子写入磁盘并自动创建父目录 |
| `dshAgentMd/delete` | 仅所有者 | 校验白名单常规文件与 `expectedHash`，安全删除指定指令文件并返回最新元数据 |

</details>
