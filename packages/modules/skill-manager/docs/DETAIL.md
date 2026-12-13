![Native DeepSeek Harness settings page for per-workspace Skills management](preview.svg)

## Highlights

- **Native Skills Settings**: Adds a dedicated **Skills** section inside DeepSeek Harness Settings using native host theme tokens for seamless light and dark appearance.
- **Per-Workspace Skill Control**: Toggle skills globally or override enablement independently per workspace (`Inherit` / `Force ON` / `Force OFF`). Enforced cleanly across model catalogs, the `skill` tool, `/skill` invocations, and slash autocomplete.
- **Safe Uninstall & Skill Authoring**: Inspect full `SKILL.md` instructions and bundle files, spot malformed skill diagnostics, create new skills in user or workspace roots, and uninstall safely (unlinking symlinks/junctions without touching targets).
- **Skill Market**: Integrated directly inside the **Skills** settings page (`Installed` / `Skill Market` switch). Powered by the daily-updated `awesome-dsh-skills` catalog for DSH, with source filtering and custom public GitHub repository support.
