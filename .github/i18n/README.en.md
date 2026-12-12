<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <img alt="dsh-output-style" src="../assets/hero-en.svg" width="100%" />
</picture>
<p><a href="../../README.md">简体中文</a> · <strong>English</strong></p>
</div>

An **output style plugin for DeepSeek Harness (DSH)**. It recreates the five Claude Code styles - **Default, Concise, Explanatory, Learning, Proactive** - and adds a DSH-only **Suggest** mode: for substantial tasks the model first proposes the best workflow, dependencies and implementation, then waits for approval; small edits and casual chat run directly. Explanatory, Learning and Suggest render structured blocks as **monochrome note cards**.

<p align="center"><img alt="Preview" src="../../docs/preview.svg" width="100%" /></p>

## Architecture

| Layer | Component | Role |
| --- | --- | --- |
| Style prompts | `src/core/styles.ts` | Six style bodies, card toggle, Suggest gate rules |
| Injection | `src/host/index.ts` | `systemPrompt.section` at `DEPLOYMENT_PERSONA_SUFFIX - 50`, `interpolate: false`; emits `system-prompt/change` on switch |
| Settings | `src/host/settings.ts` | `~/.dsh/dsh-output-style/settings.json`, atomic writes |
| RPC | `src/host/rpc.ts` | `dshOutputStyle`: `settings` / `updateSettings` (owner only) / `preview` |
| Client | `src/client/*` | Settings section and tagged cards via `conversation.chat.markdown.fence`; without that slot, the original code blocks remain visible |

## Install

Published on npm as [`@ddnoodles/dsh-output-style`](https://www.npmjs.com/package/@ddnoodles/dsh-output-style). Install directly from npm:

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-output-style

# Desktop profile (after closing Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-output-style
```

```bash
git clone https://github.com/DDNdles/dsh-output-style.git
cd dsh-output-style
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-output-style-0.1.6.tgz
```

Desktop: **Settings → Plugins → Install from file**. Then open **Settings → Output Style**.

## Styles

| Style | Behavior | Card |
| --- | --- | --- |
| Default | Injects nothing | — |
| Concise | Result first, fewest words | — |
| Explanatory | Explains implementation choices | Insight |
| Learning | One `TODO(human)` for key decisions | Learn + Insight |
| Proactive | Acts immediately; still confirms risky actions | — |
| Suggest | Proposes workflow / dependencies / approach / risks first | Suggest |
