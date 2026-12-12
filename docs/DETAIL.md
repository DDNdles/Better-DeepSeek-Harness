![DeepSeek Harness output style settings and cards](preview.svg)

## Highlights

- **Six output styles**: the five Claude Code styles - **Default, Concise, Explanatory, Learning, Proactive** - plus a DSH-only **Suggest** mode that proposes the best workflow, dependencies and implementation for substantial tasks before executing, while small edits, questions and chat run directly.
- **Native system prompt injection**: registered via `systemPrompt.section` just before `DEPLOYMENT_PERSONA_SUFFIX` (order 10150) and logged as a `system/message`; switching applies from the next message and keeps the prompt cache on `in-history` routes.
- **Insight / Learn / Suggest cards**: the model emits `dsh-insight` / `dsh-learn` / `dsh-suggest` fenced blocks that the client renders as monochrome notes via the chat fence slot; without the plugin or slot they stay readable code blocks.
- **Settings page**: switch style, toggle cards, opt in for subagents, append custom instructions and preview the exact injected prompt.
