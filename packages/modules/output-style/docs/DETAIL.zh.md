![DeepSeek Harness 输出风格设置与卡片示意图](preview.zh.svg)

## 功能亮点

- **六种输出风格**：完整复刻 Claude Code 的 **默认 / 简洁 / 讲解 / 学习 / 主动** 五种风格，并新增 DSH 独有的 **建议（Suggest）** 模式——较大任务先给出最佳工作流、依赖选择与实现方案，确认后再执行；小改、提问与闲聊照常直接处理。
- **原生系统提示注入**：通过 `systemPrompt.section` 注册在 `DEPLOYMENT_PERSONA_SUFFIX` 之前（order 10150），作为 `system/message` 记入会话日志，切换风格从下一条消息起生效，`in-history` 路由下不破坏提示缓存。
- **Insight / Learn / Suggest 卡片**：讲解、学习、建议模式让模型输出 `dsh-insight` / `dsh-learn` / `dsh-suggest` 结构化代码块，客户端通过对话渲染插槽显示单色批注；未安装插件或宿主没有该插槽时仍以普通代码块可读。
- **设置页**：在 DSH 设置中一键切换风格、开关卡片、选择是否作用于子代理、追加自定义指令，并实时预览将注入的完整提示文本。
