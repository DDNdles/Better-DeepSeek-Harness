<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <img alt="dsh-orchestrator — model orchestration for DeepSeek Harness" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node ≥24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.0-rc.1" src="https://img.shields.io/badge/dsh-0.3.0--rc.1-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/host/engine.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-orchestrator/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/DDNdles/dsh-orchestrator/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-orchestrator"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-orchestrator?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-orchestrator/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-orchestrator?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
</p>
<p><img alt="DeepSeek Harness" src="../assets/logo-dsh.png" width="22" height="22" align="absmiddle" /> &nbsp;<strong>DeepSeek Harness</strong></p>
<p><a href="../../README.md">简体中文</a> · <strong>English</strong></p>
<p>
  <a href="#architecture">01 Architecture</a> &nbsp;&nbsp;
  <a href="#quick-start">02 Quick Start</a> &nbsp;&nbsp;
  <a href="#composer">03 Composer</a> &nbsp;&nbsp;
  <a href="#permissions-and-behavior">04 Behavior</a> &nbsp;&nbsp;
  <a href="#development">05 Development</a>
</p>
</div>

Pick a **planner model** and an **executor model** for DeepSeek Harness. The planner reads the project and hands off work to the executor when a change is needed. Both models work in the same conversation and turn; there is no manual model switch or extra agent to manage.

<p align="center"><img alt="Illustration of the Orchestrator entry and submenu within the composer model picker" src="../../docs/preview.svg" width="100%" /></p>

> The illustration uses placeholder models. The plugin uses only routes already configured in DSH and is not affiliated with or connected to Antigravity or MiniMax; it implements a local-first read-only plan → same-turn hand-off → bounded replan workflow.

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Stage | Behavior |
| --- | --- |
| **Plan** | The planner can use native `read`, `glob`, and `grep`. Questions, reviews, and explicit planning-only requests can end without calling the executor. |
| **Hand off** | `orchestrator_handoff` carries the plan and validation steps to the executor in the same turn. |
| **Execute** | The executor implements and verifies under the existing DSH tools, sandbox, and approval policies. |
| **Hand back** | The executor can request a revision with `orchestrator_replan`. The exact same foreground `bash` or `pwsh` command exiting nonzero in consecutive attempts in different steps also triggers a hand-back. Up to two hand-backs per turn. |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Quick Start

Published on npm as [`@ddnoodles/dsh-orchestrator`](https://www.npmjs.com/package/@ddnoodles/dsh-orchestrator). Install directly from npm:

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-orchestrator

# Desktop profile (after closing Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-orchestrator
```

Requires DeepSeek Harness `0.3.0-rc.1` (Desktop or Web). Building from source requires Node.js `≥24`.

Download a package from [Releases](https://github.com/DDNdles/dsh-orchestrator/releases) or build it from source. Add it in DSH's plugin manager and restart. For CLI installation, replace `x.y.z` with the package version:

```bash
dsh plugin --profile desktop add ./ddnoodles-dsh-orchestrator-0.1.12.tgz
# Use --profile web for the Web client.
```

1. Configure a DSH provider, then click the current model below the composer and choose **Orchestrator** from the model menu.
2. Open the **Planner** and **Executor** lists in the same dropdown. Pick both models, set their reasoning levels if supported, and save the pair.
3. Once the pair is saved, turn on **Enable in this conversation** in the Orchestrator submenu and send a new message.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Composer

- The mode is **off by default** and toggled per conversation. The right side of the menu item shows the conversation's orchestration status.
- The submenu sizes to its contents and wraps long model names in narrow windows. Long option lists scroll vertically only.
- The pair is saved locally; conversation toggles reset when the Host restarts. Edits apply to the next fresh turn.
- The same route with the same reasoning setting runs as one model. Different reasoning settings can still produce a hand-off on the same model.

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Permissions and Behavior

Planning cannot invoke writes, shells, or delegation. Execution retains DSH's own approvals and permissions. At turn end the plugin restores the prior session route unless another selection superseded it. Configure `contextWindow` for custom provider models so DSH can evaluate a switch. An unavailable model fails through DSH rather than silently switching providers. The plugin does not save conversation bodies, but selected providers receive the shared conversation context through DSH. Changing providers may increase latency or cost. Automatic hand-back covers recognized command results, not arbitrary test diagnostics or background jobs.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Development

```bash
npm ci
npm run verify
npm pack
```

The [Host](../../src/host) owns routing and boundaries; the [client](../../src/client) builds the drill-down pickers from DSH's native menu rows, groups, search input, and switch. Run `node scripts/artwork.mjs` to rebuild the light/dark heroes, previews, and section routes. Licensed under [Apache-2.0](../../LICENSE); see [third-party notices](../../THIRD_PARTY_NOTICES.md).
