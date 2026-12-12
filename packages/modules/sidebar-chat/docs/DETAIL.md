![Clicking a subagent in the main conversation opens its full message and tool-call history in a native right-sidebar chat tab alongside the main thread](preview.svg)

## Highlights

- **Subagent clicks stay in the sidebar**: Clicking any subagent in DSH's subagent list, workflow panel, or Agent Teams opens it directly in a right-sidebar tab instead of replacing the main conversation, while normal root sessions navigate as usual.
- **Side-by-side right-sidebar tabs**: Open any session or subagent in its own right-sidebar tab without switching away from the main conversation.
- **1:1 native chat rendering**: Reuses DeepSeek Harness's main conversation renderer for reasoning, tool calls, diffs, and Markdown while hiding the bottom composer.
- **Cross-plugin bridge**: Other plugins (such as `dsh-workflow`) can open any session via `dsh-resource://sidebarchat/session/<id>` or `globalThis.__DSH_SIDEBAR_CHAT__.openSession(...)`.
