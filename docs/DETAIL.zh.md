![设置 → 通用中的 Agent 指令（AGENTS.md）入口与原生弹窗分栏编辑器示意图](preview.zh.svg)

## 功能亮点

- **直嵌「设置 → 通用」**：挂载至 DSH 官方 `settings.general.item` 槽位，不额外占用左侧边栏或新增设置分类；行内实时展示 `~/.dsh/AGENTS.md` 状态与工作区指令文件数量。
- **全原生 DSH 组件界面**：严格复用 `@deepseek-ai/dsh-client-ui-primitives`（`Modal`、`Menu`、`Pill`、`SegmentedControl`、`MarkdownText`、`PathLabel`、`Tag`、`Button`、`Tooltip`、`Toast`、`RiskConfirmation`），浅色与深色主题与宿主完全一致。
- **全局与工作区全覆盖**：完整对齐 `@deepseek-ai/dsh-agent-instructions` 发现规则——支持编辑主全局 `~/.dsh/AGENTS.md`、共享全局 `~/.agents/AGENTS.md`，以及各工作区的 `AGENTS.md`、`CLAUDE.md`、`AGENTS.local.md`、`CLAUDE.local.md`。
- **安全写入与预算感知**：支持编辑/分栏/预览三视图、`Ctrl/Cmd + S` 快捷保存、实时 UTF-8 字节数与 DSH 64 KB 单链上限监测、重复内容折叠提示、外部修改冲突保护与原子写入。
