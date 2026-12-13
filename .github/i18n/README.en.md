<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-grill-me" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.3.x" src="https://img.shields.io/badge/dsh-0.3.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../index.js"><img alt="Command /grill-me" src="https://img.shields.io/badge/command-%2Fgrill--me-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../skills/grill-me/SKILL.md"><img alt="Skill grill-me" src="https://img.shields.io/badge/skill-grill--me-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-grill-me"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-grill-me?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-grill-me/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-grill-me?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
</p>
<p>
  <img alt="DeepSeek Harness" src="../assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>
<p>
  <a href="../../README.md">简体中文</a> ·
  <strong>English</strong> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.ru.md">Русский</a>
</p>
<p>
  <a href="#architecture">01 Architecture</a> &nbsp;&nbsp;
  <a href="#install--usage">02 Install &amp; Usage</a> &nbsp;&nbsp;
  <a href="#capabilities--interaction">03 Capabilities</a> &nbsp;&nbsp;
  <a href="#ecosystem-integration">04 Integration</a> &nbsp;&nbsp;
  <a href="#repository-layout">05 Repository</a>
</p>
</div>

**Bring Antigravity's `/grill-me` interactive design interview to DeepSeek Harness (DSH).** Registers one native skill (`grill-me`) and one slash command (`/grill-me`)—and nothing else. Instead of letting the agent rush into code on loose assumptions, `/grill-me` checks codebase facts itself and walks you through every branch of the decision tree with recommended answers until you reach shared understanding and a structured decision summary.

<p align="center">
  <img alt="dsh-grill-me interview preview" src="../../docs/preview.svg" width="100%" />
</p>

> **Design scope & attribution**: Deliberately minimal—**zero external dependencies, zero standing system-prompt overhead, and exactly two registrations: one skill and one slash command**. Adds no permanent sidebar pages and never touches ordinary turns. Inspired by Google Antigravity's native `/grill-me` workflow and Matt Pocock's `grill-me` skill pattern; licensed under [MIT](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Layer | Core Components | Responsibility |
| --- | --- | --- |
| **Dual Entry** | `index.js` (`inject = ['skills', 'commands']`) | Registers the `grill-me` skill and `/grill-me` command inside `ctx.effect(...)` with attachment support and clean HMR/unload teardown; yields safely if another plugin already registered `/grill-me` |
| **Interview Spec** | `skills/grill-me/SKILL.md` | Encodes Antigravity's `/grill-me` rules: stay read-only while grilling, verify repo facts before asking, walk the decision tree branch-by-branch, include `(Recommended)` answers, and finish with a Decision Summary |
| **Deterministic Injection** | `dsh-tool-skill` gesture + minimal-profile fallback | Command handler dispatches a standard `user` message via `agent.followup(...)` prefixed with `/grill-me`, letting DSH inject `<skill_content>` once without duplication (inlines `<skill_content>` when `dsh-tool-skill` is absent) |
| **Native UI & Metadata** | `client.js` + `icon.svg` + `locale/*.json` + `docs/` | Gives `/grill-me` a native 1.75px icon, localized title/description across 8 locales, localized fuzzy search in the `/` menu, plus detail docs, vector previews, and right-sidebar `SKILL.md` preview |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Install & Usage

### Requirements

| Dependency | Requirement | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.3.0-rc.1 < 0.4.0` | Works across CLI, Web, Desktop, and ACP clients |
| Node.js | `>= 20.0.0` | Pure Node ESM runtime, zero dependencies, no build step |
| DSH `/plan` · [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) (optional) | — | Align every decision with `/grill-me` first, then hand off into `/plan` or `/workflow` |

### Install the plugin

Published on npm as [`@ddnoodles/dsh-grill-me`](https://www.npmjs.com/package/@ddnoodles/dsh-grill-me). Install directly from npm:

```bash
# CLI / Web profile
dsh plugin --profile web add @ddnoodles/dsh-grill-me

# Desktop profile (after closing Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-grill-me
```

Download the latest `ddnoodles-dsh-grill-me-0.1.7.tgz` from [Releases](https://github.com/DDNdles/dsh-grill-me/releases), or pack directly from source:

```bash
git clone https://github.com/DDNdles/dsh-grill-me.git
cd dsh-grill-me
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1: CLI / Web profile**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-grill-me-0.1.7.tgz
```

**Option 2: Desktop client**

Install the `.tgz` from **Settings → Plugins → Install from file**, or run the Desktop-bundled CLI and restart DeepSeek Harness:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-grill-me-0.1.7.tgz"
```

After restarting:
1. Open **Settings → Plugins** and verify **Grill Me** (`dsh-grill-me`) is enabled.
2. Type `/grill-me <your plan or idea>` in any conversation (with optional screenshots or spec files), or run bare `/grill-me` to interrogate the plan already under discussion:

```text
# 1. Grill a concrete plan or refactor
/grill-me Refactor our authentication middleware to support OIDC token verification

# 2. Grill the topic already under discussion in this session
/grill-me

# 3. Combine with /plan for a reviewable blueprint after alignment
/plan
/grill-me Design an offline-first sync engine for local notes
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Capabilities & Interaction

| Surface / Capability | Trigger | Details |
| --- | --- | --- |
| **Slash Command `/grill-me`** | `/` menu or typed command | Accepts optional `[<plan, idea, or topic>]` input plus image/file attachments (`attachments: true`); bare `/grill-me` picks up the current conversation topic |
| **Native Skill `grill-me`** | `<available_skills>` / model tool call | Discoverable by the model so natural-language requests like "grill me on this design" automatically load `grill-me` via the `skill` tool |
| **Facts vs. Decisions Separation** | Read-only repo tools first | Verifies existing code, configs, git history, and docs directly rather than quizzing you on facts already in the workspace |
| **Branch-by-Branch Interview** | `ask_user_question` cards or plain text | Walks Goals → Workflows → Architecture → Constraints → Edge Cases → Acceptance Criteria with 1 focused question (or 2–3 tight frontier questions) per turn and `(Recommended)` defaults |
| **Structured Decision Summary** | Tree settled or user stops | Never edits project files during grilling; outputs Goal & Scope, Confirmed Facts, Agreed Decisions, Constraints & Edge Cases, and Acceptance Criteria before any implementation starts |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Ecosystem Integration

`dsh-grill-me` composes cleanly with DSH built-ins and companion plugins with **zero hard dependencies**:

- **With DSH `ask_user_question`**: Automatically prefers interactive choice cards with the recommended answer listed first whenever the tool is available in the session, and falls back to crisp plain text otherwise.
- **With DSH `/plan`**: Use `/grill-me` to eliminate hidden assumptions before handing the settled Decision Summary straight to `/plan`.
- **With [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)**: Lock down requirements, boundaries, and acceptance criteria via `/grill-me`, then launch multi-agent execution with `/workflow`.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository Layout

```text
dsh-grill-me/
├── index.js                  # Cordis host entry: registers the grill-me skill and /grill-me command
├── client.js                 # Client decoration: native `/` menu icon, 8-locale title/description, fuzzy match
├── skills/grill-me/SKILL.md  # Antigravity /grill-me interactive interview specification
├── cordis.patch.yml          # Cordis bundle declaration
├── icon.svg                  # Crisp 64×64 minimalist blue wireframe icon
├── locale/                   # 8 DSH UI locales (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # DSH plugin detail docs and vector previews (DETAIL.zh.md / DETAIL.md)
├── test.mjs                  # Zero-dependency Node tests (skill parser, command dispatch, fallback, 8 locales)
└── package.json              # DSH bundle metadata
```

<details>
<summary>Show registration contract and decision-tree stages</summary>

| Category | Identifier / Stage | Details |
| --- | --- | --- |
| **Registered Skill** | `grill-me` | `source: 'bundled'`, `modelInvocable: true`, `userInvocable: true`, sidebar preview for `skills/grill-me/SKILL.md` |
| **Registered Command** | `/grill-me` | `definitionId: 'dsh-grill-me'`, `input: { hint: '[<plan, idea, or topic>]', attachments: true }` |
| **Stage 1** | Goal & Non-Goals | Clarify problem statement, success criteria, and explicit exclusions |
| **Stage 2** | Users & Core Workflows | Align on actors, entry points, and end-to-end flows |
| **Stage 3** | Architecture & Data Boundaries | Settle module responsibilities, interfaces, and persistence boundaries |
| **Stage 4** | Constraints & Trade-Offs | Surface performance, compatibility, security, and priority trade-offs |
| **Stage 5** | Edge Cases & Failure Modes | Resolve error handling, fallbacks, and rollback safety |
| **Stage 6** | Acceptance Criteria & Handoff | Emit a structured Decision Summary and wait for sign-off before coding or `/plan` |

</details>
