![Native DSH Models settings with an 11-proxy extension preview](preview.svg)

## Highlights

- **Native Models Settings Preserved**: The plugin does not disable or replace DSH 0.3’s Models page; native provider cards, model editor, and connection settings remain owned by DSH.
- **Official Extension Slot**: Mounts the plugin panel in the upstream-declared, ordered `settings.models.footer` list slot.
- **Custom Compatible Providers**: Configure a route ID, display name, supported DSH protocol, Base URL, and API key with official DSH primitives inside the extension panel.
- **11 Built-In Magpie Reverse Proxies**: Ordered identically to `dsh-session-import` (**Codex, ZCode, Qoder, Qoder CN, WorkBuddy, WorkBuddy AI, Claude Code, Cursor, OpenCode, Kiro, Kimi Code**), backed by an embedded local loopback gateway with safe read-only import of existing local Magpie/CLI logins or standalone OAuth/device-code/API-key sign-in.
