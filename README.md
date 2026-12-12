# Better DeepSeek Harness

All-in-one DeepSeek Harness (DSH) plugin suite combining 21 `dsh-*` plugins into a single installable `.tgz` bundle with per-module toggles, Cordis sub-fiber fault isolation, and a native Control Center built on `@deepseek-ai/dsh-client-ui-primitives`.

## Architecture

- **Monorepo (`pnpm` workspace)** with all 21 upstream plugin repositories imported via `git subtree` under `packages/modules/*` (full commit history preserved).
- **Single-package DSH Bundle (`packages/bundle`)**: builds to a single `better-deepseek-harness-x.y.z.tgz` (1 Host bundle + 1 Client bundle, zero runtime dependencies, zero sourcemaps).
- **Fault Isolation & Legacy Conflict Detection**: each module runs in its own isolated Cordis sub-fiber and automatically skips mounting if the corresponding standalone legacy `dsh-*` plugin is already installed.
- **Control Center (`Settings → Better DSH`)**: native UI powered by `@deepseek-ai/dsh-client-ui-primitives` for searching, filtering, inspecting health status, and hot-toggling modules.

## Integration Progress

- **Phase 1 (Wired & Verified)**: `notify` (`dsh-notify`), `sidebar-chat` (`dsh-sidebar-chat`), `side-question` (`dsh-side-question`)
- **Phase 2 (Imported in `packages/modules/*`, next to wire)**: `model-hub`, `orchestrator`, `skill-manager`, `turn-rail`, `output-style`, `archive-manager`, `toolsearch`, `usage`, `session-import`, `clean`, `followups`, `agent-md`, `share`, `active-top`, `grill-me`, `autocompact`, `office-annotate`
- **Phase 3 (Imported in `packages/modules/*`, lazy-loaded engine)**: `workflow` (`dsh-workflow`)

## Development

```bash
pnpm install
pnpm run verify
```

The verified installable archive is produced at `.tmp-install/pack/better-deepseek-harness-<version>.tgz`.
