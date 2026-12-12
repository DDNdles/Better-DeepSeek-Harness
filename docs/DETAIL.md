![Better DeepSeek Harness Control Center & 21-Module Suite Preview](preview.svg)

## Highlights

- **All-in-One 21-Component Native Suite**: Consolidates 21 standalone `dsh-*` plugins—Model Hub (with 11 local proxies), Orchestrator, Dynamic Workflow, Auto Compact, Tool Search, Sidebar Chat, Side Question, Turn Rail, Follow-ups, Output Style, Grill Me, Office Annotate, Active Top, Archive Manager, Session Import, Session Share, Skill & MCP Manager, AGENTS.md Editor, Desktop Notify, Token Usage, and Storage Cleaner—into a single zero-runtime-dependency `.tgz` package exposing all 21 native components and switches.
- **Native Control Center & Live Hot Toggles**: Toggle any module directly in the DSH Plugin Detail list or in **Settings → Better DSH** with 5-category filtering, search, health badges, and one-click defaults reset—built strictly with `@deepseek-ai/dsh-client-ui-primitives` and `--dsw-alias-*` theme tokens.
- **Cordis Sub-Fiber Isolation & Conflict Avoidance**: Every module mounts in an isolated sub-fiber with dependency cascading (`sidebar-chat` → `side-question`) so one fault never takes down the host or sibling modules; automatically detects and skips conflicting standalone `dsh-*` plugins while preserving all existing `~/.dsh/dsh-*/` data directories.
- **Lazy Workflow Chunk & Automated Upstream Sync**: Splits the embedded TypeScript compiler in `workflow` into a dedicated lazy-loaded chunk to keep startup fast; preserves all 21 upstream histories via `git subtree` with scheduled 6-hour sync and automated verification.
