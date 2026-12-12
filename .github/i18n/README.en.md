<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-notify" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/host/service.ts"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="../../src/core/notifier.ts"><img alt="Native OS Alerts" src="https://img.shields.io/badge/notify-Windows_%7C_macOS_%7C_Linux-3A7BE0?style=flat-square&labelColor=24292F" /></a>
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
  <a href="#capabilities--ui">03 Capabilities &amp; UI</a> &nbsp;&nbsp;
  <a href="#channels--noise-control">04 Channels &amp; Safety</a> &nbsp;&nbsp;
  <a href="#repository-layout">05 Repository</a>
</p>
</div>

**Lightweight task-completion desktop notification plugin for DeepSeek Harness (DSH).** Focused on doing one thing cleanly: whenever a top-level DSH session finishes a turn (`turn/end` with `reason.kind === "completed"`), `dsh-notify` delivers a native OS desktop alert with the workspace name, a concise reply excerpt, and the elapsed duration—zero configuration, zero browser permission prompts, and a minimal native toggle card under **Settings → Notifications**.

<p align="center">
  <img alt="Task completion notification and settings preview" src="../../docs/preview.svg" width="100%" />
</p>

> **Design scope**: Subscribes locally to `session/event` and invokes the native OS notification channel when a top-level turn completes. Makes zero network requests, uploads no conversation data, and adds no slash commands or extra sidebar tabs. The settings UI reuses official `@deepseek-ai/dsh-client-ui-primitives` (`Switch` / `Button`) and `--dsw-alias-*` tokens for native light and dark themes.

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Architecture

| Layer | Core Components | Responsibility |
| --- | --- | --- |
| **Message Formatting & Escaping** | `src/core/format.ts` | Extracts visible text from `assistant/message`, formats elapsed duration and workspace folder name, sanitizes control chars, truncates safely, and escapes XML |
| **Cross-Platform Notifier** | `src/core/notifier.ts` | Zero-dependency native OS notifications: Windows WinRT Toast (`-EncodedCommand`, preferring DeepSeek Harness AppID), macOS `osascript`, and Linux `notify-send` |
| **Host Lifecycle & Settings** | `src/host/service.ts` + `settings.ts` + `rpc.ts` | Observes `session/event` / `session/disposed`, filters out subagents and non-completed turns, deduplicates `(sessionId, turn)`, atomically persists `~/.dsh/dsh-notify/settings.json`, and exposes `dshNotify` Typert RPC |
| **Minimal Native Settings** | `src/client/settings.tsx` + `index.tsx` | Mounts in `settings.section` and `settings.section.icon` using official `Switch` and `Button` controls for toggles and one-click testing |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Install & Usage

### Requirements

| Dependency | Requirement | Notes |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Works with CLI, Web, and Desktop clients |
| Node.js | `>= 24.0.0` | Native ESM runtime, zero runtime npm dependencies |
| OS Notification Service | Windows 10/11 · macOS · Linux (`notify-send`) | Uses built-in OS alert channels directly |

### Installation

When a package has been published, see [Releases](https://github.com/DDNdles/dsh-notify/releases). To build `dsh-notify-0.1.1.tgz` from source:

```bash
git clone https://github.com/DDNdles/dsh-notify.git
cd dsh-notify
npm install
node scripts/verify.mjs
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Option 1: CLI / Web profile**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/dsh-notify-0.1.1.tgz
node scripts/verify-profile.mjs --profile web
```

**Option 2: Desktop client**

Choose the `.tgz` in **Settings → Plugins → Install from file**, or install via the bundled CLI after closing Desktop:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\dsh-notify-0.1.1.tgz"
node scripts/verify-profile.mjs --profile desktop
```

After restarting, alerts work immediately by default. Open **Settings → Notifications** anytime to toggle alerts, mute sounds, or send a test notification.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Capabilities & UI

| Capability / Surface | Location | Details |
| --- | --- | --- |
| **Automatic Completion Alerts** | Host background service | Fires on top-level `turn/end` (`reason.kind === "completed"`) with workspace name, reply snippet, and duration |
| **Enable / Disable Toggle** | Settings → Notifications | Instantly enable or pause task-completion notifications (enabled by default) |
| **System Sound Toggle** | Settings → Notifications | Toggle the native system notification sound on or off (enabled by default) |
| **Test Notification** | Settings → Notifications | Sends a live OS notification immediately to verify desktop permissions and sound |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Channels & Noise Control

- **Single Host-Side Trigger**: Alerts are dispatched once from the DSH host across CLI, Web, and Desktop—no duplicate popups across multiple tabs and no browser notification permission prompts.
- **Strict Noise Filtering**: Automatically ignores subagent child sessions (`origin === "subagent"` or `delegationDepth > 0`), aborted/errored turns, and duplicate `(sessionId, turn)` events.
- **Injection-Safe Execution**: Uses `spawn(..., { shell: false, windowsHide: true })` with an 8s timeout—UTF-16LE Base64 `-EncodedCommand` with XML escaping on Windows, `argv` passing for `osascript` on macOS, and `--` option termination for `notify-send` on Linux.

| Platform | Native Channel | Sound Control | Notes |
| --- | --- | --- | --- |
| **Windows 10 / 11** | WinRT `ToastNotificationManager` | Supported (default / `<audio silent="true"/>`) | Prefers `electron.app.DeepSeek Harness` AppID with automatic PowerShell AppID fallback |
| **macOS** | `osascript` (`display notification`) | Supported (`Glass` / silent) | Passes title and body safely via `on run argv` |
| **Linux** | `notify-send` | Follows desktop settings | Sets `--app-name=DeepSeek Harness` for standard notification daemons |

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Repository Layout

```text
dsh-notify/
├── src/
│   ├── core/                     # Pure formatting, XML escaping, and cross-platform native OS notifier
│   ├── host/                     # Cordis plugin entry, NotifyService turn tracking, settings store, and Typert RPC (dshNotify)
│   └── client/                   # Minimal DSH Settings section (@deepseek-ai/dsh-client-ui-primitives), icon, and native theme styles
├── locale/                       # 8 DSH UI locales (zh / en / ja / de / es / fr / pt / ru)
├── docs/                         # DSH plugin detail docs & vector previews (DETAIL.zh.md / DETAIL.md / preview*.svg)
├── scripts/                      # build / verify / verify-profile
└── tests/                        # 3 test suites (formatting & platform commands + host service & auth + packed install-context)
```

<details>
<summary>Show dshNotify RPC endpoints</summary>

| Name | Type | Purpose |
| --- | --- | --- |
| `dshNotify/settings` | Typert RPC | Read current notification settings (`enabled`, `sound`) |
| `dshNotify/updateSettings` | Typert RPC | Persist updated settings (owner only) |
| `dshNotify/test` | Typert RPC | Dispatch a test desktop notification and return channel result (owner only) |

</details>
