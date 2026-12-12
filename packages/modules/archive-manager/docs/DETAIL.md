![Collapsible project-grouped archive browsing, multi-select restoration, and permanent deletion in Settings](preview.svg)

## Highlights

- **Collapsible project groups**: Open **Settings → Archive management** to browse archived conversations in native DSH workspace order, collapse or expand individual project cards, or toggle all groups at once; same-name projects at different paths stay separate while unattached chats collect under **Ungrouped**.
- **Multi-select & batch actions**: Select individual conversations, an entire project group, or all visible results, then restore or permanently delete the selection in one step with live per-group and overall selection counts.
- **Multi-field search, sorting & in-place restore**: Filter instantly by title, session ID, project name, workspace path, or working directory (case- and width-normalized), switch between **Newest archived** and **Oldest archived**, and restore back to the original project and sidebar order via native `unarchiveSession` and `remoteAccess` checks.
- **Safe permanent deletion & native UI**: Permanently remove single or selected archived conversations behind a danger confirmation modal (owner-authorized host RPC cleaning disk logs, projection cache, and workspace entries), built on `@deepseek-ai/dsh-client-ui-primitives` with light/dark theme parity and 8 locales.
