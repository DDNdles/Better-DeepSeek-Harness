![Left sidebar automatically floating projects with active conversations and active conversations themselves to the top, zero config out of the box](preview.svg)

## Highlights

- **Auto-float active projects**: Continuously observes genuinely working sessions (spinning/running turns, active subagents, and pending approvals/questions), using DSH's native `workspaces.insertBefore` API to smoothly lift active projects to the top of the left sidebar across both grouped and nested tree layouts—clicking an idle chat never reshuffles your list.
- **Keep active conversations first**: Automatically places active conversations at the top of their owning project and the flat list across both Updated and Manual sort modes without altering real session timestamps.
- **Zero-config & zero interference**: No extra settings tab or UI chrome—works out of the box promoting only genuinely running chats, keeping manually pinned chats first, auto-expanding collapsed active projects once, and pausing during drag-and-drop.
- **Zero-dependency lightweight design**: Pure client plugin with zero external dependencies and no build step; disabling or uninstalling removes all listeners and styles cleanly.
