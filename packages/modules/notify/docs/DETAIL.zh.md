![DeepSeek Harness 任务完成通知示意图](preview.zh.svg)

## 功能亮点

- **专注单一职责，安装即用**：仅做一件事——在 DeepSeek Harness 主会话任务完成（`turn/end` 且 `reason.kind === "completed"`）时，立即发送一条干净的系统原生桌面通知，附带项目目录名、回复摘要与耗时；无冗余规则、无斜杠命令、无多余侧边栏图标。
- **跨平台原生桌面通知，零运行时依赖**：直接调用操作系统原生通知通道——Windows 使用 WinRT Toast（优先挂载 DeepSeek Harness AppID），macOS 使用 `osascript`，Linux 使用 `notify-send`；CLI、Web 与 Desktop 客户端统一在宿主侧触发，免浏览器授权弹窗，也避免多标签重复提醒。
- **智能过滤降噪**：自动跳过子智能体（`subagent` / `delegationDepth > 0`）、用户中断（`aborted`）及非完成状态，并对同一会话轮次去重，仅在真正完成任务时打扰你。
