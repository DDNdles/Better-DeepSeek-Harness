![DeepSeek Harness Task Completion Notification & Settings Preview](preview.svg)

## Highlights

- **Single-Purpose & Zero-Config**: Does one thing well—sends a clean native OS desktop alert whenever a top-level DeepSeek Harness task completes (`turn/end` with `reason.kind === "completed"`), including the project folder name, reply snippet, and elapsed time. No slash commands, no extra sidebar tab, no bloat.
- **Cross-Platform Native OS Alerts, Zero Runtime Deps**: Uses Windows WinRT Toast (preferring the DeepSeek Harness AppID), macOS `osascript`, and Linux `notify-send` directly from the DSH host. Works uniformly across CLI, Web, and Desktop without browser permission prompts or duplicate multi-tab popups.
- **Low-Noise Filtering**: Automatically skips subagent child sessions (`origin === "subagent"` / `delegationDepth > 0`), aborted turns, and duplicate `(sessionId, turn)` events so you are only alerted when a real task finishes.
- **Minimal Native Settings Section**: Built with official `@deepseek-ai/dsh-client-ui-primitives` (`Switch`, `Button`) and `--dsw-alias-*` theme tokens under **Settings → Notifications**, offering just two switches (**Task completion alerts**, **System sound**) and a **Send test notification** button.
