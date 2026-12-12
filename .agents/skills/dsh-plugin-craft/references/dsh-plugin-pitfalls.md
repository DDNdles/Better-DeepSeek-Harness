# DSH Plugin Runtime Internals, Pitfalls & Delivery Rules

Hard-won constraints verified directly against DeepSeek Harness (`@deepseek-ai/dsh-*` 0.2.x) source code and real production debugging.

---

## 1. DSH Client Loading & Packaging Constraints

### Single Package Root Client Loader (`dsh-client-modules`)
- `exactPackageSpecifier()` in `dsh-client-modules` ONLY loads `exports["./client"]` for bare package specifiers (e.g. `better-deepseek-harness` or `@scope/pkg`).
- Subpath specifiers (e.g. `better-deepseek-harness/usage`) return `undefined` and are safely ignored by the client module loader without causing `multiple active Loader sources`.
- In multi-module bundles, compile all client modules into **one** lazy-CJS factory at `dist/client.js` wrapped in:
  ```js
  window.__ModuleLoader__.load({ id: "<pkg>", factory: (require) => { ... } });
  ```
- Keep `react`, `react/*`, `react-dom`, `react-dom/*`, and `@deepseek-ai/dsh-client-ui-primitives` external in the client esbuild config.
- Declare all required `@deepseek-ai/dsh-client-*` / `@deepseek-ai/dsh-api-*` services in `package.json` under `dsh.client.inject`.

### Strict Zero-Sourcemap Gate
- **Never** ship `.map` files or `sourceMappingURL` comments anywhere under `dist/`.
- If bundling third-party code that embeds a compiler (e.g. `typescript/lib/typescript.js`), strip `//# sourceMappingURL=...` AND obfuscate string literals `"sourceMappingURL"` via an esbuild `onLoad` plugin.
- Enforce a post-build recursive scan in `scripts/build.mjs` and a tarball listing assertion in `scripts/pack.mjs`.

### Zero Runtime Dependencies
- Packed `.tgz` MUST have **empty `dependencies`** (`{}` / omitted) so offline installation works without network fetches.
- List host-provided packages (`@deepseek-ai/cordis`, `@deepseek-ai/dsh-home-paths`, `@deepseek-ai/dsh-typert-protocol`, `@deepseek-ai/schemastery`, etc.) in `peerDependencies` with compatible ranges (`>=0.2.2-rc.1 <0.3.0`).
- Never bundle `@deepseek-ai/*` runtime host packages into `dist/host/index.js`; keep them external.

---

## 2. `cordis.patch.yml`, Components UI & Subpath Metadata

### Controlling What Appears in DSH "包含的组件" (`dsh-plugin-manager`)
- `dsh-plugin-manager` skips any `insert` row in `cordis.patch.yml` where `typeof row.id !== "string" || typeof row.name !== "string" || row.group === true`.
- Meanwhile, `cordis-plugin-include` (`ensureInsertIds`) assigns a runtime ID to id-less `insert` rows during actual boot!
- **Pattern for Multi-Component Bundles**:
  - Emit an **id-less** internal core bridge row (`- name: better-deepseek-harness`) so DSH boots the client loader and runtime control services WITHOUT showing a redundant wrapper row in "包含的组件".
  - Emit named `id` + `name` rows for every actual user-facing component (`- id: bdsh-usage` / `name: better-deepseek-harness/usage`), so the UI displays the exact count of real components (e.g. 21/21) with native per-component toggles!

### Subpath Component Icons & Locales (`dsh-app-boot` `readPluginMeta`)
- For subpath specifiers (`<pkg>/<subid>`), DSH resolves:
  - `${specifier}/locale/en.json` (and sibling `*.json` files in the same directory) for `{ meta: { title, description } }`
  - `${specifier}/icon` for SVG / PNG / JPEG / WebP (max 256 KiB)
- Declare all three exports per submodule in `package.json`:
  ```json
  "./<id>": "./dist/host/modules/<id>.js",
  "./<id>/icon": "./dist/meta/<id>/icon.svg",
  "./<id>/locale/*.json": "./dist/meta/<id>/locale/*.json"
  ```

---

## 3. Host Architecture, Cordis Isolation & Concurrency

### Sub-Fiber Fault Isolation
- Mount every submodule inside an isolated Cordis child plugin/fiber with `try/catch` protection so a sync or async crash marks only that module as `error` without crashing the host or sibling modules.
- Support explicit dependency topology (e.g. `sidebar-chat` → `side-question`): disabling an upstream dependency cascades disposal to dependents (`dependency-disabled`) and re-enabling restores them automatically.

### Serialized Reconcile Queue (Race Prevention)
- When DSH mounts many subpath entries in the same tick, `attachLoaderModule()` / `reconcile()` can fire concurrently.
- Always serialize `reconcile()` through a promise chain (`reconcileQueue`) to avoid double-mounting or stale disposal races.

### Legacy Standalone Conflict Detection
- When probing `ctx.loader.entries()`, handle both function (`entries()`) and array/iterable mocks, and check both `entry.name` and `entry.options?.name`.
- If an older standalone `dsh-<slug>` plugin is active in the profile, skip mounting the conflicting bundled module and surface a non-blocking banner in Settings.
- Always preserve existing `~/.dsh/dsh-*/` data directories, RPC namespaces, and slash command names for lossless migration.

### Lazy Loading Heavy Chunks
- Split heavyweight optional features (such as a 10+ MB embedded TypeScript compiler in `workflow`) into a dedicated dynamic `import('./workflow.js')` chunk triggered only when required host services become available.

---

## 4. Client UI & Testing Guardrails

- **Official Primitives Only**: Reuse `@deepseek-ai/dsh-client-ui-primitives` (`Button`, `Input`, `SegmentedControl`, `Switch`, `Tag`, `Modal`, `HoverCard`, icons) and `--dsw-alias-*` CSS custom properties. Never hardcode light-only backgrounds or raw unstyled form controls.
- **Error Boundaries**: Wrap each mounted client module inside a dedicated React `ErrorBoundary`.
- **Dual-Entry State Sync**: If users can toggle modules natively in DSH's Plugins UI as well as in your Settings page, sync client active flags on `visibilitychange` / `window.focus` (or lightweight polling) so UI updates immediately without reload.
- **VM Sandbox Guards**: Unit/integration tests often run client bundles in minimal VM sandboxes where `window` lacks DOM event methods. Always guard with `typeof window !== 'undefined' && typeof window.addEventListener === 'function'`.

---

## 5. Monorepo, `git subtree` & GitHub Actions CI/CD

### Keeping Upstream Subtrees Clean
- Never directly edit files under `packages/modules/*`; use build-time esbuild plugins (e.g. `legacyClientAdapterPlugin`) to adapt zero-build JS modules so `git subtree pull` remains conflict-free.
- In CI workflows running `git subtree pull`, always pass `fetch-depth: 0` to `actions/checkout@v4` so Git has merge bases.

### GitHub Actions Gotchas
- **`GITHUB_TOKEN` Tag Suppression**: Pushing a `v*` tag using `GITHUB_TOKEN` inside a workflow will NOT trigger another workflow (`release.yml`). If a sync workflow auto-tags a release, publish the GitHub Release directly inside that workflow via `softprops/action-gh-release@v2`.
- **YAML Block Scalar Indentation**: Inside `run: |`, keep heredoc bodies AND terminators (`EOF`) indented at the block's column level (never column 0), and validate workflow YAML with a parser before pushing.
- **Automated Sync Safety**: On `git subtree pull` conflict or `pnpm run verify` failure, push to a dedicated sync branch and open a PR (or fallback Issue) — never force-push or break `main`.

---

## 6. Windows PowerShell 5.1 & Local Delivery Rules

### Windows PowerShell 5.1 Compatibility
- Do NOT use `&&` / `||` chaining (use `;` and check `$LASTEXITCODE`) or PowerShell 7 operators like `??`.
- Specify `-Encoding UTF8` whenever reading/parsing JSON or Markdown via `Get-Content` (PowerShell 5.1 defaults to ANSI and corrupts UTF-8 CJK/umlauts).
- When passing complex JS/JSON snippets, write a temporary `.mjs` script instead of relying on inline `node -e` double-quote escaping.
- Avoid `gh ... --jq` filters with inner double quotes in PowerShell; pipe JSON to `ConvertFrom-Json` instead.

### Default Delivery Protocol
1. Increment version (`+1` patch/minor) on every functional change (`node scripts/bump-version.mjs <ver>` in monorepo, or update `package.json` + READMEs).
2. Run the full verification suite (`pnpm run verify` / `node scripts/verify.mjs`) and confirm zero errors, zero sourcemaps, and valid `.tgz`.
3. Pack & install to local DSH `desktop` profile:
   ```powershell
   Copy-Item <built.tgz> "$env:USERPROFILE\.dsh\plugin-cache\" -Force
   & "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\<pkg>-<ver>.tgz"
   ```
4. Verify installed `node_modules/<pkg>/package.json` version, `icon.svg`, `locale/zh.json` `meta.detail`, and `docs/*`.
5. **Never forcibly terminate a running DSH Desktop process** — finish installation cleanly and ask the user to restart Desktop.
6. Commit, push `main` (and release tag `v<ver>` when releasing), verify GitHub Actions pass, and run `git pull --ff-only origin main`.
7. Whenever writing a memory file in a project with `.memory/`, mirror it to `.memory/` and update `.memory/INDEX.md`.
