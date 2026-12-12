![Illustration of the Orchestrator entry in the model menu and the model-pair dialog](preview.svg)

## Highlights

- **Read-only planning & same-turn hand-off**: The planner inspects the workspace with native `read`, `glob`, and `grep` (answering pure questions or reviews directly) and calls `orchestrator_handoff` when edits are needed so the executor continues in the same conversation and turn without spawning extra agents or manual switching.
- **Independent model & reasoning selection**: Pick any configured DSH provider/model and reasoning effort independently for the **Planner** and **Executor**; identical routes and reasoning settings automatically run as a single model with zero hand-off overhead.
- **Bounded hand-back on blockers**: The executor can return to the planner via `orchestrator_replan`, and consecutive nonzero exits from the exact same foreground `bash` / `pwsh` command in different steps also trigger an automatic hand-back (capped at 2 per turn).
- **Native model menu & clean restore**: Open the model menu below the composer and choose **Orchestrator** to configure the pair and opt in per conversation. The prior route is restored when a turn finishes, cancels, or errors.
