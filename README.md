<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero.svg" />
  <img alt="dsh-style-memory" src=".github/assets/hero.svg" width="100%" />
</picture>

<p>
  <a href="https://github.com/DDNdles/dsh-style-memory/releases"><img alt="Version" src="https://img.shields.io/badge/version-v0.1.1-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <img alt="DeepSeek Harness" src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4-3A7BE0?style=flat-square&labelColor=24292F" />
  <img alt="Architecture" src="https://img.shields.io/badge/pipeline-2--Phase%20Offline-3A7BE0?style=flat-square&labelColor=24292F" />
  <img alt="Zero Runtime Deps" src="https://img.shields.io/badge/runtime%20deps-0-3A7BE0?style=flat-square&labelColor=24292F" />
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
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
  <a href="#核心能力">03 核心能力</a> &nbsp;&nbsp;
  <a href="#隐私与工具">04 隐私与工具</a> &nbsp;&nbsp;
  <a href="#仓库结构">05 仓库结构</a>
</p>

</div>

**`dsh-style-memory`（表达风格记忆）** 是一款面向 DeepSeek Harness（DSH 0.3 / 0.4）的极简本地插件，借鉴 OpenAI Codex 的两阶段离线记忆蒸馏（Memories Phase 1 / Phase 2）架构：**不新增独立设置页，仅在「设置 → 通用设置 → 交互」中提供一个原生开关**。开启后直接复用 DSH 当前配置的模型路由，零额外 API Key，在本地自动学习你的**口头禅触发规则、纠偏习惯与表达风格**，并以 `< 8 KB` 渐进披露摘要自动注入后续新会话。

<p align="center">
  <img alt="表达风格记忆通用设置单开关预览" src="docs/preview.zh.svg" width="100%" />
</p>

> **设计边界与兼容性**：适配 DeepSeek Harness `>=0.3.0-rc.1 <0.5.0`（已在 `0.4.0-rc.1` 实机双会话端到端验证通过）；所有记忆严格存于本地 `<DSH_HOME>/dsh-style-memory/` 并自动脱敏凭据；注入摘要被明确界定为“历史风格数据而非系统指令”，当前轮次指令始终拥有最高优先级；零运行时外部依赖，单 `.tgz` 离线安装。

<img alt="01 ARCHITECTURE" src=".github/assets/route-01.svg" width="100%" />

## 核心架构

借鉴 Codex `codex-rs/memories` 的核心工程实践，将“单次提取”与“全局沉淀”解耦，避免一次随口说的话把长期画像污染：

```text
Root Session turn/end (跳过 subagent)
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│ Phase 1 · 单会话原话提取 (Quote-Oriented Extraction)       │
│  · 权重排序：用户消息 > 纠偏反馈 > 助手上下文               │
│  · 保留短原话（如 "只规划不执行" → 只出方案不改代码）        │
│  · 信号门控（No-op Gate）：无高信号直接跳过                │
│  · 仅写本地 rollouts/<session>.json，不直接改全局画像       │
└──────────────────────────────────────────────────────────┘
        │
        ▼  (按引用热度 usageCount + 时效性挑选 Top-N + 合并 ad_hoc 笔记)
┌──────────────────────────────────────────────────────────┐
│ Phase 2 · 全局热度归并 (Global Consolidation)              │
│  · 串行锁防并发损坏，LLM 离线不可用时自动降级本地确定性归并 │
│  · forget 笔记硬性剪枝，确保已遗忘规则永不从旧摘要复活      │
│  · 产出紧凑 memory_summary.md (< 8 KB, v1 头) + MEMORY.md  │
└──────────────────────────────────────────────────────────┘
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│ Read Path · 渐进披露注入 + 按需检索闭环                    │
│  · 会话启动仅注入紧凑 memory_summary.md（Data-only 边界）  │
│  · style_memory_lookup 按需查原话证据并累加 usageCount     │
│  · style_memory_note 支持对话中直接记住 / 更正 / 遗忘       │
└──────────────────────────────────────────────────────────┘
```

<img alt="02 INSTALLATION" src=".github/assets/route-02.svg" width="100%" />

## 安装与使用

### 方式一：npm 安装（推荐）

```bash
dsh plugin add @ddnoodles/dsh-style-memory
```

或在 DSH Desktop 中打开 **设置 → 插件 → 添加插件**，输入 `@ddnoodles/dsh-style-memory`。

### 方式二：GitHub Release 离线 `.tgz`

从 [Releases](https://github.com/DDNdles/dsh-style-memory/releases) 下载 `ddnoodles-dsh-style-memory-0.1.1.tgz` 后执行：

```bash
dsh plugin --profile desktop add ./ddnoodles-dsh-style-memory-0.1.1.tgz
```

> 安装后请**完全退出并重启 DSH Desktop**，使 Host 端工具、RPC 与系统提示词模块重新加载。完成后在 **设置 → 通用设置 → 交互** 中即可看到 **表达风格记忆** 单开关（默认开启）；日常对话中直接说“记住：以后我说 XX 就 YY”或“忘掉 XX 习惯”，模型会自动调用 `style_memory_note` 完成更新。

<img alt="03 CAPABILITIES" src=".github/assets/route-03.svg" width="100%" />

## 核心能力

| 能力模块 | 说明 | 对应 Codex 机制 |
| :--- | :--- | :--- |
| **极简通用设置单开关** | 零独立设置页，直接挂载到 **设置 → 通用设置 → 交互**（`settings.general.group.interaction.item`），一键启停 | Settings → Personalization 单开关 |
| **原话触发规则学习** | 保留用户真实措辞（如 `只规划不执行`、`接力`、`逐像素核查`），按“原话 → 默认行为”沉淀，拒绝空泛标签 | Phase 1 `Preference signals`（Quote-oriented） |
| **对话内自然增删改** | 无需打开表单，在对话中直接让助手记住、更正或遗忘某条习惯；`forget` 笔记会在归并时永久移除匹配条目 | `extensions/ad_hoc/notes/` |
| **引用热度自动淘汰** | 每次按需检索命中某条会话证据都会累加 `usageCount` 与 `lastUsedAt`，长期未用记录自动衰减退出 | Phase 2 `usage_count` + `max_unused_days` |
| **子代理天然隔离** | 默认不采集也不注入子代理会话，防止后台子代理污染你的个人说话习惯 | Root-session-only pipeline |

<img alt="04 PRIVACY & TOOLS" src=".github/assets/route-04.svg" width="100%" />

## 隐私与工具

### 本地数据目录（`<DSH_HOME>/dsh-style-memory/`）

- `memory_summary.md`：始终以 `v1` 开头、严控 `< 8 KB` 的注入摘要。
- `MEMORY.md`：完整带出处的风格手册（人类可读、可随时检查或清空）。
- `rollouts/*.json`：单会话提取证据与引用计数记录。
- `notes/ad_hoc.md` & `state.json`：用户显式笔记与插件开关状态。

### 模型侧按需工具（渐进披露）

| 工具名 | 用途 | 触发边界 |
| :--- | :--- | :--- |
| `style_memory_lookup` | 按关键词检索历史会话中的原话证据与范文，并递增命中记录的 `usageCount` | 仅当紧凑摘要不足以回答时按需调用 |
| `style_memory_note` | 记录用户显式说出的 `add` / `correct` / `forget` 规则并立即触发 Phase 2 归并 | 仅在用户明确要求记住/更正/忘掉时调用 |

### 安全边界

- **自动密钥脱敏**：所有写入磁盘的摘要、范文、笔记均经过 `redactSecrets`（拦截 Bearer Token、`sk-*`、`gh*_*`、`npm_*`、`github_pat_*`、私钥块及 URL 敏感参数）。
- **防 Prompt 注入**：注入摘要时显式声明仅作历史风格数据，不得覆盖当前轮次指令或系统安全约束。
- **Owner 权限校验**：修改开关、归并、增删笔记与重置等写 RPC 端点均受所有者权限守卫保护。

<img alt="05 REPOSITORY" src=".github/assets/route-05.svg" width="100%" />

## 仓库结构

```text
dsh-style-memory/
├── src/
│   ├── core/          # 类型定义、密钥脱敏、Phase 1/2 Prompt、确定性归并与检索
│   ├── host/          # DSH Host 入口、原子持久化、会话监听、LLM 管线、Tools & Typert RPC
│   └── client/        # 通用设置单开关行（settings.general.group.interaction.item）
├── locale/            # 8 语言字典（zh/en/ja/de/es/fr/pt/ru）及 meta.detail 绑定
├── docs/              # DSH 插件详情页（DETAIL*.md）与 640×300 矢量预览图
├── scripts/           # esbuild 无 sourcemap 构建、全量验证、版本联动脚本
├── tests/             # Core 单元测试、Host 集成测试、Client VM 冒烟测试
├── cordis.patch.yml   # DSH Cordis 声明式挂载清单
└── icon.svg           # 官方蓝渐变 36×36 透明矢量图标
```

<details>
<summary><strong>本地开发与验证命令</strong></summary>

```bash
npm install
npm run verify   # build -> typecheck -> typecheck:tests -> vitest
npm pack         # 生成零运行时依赖离线 .tgz
```

</details>

---

**License**: [Apache-2.0](LICENSE) · Contact: `zzl_stella05@mail.ustc.edu.cn`
