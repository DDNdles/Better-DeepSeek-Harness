![Style Memory single toggle in General Settings preview](preview.svg)

## Highlights

- **Single Switch Inside General Settings**: No separate settings page or sidebar clutter — mounts one native toggle directly under **Settings → General → Interaction** (`settings.general.group.interaction.item`).
- **Codex-Inspired Two-Phase Distillation**: Phase 1 asynchronously extracts quote-oriented phrasing signals and corrections from completed root sessions (skipping subagents); Phase 2 ranks evidence by usage count & recency into a compact `< 8 KB` `memory_summary.md`.
- **Quote-Oriented Phrasing Triggers**: Keeps short verbatim user phrases and decision triggers (e.g., `"plan only"` → design without editing) instead of vague labels.
- **Natural In-Chat Control & Progressive Disclosure**: Injects only the compact summary at session start with a data-only boundary; exposes `style_memory_lookup` (usage-weighted retrieval) and `style_memory_note` (`add` / `correct` / `forget`) so you can manage habits naturally in chat.
- **Local-First & Zero Runtime Dependencies**: Stored locally under `<DSH_HOME>/dsh-style-memory/` with automatic secret redaction, reusing your existing DSH model route.
