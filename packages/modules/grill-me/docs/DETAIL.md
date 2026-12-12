![Invoking /grill-me or the grill-me skill lets the agent verify codebase facts first, interview you branch-by-branch with recommended answers, and finish with a structured decision summary](preview.svg)

## Highlights

- **Native skill + slash command**: Registers both the `grill-me` skill and the `/grill-me` slash command—trigger it explicitly with `/grill-me [<plan or idea>]` (with optional attachments) or let the model load `grill-me` automatically when you ask to pressure-test a design.
- **Decision-tree interviewing**: Brings Antigravity's `/grill-me` workflow to DSH—verifies factual questions directly against your workspace first, then walks down each decision branch with a recommended answer for every question.
- **Zero-edit, zero-pollution**: Stays strictly read-only until shared understanding is reached, adds no standing system-prompt overhead to normal turns, and wraps up into a structured decision summary whenever every branch is settled or you say stop.
- **Zero dependencies**: Pure Node ESM bundle with no build step, pairing cleanly with DSH's native `ask_user_question` tool and `/plan` mode.
