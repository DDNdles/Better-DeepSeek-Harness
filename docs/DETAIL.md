![Agent instructions (AGENTS.md) row inside Settings → General opening the native split Markdown editor modal](preview.svg)

## Highlights

- **Native Settings → General integration**: Mounts directly into DSH's `settings.general.item` slot without adding extra sidebar navigation or clutter; shows `~/.dsh/AGENTS.md` status and workspace instruction counts inline.
- **100% official DSH primitives**: Built exclusively with `@deepseek-ai/dsh-client-ui-primitives` (`Modal`, `Menu`, `Pill`, `SegmentedControl`, `MarkdownText`, `PathLabel`, `Tag`, `Button`, `Tooltip`, `Toast`, `RiskConfirmation`) and `--dsw-alias-*` theme tokens.
- **Full global & workspace coverage**: Matches `@deepseek-ai/dsh-agent-instructions` discovery—edit `~/.dsh/AGENTS.md`, `~/.agents/AGENTS.md`, and per-workspace `AGENTS.md`, `CLAUDE.md`, `AGENTS.local.md`, and `CLAUDE.local.md`.
- **Safe writes & budget awareness**: Edit / Split / Preview modes with native `MarkdownText` rendering, `Ctrl/Cmd + S` saving, live 64 KB DSH chain budget monitoring, duplicate-content detection, optimistic concurrency checks, and atomic writes.
