![DSH 原生模型设置与 11 路本地反代扩展预览](preview.zh.svg)

## 功能亮点

- **原生设置保持完整**：不禁用或覆盖 DSH 0.3 的官方 Models 页面；供应商卡片、模型编辑器与连接设置继续由 DSH 管理。
- **官方扩展槽集成**：使用经上游声明的 `settings.models.footer` 有序列表槽，在原生设置页底部嵌入插件面板。
- **自定义兼容接口**：在插件面板中使用 DSH 官方组件配置路由 ID、显示名称、Base URL、协议与 API Key。
- **内置 11 个 Magpie 同款本地反代**：严格按照 `dsh-session-import` 顺序集成 **Codex、ZCode、Qoder、Qoder CN、WorkBuddy、WorkBuddy AI、Claude Code、Cursor、OpenCode、Kiro、Kimi Code**，内置轻量回环反代网关，支持自动探测并安全导入本机 Magpie / CLI 现有登录态或直接浏览器/设备码登录，一键同步模型至 DSH。
