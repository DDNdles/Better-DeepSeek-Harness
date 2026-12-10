![Agent instructions row inside Settings → General opening the native split Markdown editor modal](preview.svg)

## Highlights

- **Native Settings → General integration**. The Agent instructions row opens the editor and shows workspace instruction file counts.
- **100% official DSH primitives**: Built exclusively with `@deepseek-ai/dsh-client-ui-primitives` (`Modal`, `Menu`, `Pill`, `SegmentedControl`, `MarkdownText`, `PathLabel`, `Tag`, `Button`, `Toast`, `RiskConfirmation`) and `--dsw-alias-*` theme tokens.
- **Full global & workspace coverage**: Matches `@deepseek-ai/dsh-agent-instructions` discovery—edit `~/.dsh/AGENTS.md`, `~/.agents/AGENTS.md`, and per-workspace `AGENTS.md`, `CLAUDE.md`, `AGENTS.local.md`, and `CLAUDE.local.md`.
- **Safe writes & budget awareness**: Edit / Split / Preview modes with native `MarkdownText` rendering, `Ctrl/Cmd + S` saving, live 64 KB DSH chain budget monitoring, duplicate-content detection, optimistic concurrency checks, and atomic writes.
