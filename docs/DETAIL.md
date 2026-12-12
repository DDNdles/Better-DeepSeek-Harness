![Illustration of the composer control and model-pair dialog](preview.svg)

## Highlights

- **Read-only planning & same-turn hand-off**: The planner inspects the workspace with native `read`, `glob`, and `grep` (answering pure questions or reviews directly) and calls `orchestrator_handoff` when edits are needed so the executor continues in the same conversation and turn without spawning extra agents or manual switching.
- **Independent model & reasoning selection**: Pick any configured DSH provider/model and reasoning effort independently for the **Planner** and **Executor**; identical routes and reasoning settings automatically run as a single model with zero hand-off overhead.
- **Bounded hand-back on blockers**: The executor can return to the planner via `orchestrator_replan`, and consecutive nonzero exits from the exact same foreground `bash` / `pwsh` command in different steps also trigger an automatic hand-back (capped at 2 per turn).
- **Native composer toggle & clean restore**: Off by default and scoped per conversation via the dual-node toolbar icon on the right of the composer; restores the session's prior route automatically when the turn finishes, cancels, or errors.
