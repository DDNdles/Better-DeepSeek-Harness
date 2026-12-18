import { createRequire as bdshCreateRequire } from 'node:module'; const require = bdshCreateRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __knownSymbol = (name2, symbol) => (symbol = Symbol[name2]) ? symbol : Symbol.for("Symbol." + name2), __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: !0, configurable: !0, writable: !0, value }) : obj[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: !0 });
var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)], __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"], __expectFn = (fn) => fn !== void 0 && typeof fn != "function" ? __typeError("Function expected") : fn, __decoratorContext = (kind, name2, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name: name2, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) }), __decoratorMetadata = (array, target) => __defNormalProp(target, __knownSymbol("metadata"), array[3]), __runInitializers = (array, flags, self, value) => {
  for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
  return value;
}, __decorateElement = (array, flags, name2, decorators, target, extra) => {
  var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16), j = k > 3 ? array.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5], initializers = k > 3 && (array[j - 1] = []), extraInitializers = array[j] || (array[j] = []), desc = k && (!p && !s && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name2]() {
    return __privateGet(this, extra);
  }, set [name2](x) {
    return __privateSet(this, extra, x);
  } }, name2));
  k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name2) : __name(target, name2);
  for (var i = decorators.length - 1; i >= 0; i--)
    ctx = __decoratorContext(k, name2, done = {}, array[3], extraInitializers), k && (ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? (x) => __privateIn(target, x) : (x) => name2 in x }, k ^ 3 && (access.get = p ? (x) => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : (x) => x[name2]), k > 2 && (access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name2] = y)), it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1, k ^ 4 || it === void 0 ? __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it) : typeof it != "object" || it === null ? __typeError("Object expected") : (__expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn));
  return k || __decoratorMetadata(array, target), desc && __defProp(target, name2, desc), p ? k ^ 4 ? extra : desc : target;
};
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg), __privateIn = (member, obj) => Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') : member.has(obj), __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value), __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

// packages/modules/session-import/src/host/index.ts
import path17 from "node:path";
import Schema from "@deepseek-ai/schemastery";
import { resolveDshHome } from "@deepseek-ai/dsh-home-paths";

// packages/modules/session-import/src/host/rpc.ts
import { Remote, RemoteError, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";

// packages/modules/session-import/src/core/types.ts
var ALL_HARNESS_IDS = [
  "codex",
  "zcode",
  "qoder",
  "qodercn",
  "workbuddy",
  "workbuddy-intl",
  "claude-code",
  "pi",
  "hermes",
  "antigravity",
  "cursor",
  "opencode",
  "kiro",
  "kimi-code"
], HARNESS_METADATA = {
  codex: {
    id: "codex",
    name: "OpenAI Codex",
    shortName: "Codex",
    category: "cli",
    envVars: ["CODEX_HOME"],
    defaultHint: "~/.codex/sessions",
    accent: "#10A37F"
  },
  zcode: {
    id: "zcode",
    name: "ZCode",
    shortName: "ZCode",
    category: "desktop",
    envVars: ["ZCODE_HOME"],
    defaultHint: "~/.zcode/v2/sessions",
    accent: "#3A7BE0"
  },
  qoder: {
    id: "qoder",
    name: "Qoder",
    shortName: "Qoder",
    category: "ide",
    envVars: ["QODER_CONFIG_DIR"],
    defaultHint: "~/.qoder/projects",
    accent: "#6366F1"
  },
  qodercn: {
    id: "qodercn",
    name: "Qoder CN",
    shortName: "Qoder CN",
    category: "ide",
    envVars: ["QODER_CN_CONFIG_DIR"],
    defaultHint: "~/.qoder-cn/projects",
    accent: "#4F46E5"
  },
  workbuddy: {
    id: "workbuddy",
    name: "WorkBuddy",
    shortName: "WorkBuddy",
    category: "desktop",
    envVars: ["WORKBUDDY_CONFIG_DIR", "CODEBUDDY_CONFIG_DIR"],
    defaultHint: "~/.workbuddy \xB7 ~/.codebuddy",
    accent: "#0EA5E9"
  },
  "workbuddy-intl": {
    id: "workbuddy-intl",
    name: "WorkBuddy AI",
    shortName: "WorkBuddy AI",
    category: "desktop",
    envVars: ["WORKBUDDY_INTL_CONFIG_DIR"],
    defaultHint: "~/.workbuddy-ai",
    accent: "#0284C7"
  },
  "claude-code": {
    id: "claude-code",
    name: "Claude Code",
    shortName: "Claude Code",
    category: "cli",
    envVars: ["CLAUDE_CONFIG_DIR"],
    defaultHint: "~/.claude/projects",
    accent: "#D97757"
  },
  pi: {
    id: "pi",
    name: "Pi Coding Agent",
    shortName: "Pi",
    category: "cli",
    envVars: ["PI_CODING_AGENT_DIR"],
    defaultHint: "~/.pi/agent/sessions",
    accent: "#8B5CF6"
  },
  hermes: {
    id: "hermes",
    name: "Hermes Agent",
    shortName: "Hermes",
    category: "agent",
    envVars: ["HERMES_HOME"],
    defaultHint: "~/.hermes/state.db",
    accent: "#F59E0B"
  },
  antigravity: {
    id: "antigravity",
    name: "Antigravity",
    shortName: "Antigravity",
    category: "ide",
    envVars: ["ANTIGRAVITY_HOME"],
    defaultHint: "~/.gemini/antigravity/brain",
    accent: "#4285F4"
  },
  cursor: {
    id: "cursor",
    name: "Cursor",
    shortName: "Cursor",
    category: "ide",
    envVars: ["CURSOR_USER_DATA_DIR"],
    defaultHint: "Cursor/User/globalStorage/state.vscdb",
    accent: "#111827"
  },
  opencode: {
    id: "opencode",
    name: "OpenCode",
    shortName: "OpenCode",
    category: "cli",
    envVars: ["OPENCODE_DATA_DIR", "XDG_DATA_HOME"],
    defaultHint: "~/.local/share/opencode/opencode.db",
    accent: "#14B8A6"
  },
  kiro: {
    id: "kiro",
    name: "Kiro",
    shortName: "Kiro",
    category: "ide",
    envVars: ["KIRO_HOME"],
    defaultHint: "Kiro/User/globalStorage/kiro.kiroagent \xB7 ~/.kiro",
    accent: "#7C3AED"
  },
  "kimi-code": {
    id: "kimi-code",
    name: "Kimi Code",
    shortName: "Kimi Code",
    category: "cli",
    envVars: ["KIMI_CODE_HOME", "KIMI_DATA_DIR"],
    defaultHint: "~/.kimi/sessions \xB7 ~/.kimi-code/sessions",
    accent: "#EC4899"
  }
}, DEFAULT_IMPORT_SETTINGS = {
  customPaths: {},
  includeToolCalls: !0,
  includeReasoning: !0,
  autoCreateWorkspaces: !0,
  skipAlreadyImported: !0,
  titlePrefixMode: "none"
}, DEFAULT_MAX_TITLE_BYTES = 80, DEFAULT_MAX_TOOL_OUTPUT_CHARS = 64 * 1024, DEFAULT_MAX_MESSAGE_TEXT_CHARS = 256 * 1024;

// packages/modules/session-import/src/host/rpc.ts
var MUTATING_ENDPOINTS = /* @__PURE__ */ new Set([
  "importSelection",
  "importProjects",
  "updateSettings",
  "clearImportHistory"
]), HARNESS_SET = new Set(ALL_HARNESS_IDS);
function assertAuthorized(endpoint, peer) {
  if (!MUTATING_ENDPOINTS.has(endpoint) || !peer) return;
  let principalKind = peer?.principal?.kind, interactions = peer?.interactions;
  if (principalKind !== void 0 && principalKind !== "owner")
    throw new RemoteError(
      "session-import/unauthorized",
      "Only the session owner may import sessions or modify settings.",
      { endpoint }
    );
  if (interactions !== void 0 && interactions !== "answer")
    throw new RemoteError(
      "session-import/unauthorized",
      "This connection does not have permission to perform session imports.",
      { endpoint }
    );
}
var _clearImportHistory_dec, _updateSettings_dec, _getSettings_dec, _importProjects_dec, _importSelection_dec, _previewSession_dec, _scan_dec, _call_dec, _a, _init, SessionImportRpcService = class extends (_a = TypertRemoteService, _call_dec = [Remote], _scan_dec = [Remote], _previewSession_dec = [Remote], _importSelection_dec = [Remote], _importProjects_dec = [Remote], _getSettings_dec = [Remote], _updateSettings_dec = [Remote], _clearImportHistory_dec = [Remote], _a) {
  constructor(ctx, service) {
    super(ctx, "dshSessionImport");
    this.service = service;
    __runInitializers(_init, 5, this);
  }
  async invoke(endpoint, payload = {}, signal) {
    assertAuthorized(endpoint, this.ctx?.invocation?.peer);
    try {
      switch (endpoint) {
        case "scan": {
          let harnesses = (Array.isArray(payload.harnesses) ? payload.harnesses : void 0)?.filter((h) => typeof h == "string" && HARNESS_SET.has(h)), force = payload.force === !0;
          return await this.service.scan({
            ...harnesses && harnesses.length > 0 ? { harnesses } : {},
            ...force ? { force: !0 } : {}
          });
        }
        case "previewSession": {
          let harnessId = typeof payload.harnessId == "string" ? payload.harnessId : "", sourceSessionId = typeof payload.sourceSessionId == "string" ? payload.sourceSessionId : "";
          if (!HARNESS_SET.has(harnessId) || !sourceSessionId.trim())
            throw new RemoteError(
              "session-import/invalid",
              "Both harnessId and sourceSessionId are required.",
              { endpoint }
            );
          return await this.service.previewSession(harnessId, sourceSessionId.trim());
        }
        case "importSelection": {
          let request = {
            items: (Array.isArray(payload.items) ? payload.items : []).filter(
              (item) => typeof item == "object" && item !== null && typeof item.harnessId == "string" && HARNESS_SET.has(item.harnessId) && typeof item.sourceSessionId == "string" && item.sourceSessionId.trim().length > 0
            ).map((item) => ({
              harnessId: item.harnessId,
              sourceSessionId: item.sourceSessionId.trim()
            })),
            targetMode: payload.targetMode === "workspace" ? "workspace" : "auto",
            targetWorkspaceId: typeof payload.targetWorkspaceId == "string" ? payload.targetWorkspaceId : null,
            createMissingWorkspaces: typeof payload.createMissingWorkspaces == "boolean" ? payload.createMissingWorkspaces : void 0,
            includeToolCalls: typeof payload.includeToolCalls == "boolean" ? payload.includeToolCalls : void 0,
            includeReasoning: typeof payload.includeReasoning == "boolean" ? payload.includeReasoning : void 0,
            forceReimport: payload.forceReimport === !0,
            titlePrefixMode: payload.titlePrefixMode === "harness" ? "harness" : void 0
          };
          return await this.service.importSelection(request, signal);
        }
        case "importProjects": {
          let paths = Array.isArray(payload.paths) ? payload.paths.filter((p) => typeof p == "string" && p.trim().length > 0) : [];
          return await this.service.importProjects(paths);
        }
        case "getSettings":
          return await this.service.getSettings();
        case "updateSettings":
          return await this.service.updateSettings(payload);
        case "clearImportHistory": {
          let sourceKeys = Array.isArray(payload.sourceKeys) ? payload.sourceKeys.filter((k) => typeof k == "string") : void 0;
          return await this.service.clearImportHistory(sourceKeys);
        }
        default:
          throw new RemoteError(
            "session-import/invalid",
            `Unknown dshSessionImport endpoint "${endpoint}".`,
            { endpoint }
          );
      }
    } catch (error) {
      throw error?.isDSHRemoteError ? error : new RemoteError(
        "session-import/error",
        error instanceof Error ? error.message : String(error),
        { endpoint },
        { cause: error }
      );
    }
  }
  async call(endpoint, payload, signal) {
    return this.invoke(endpoint, payload, signal);
  }
  async scan(payload, signal) {
    return this.invoke("scan", payload, signal);
  }
  async previewSession(payload, signal) {
    return this.invoke("previewSession", payload, signal);
  }
  async importSelection(payload, signal) {
    return this.invoke("importSelection", payload, signal);
  }
  async importProjects(payload, signal) {
    return this.invoke("importProjects", payload, signal);
  }
  async getSettings(payload, signal) {
    return this.invoke("getSettings", payload, signal);
  }
  async updateSettings(payload, signal) {
    return this.invoke("updateSettings", payload, signal);
  }
  async clearImportHistory(payload, signal) {
    return this.invoke("clearImportHistory", payload, signal);
  }
};
_init = __decoratorStart(_a), __decorateElement(_init, 1, "call", _call_dec, SessionImportRpcService), __decorateElement(_init, 1, "scan", _scan_dec, SessionImportRpcService), __decorateElement(_init, 1, "previewSession", _previewSession_dec, SessionImportRpcService), __decorateElement(_init, 1, "importSelection", _importSelection_dec, SessionImportRpcService), __decorateElement(_init, 1, "importProjects", _importProjects_dec, SessionImportRpcService), __decorateElement(_init, 1, "getSettings", _getSettings_dec, SessionImportRpcService), __decorateElement(_init, 1, "updateSettings", _updateSettings_dec, SessionImportRpcService), __decorateElement(_init, 1, "clearImportHistory", _clearImportHistory_dec, SessionImportRpcService), __decoratorMetadata(_init, SessionImportRpcService);

// packages/modules/session-import/src/host/service.ts
import { randomUUID as randomUUID3 } from "node:crypto";
import path15 from "node:path";

// packages/modules/session-import/src/core/adapters/antigravity.ts
import fs3 from "node:fs";
import fsp2 from "node:fs/promises";
import path3 from "node:path";

// packages/modules/session-import/src/core/paths.ts
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
function getDefaultAdapterContext(customPath, overrides) {
  return {
    homeDir: overrides?.homeDir ?? os.homedir(),
    platform: overrides?.platform ?? process.platform,
    env: overrides?.env ?? process.env,
    customPath: customPath?.trim() || void 0
  };
}
function getRoamingAppData(ctx) {
  return ctx.platform === "win32" ? ctx.env.APPDATA || path.join(ctx.homeDir, "AppData", "Roaming") : ctx.platform === "darwin" ? path.join(ctx.homeDir, "Library", "Application Support") : ctx.env.XDG_CONFIG_HOME || path.join(ctx.homeDir, ".config");
}
function getLocalAppData(ctx) {
  return ctx.platform === "win32" ? ctx.env.LOCALAPPDATA || path.join(ctx.homeDir, "AppData", "Local") : ctx.platform === "darwin" ? path.join(ctx.homeDir, "Library", "Application Support") : ctx.env.XDG_DATA_HOME || path.join(ctx.homeDir, ".local", "share");
}
function getXdgDataHome(ctx) {
  return ctx.env.XDG_DATA_HOME || path.join(ctx.homeDir, ".local", "share");
}
function expandTilde(input, homeDir) {
  let trimmed = input.trim();
  return trimmed === "~" ? homeDir : trimmed.startsWith("~/") || trimmed.startsWith("~\\") ? path.join(homeDir, trimmed.slice(2)) : trimmed;
}
function dedupeExistingPaths(candidates) {
  let seen = /* @__PURE__ */ new Set(), out = [];
  for (let raw of candidates) {
    if (!raw || !raw.trim()) continue;
    let resolved = path.resolve(raw), key = canonicalPathKey(resolved);
    seen.has(key) || pathExistsSync(resolved) && (seen.add(key), out.push(resolved));
  }
  return out;
}
function pathExistsSync(target) {
  try {
    return fs.accessSync(target), !0;
  } catch {
    return !1;
  }
}
function isDirectorySync(target) {
  try {
    return fs.statSync(target).isDirectory();
  } catch {
    return !1;
  }
}
function isFileSync(target) {
  try {
    return fs.statSync(target).isFile();
  } catch {
    return !1;
  }
}
function canonicalPathKey(input) {
  let normalized = path.normalize(input).replace(/[\\/]+$/, "");
  return process.platform === "win32" ? normalized.toLowerCase() : normalized;
}
function cleanWorkspacePath(raw) {
  if (typeof raw != "string") return null;
  let value = raw.trim();
  if (!value || (value.startsWith("file://") && (value = decodeFileUri(value)), !value)) return null;
  if (/^\/[A-Za-z]:[\\/]/.test(value) && (value = value.slice(1)), /^[A-Za-z]:[\\/]/.test(value)) {
    let drive = value[0].toUpperCase(), rest = value.slice(2).replace(/[\\/]+/g, path.sep);
    return `${drive}:${rest}`.replace(/[\\/]+$/, "") || `${drive}:${path.sep}`;
  }
  return value.startsWith("/") ? value.replace(/\/+$/, "") || "/" : value;
}
function decodeFileUri(uri) {
  try {
    let raw = uri.trim();
    if (!raw.startsWith("file://")) return raw;
    raw = raw.slice(7), raw.startsWith("localhost/") && (raw = raw.slice(9));
    let decoded = decodeURIComponent(raw);
    return /^\/[A-Za-z]:/.test(decoded) ? decoded.slice(1).replace(/\//g, "\\") : decoded;
  } catch {
    return uri;
  }
}
function decodeEncodedProjectDir(encoded) {
  let raw = encoded.trim();
  if (!raw) return null;
  let body = raw;
  body.startsWith("--") && body.endsWith("--") && body.length > 4 && (body = body.slice(2, -2));
  let prefix = "", remainder = body, winMatch = /^([A-Za-z])--(.*)$/.exec(body) ?? /^([A-Za-z])-(.*)$/.exec(body);
  if (winMatch)
    prefix = `${winMatch[1].toUpperCase()}:\\`, remainder = winMatch[2];
  else if (body.startsWith("-"))
    prefix = "/", remainder = body.slice(1);
  else
    return null;
  if (!remainder) return prefix;
  let sep = prefix.includes("\\") ? "\\" : "/", resolved = greedyResolveEncodedPath(prefix, remainder, sep);
  if (resolved) return resolved;
  let heuristic = remainder.replace(/--/g, `${sep}.`).replace(/-/g, sep);
  return `${prefix}${heuristic}`;
}
function greedyResolveEncodedPath(root, remainder, sep) {
  if (!isDirectorySync(root)) return null;
  let tokens = remainder.split("-"), current = root, index = 0;
  for (; index < tokens.length; ) {
    let entries;
    try {
      entries = fs.readdirSync(current);
    } catch {
      return null;
    }
    let leadingDot = tokens[index] === "";
    if (leadingDot && (index += 1), index >= tokens.length) break;
    let matchedEntry = null, matchedEnd = index, maxEnd = Math.min(tokens.length, index + 12);
    for (let end = maxEnd; end > index; end -= 1) {
      let slice = tokens.slice(index, end), joinedDash = (leadingDot ? "." : "") + slice.join("-"), joinedDot = (leadingDot ? "." : "") + slice.join("."), joinedSpace = (leadingDot ? "." : "") + slice.join(" "), joinedUnderscore = (leadingDot ? "." : "") + slice.join("_"), candidates = /* @__PURE__ */ new Set([
        joinedDash.toLowerCase(),
        joinedDot.toLowerCase(),
        joinedSpace.toLowerCase(),
        joinedUnderscore.toLowerCase()
      ]), found = entries.find((entry) => candidates.has(entry.toLowerCase()));
      if (found) {
        matchedEntry = found, matchedEnd = end;
        break;
      }
    }
    if (!matchedEntry) return null;
    current = current.endsWith(sep) ? `${current}${matchedEntry}` : `${current}${sep}${matchedEntry}`, index = matchedEnd;
  }
  return current;
}
function deriveProjectName(cwd, fallback = "General") {
  if (!cwd) return fallback;
  let trimmed = cwd.replace(/[\\/]+$/, "");
  return !trimmed || /^[A-Za-z]:$/.test(trimmed) ? trimmed || fallback : path.basename(trimmed) || trimmed;
}
function makeSnippet(text, maxChars = 140) {
  let clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= maxChars ? clean : `${clean.slice(0, maxChars - 1).trimEnd()}\u2026`;
}
function normalizeTimestamp(raw, fallback) {
  if (typeof raw == "number" && Number.isFinite(raw))
    return raw <= 0 ? fallback : raw < 1e11 ? Math.trunc(raw * 1e3) : Math.trunc(raw);
  if (typeof raw == "string" && raw.trim()) {
    let asNum = Number(raw);
    if (Number.isFinite(asNum) && asNum > 0)
      return asNum < 1e11 ? Math.trunc(asNum * 1e3) : Math.trunc(asNum);
    let parsed = Date.parse(raw);
    if (Number.isFinite(parsed) && parsed > 0) return Math.trunc(parsed);
  }
  return fallback;
}
async function readJsonlRecords(filePath, maxBytes = 64 * 1024 * 1024) {
  let stat = await fsp.stat(filePath);
  if ((stat.size === 0 || stat.size > maxBytes) && stat.size === 0)
    return [];
  let text = await fsp.readFile(filePath, "utf8");
  return parseJsonlText(text);
}
function parseJsonlText(text) {
  let lines = (text.charCodeAt(0) === 65279 ? text.slice(1) : text).split(/\r?\n/), out = [];
  for (let raw of lines) {
    let line = raw.trim();
    if (!(!line || line[0] !== "{"))
      try {
        let parsed = JSON.parse(line);
        parsed && typeof parsed == "object" && !Array.isArray(parsed) && out.push(parsed);
      } catch {
      }
  }
  return out;
}
async function safeReadJson(filePath) {
  try {
    let text = await fsp.readFile(filePath, "utf8"), clean = text.charCodeAt(0) === 65279 ? text.slice(1) : text;
    return JSON.parse(clean);
  } catch {
    return null;
  }
}
async function walkFiles(rootDir, options = {}) {
  let maxDepth = options.maxDepth ?? 6, results = [];
  async function visit(dir, depth) {
    if (depth > maxDepth) return;
    let entries;
    try {
      entries = await fsp.readdir(dir, { withFileTypes: !0 });
    } catch {
      return;
    }
    for (let entry of entries) {
      let full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name === ".git") continue;
        await visit(full, depth + 1);
      } else entry.isFile() && (!options.filter || options.filter(entry.name, full)) && results.push(full);
    }
  }
  return await visit(rootDir, 0), results;
}

// packages/modules/session-import/src/core/sqlite.ts
import fs2 from "node:fs";
import os2 from "node:os";
import path2 from "node:path";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
function openReadOnlySqlite(dbPath) {
  if (!fs2.existsSync(dbPath)) return null;
  let tempDir = null, db = null, openPath = (target) => new DatabaseSync(target, { readOnly: !0, timeout: 1500 });
  try {
    db = openPath(dbPath), db.prepare("SELECT name FROM sqlite_master WHERE type='table' LIMIT 1").get();
  } catch {
    if (db) {
      try {
        db.close();
      } catch {
      }
      db = null;
    }
    try {
      tempDir = fs2.mkdtempSync(path2.join(os2.tmpdir(), `dsh-si-db-${randomUUID().slice(0, 8)}-`));
      let base = path2.basename(dbPath), copyTarget = path2.join(tempDir, base);
      fs2.copyFileSync(dbPath, copyTarget);
      for (let suffix of ["-wal", "-shm"]) {
        let src = `${dbPath}${suffix}`;
        if (fs2.existsSync(src))
          try {
            fs2.copyFileSync(src, `${copyTarget}${suffix}`);
          } catch {
          }
      }
      db = openPath(copyTarget);
    } catch {
      return tempDir && fs2.rmSync(tempDir, { recursive: !0, force: !0 }), null;
    }
  }
  let database = db, closed = !1, knownTables = /* @__PURE__ */ new Set();
  try {
    let rows = database.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    for (let row of rows)
      typeof row.name == "string" && knownTables.add(row.name);
  } catch {
  }
  return {
    db: database,
    tableExists(tableName) {
      return knownTables.has(tableName);
    },
    all(sql, ...params) {
      return database.prepare(sql).all(...params);
    },
    get(sql, ...params) {
      return database.prepare(sql).get(...params);
    },
    close() {
      if (!closed) {
        closed = !0;
        try {
          database.close();
        } catch {
        }
        if (tempDir)
          try {
            fs2.rmSync(tempDir, { recursive: !0, force: !0 });
          } catch {
          }
      }
    }
  };
}

// packages/modules/session-import/src/core/adapters/shared.ts
function isRecord(value) {
  return typeof value == "object" && value !== null && !Array.isArray(value);
}
function stringifyContent(value) {
  if (typeof value == "string") return value;
  if (value == null) return "";
  if (Array.isArray(value)) {
    let parts = [];
    for (let item of value)
      typeof item == "string" ? item.trim() && parts.push(item) : isRecord(item) && (typeof item.text == "string" ? parts.push(item.text) : typeof item.content == "string" ? parts.push(item.content) : typeof item.output == "string" ? parts.push(item.output) : (item.type === "image" || item.type === "image_url") && parts.push("[Image]"));
    return parts.join(`
`).trim();
  }
  if (isRecord(value)) {
    if (typeof value.text == "string") return value.text;
    if (typeof value.content == "string") return value.content;
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}
function extractStructuredBlocks(rawContent, fallbackCallPrefix = "call") {
  if (typeof rawContent == "string")
    return { text: rawContent, reasoning: "", toolCalls: [], toolResults: [] };
  if (!Array.isArray(rawContent))
    return {
      text: stringifyContent(rawContent),
      reasoning: "",
      toolCalls: [],
      toolResults: []
    };
  let texts = [], reasonings = [], toolCalls = [], toolResults = [], callCounter = 0;
  for (let item of rawContent) {
    if (typeof item == "string") {
      item.trim() && texts.push(item);
      continue;
    }
    if (!isRecord(item)) continue;
    let type = typeof item.type == "string" ? item.type.toLowerCase() : "";
    if (type === "text" || type === "input_text" || type === "output_text" || type === "markdown") {
      let t = typeof item.text == "string" ? item.text : typeof item.content == "string" ? item.content : "";
      t && texts.push(t);
    } else if (type === "thinking" || type === "reasoning" || type === "thought") {
      let r = typeof item.thinking == "string" ? item.thinking : typeof item.text == "string" ? item.text : typeof item.summary == "string" ? item.summary : "";
      r.trim() && reasonings.push(r);
    } else if (type === "tool_use" || type === "tool-call" || type === "tool_call" || type === "toolcall" || type === "function_call") {
      callCounter += 1;
      let id = String(item.id ?? item.call_id ?? item.callId ?? `${fallbackCallPrefix}_${callCounter}`), name2 = String(item.name ?? item.toolName ?? "tool"), rawArgs = item.input ?? item.arguments ?? item.args ?? {}, argsStr = typeof rawArgs == "string" ? rawArgs : JSON.stringify(rawArgs ?? {});
      toolCalls.push({ id, name: name2, arguments: argsStr });
    } else if (type === "tool_result" || type === "tool-result" || type === "toolresult") {
      let callId = String(item.tool_use_id ?? item.call_id ?? item.callId ?? item.id ?? ""), output = stringifyContent(item.content ?? item.output ?? item.result ?? ""), isError = item.is_error === !0 || item.isError === !0;
      callId && toolResults.push({
        callId,
        name: typeof item.name == "string" ? item.name : void 0,
        output,
        isError
      });
    } else type === "image" || type === "image_url" ? texts.push("[Image attachment]") : typeof item.text == "string" && item.text.trim() && texts.push(item.text);
  }
  return {
    text: texts.join(`
`).trim(),
    reasoning: reasonings.join(`

`).trim(),
    toolCalls,
    toolResults
  };
}
function buildNormalizedSession(input) {
  let messages = input.messages.filter(
    (m) => m.text.trim().length > 0 || !!m.reasoning?.trim() || m.toolCalls && m.toolCalls.length > 0 || m.toolResults && m.toolResults.length > 0
  );
  if (!messages.some(
    (m) => m.role === "user" && m.text.trim().length > 0 || m.role === "assistant" && (m.text.trim().length > 0 || (m.toolCalls?.length ?? 0) > 0)
  )) return null;
  let firstVisible = messages.find((m) => m.role === "user" && m.text.trim().length > 0) ?? messages[0], fallbackNow = Date.now(), firstTs = normalizeTimestamp(messages[0]?.timestamp, fallbackNow), lastTs = normalizeTimestamp(messages[messages.length - 1]?.timestamp, firstTs), createdAt = normalizeTimestamp(input.createdAt, firstTs), updatedAt = Math.max(createdAt, normalizeTimestamp(input.updatedAt, lastTs)), cleanedCwd = cleanWorkspacePath(input.cwd), titleCandidate = (input.title?.trim() || firstVisible.text.trim() || input.sourceSessionId).replace(/\s+/g, " "), title = titleCandidate.length > 100 ? `${titleCandidate.slice(0, 99).trimEnd()}\u2026` : titleCandidate, turnCount = 0, toolCallCount = 0, detectedModel = input.model;
  for (let msg of messages)
    msg.role === "user" && msg.text.trim().length > 0 && (turnCount += 1), msg.toolCalls && (toolCallCount += msg.toolCalls.length), !detectedModel && msg.model && (detectedModel = msg.model);
  return turnCount === 0 && (turnCount = 1), {
    harnessId: input.harnessId,
    sourceSessionId: input.sourceSessionId,
    sourceKey: `${input.harnessId}:${input.sourceSessionId}`,
    title,
    cwd: cleanedCwd,
    projectName: deriveProjectName(cleanedCwd),
    createdAt,
    updatedAt,
    model: detectedModel,
    messageCount: messages.length,
    turnCount,
    toolCallCount,
    sourcePath: input.sourcePath,
    previewSnippet: makeSnippet(firstVisible.text || title, 150),
    locator: input.locator,
    messages
  };
}
function stripToSummary(session) {
  let { messages: _omit, ...summary } = session;
  return summary;
}
function parseClaudeStyleJsonl(records, options) {
  let sessionId = options.fallbackSessionId, cwd = options.fallbackCwd, title = options.fallbackTitle ?? null, model, createdAt, updatedAt, messages = [];
  for (let rec of records) {
    let type = typeof rec.type == "string" ? rec.type : "";
    if (typeof rec.sessionId == "string" && rec.sessionId.trim() && (sessionId = rec.sessionId.trim()), typeof rec.cwd == "string" && rec.cwd.trim() && (cwd = cleanWorkspacePath(rec.cwd) ?? cwd), type === "workspace-directories" && Array.isArray(rec.directories)) {
      let firstDir = rec.directories.find((d) => typeof d == "string" && d.trim());
      typeof firstDir == "string" && (cwd = cleanWorkspacePath(firstDir) ?? cwd);
      continue;
    }
    if (type === "runtime-config") {
      typeof rec.model == "string" && rec.model.trim() && (model = rec.model.trim());
      continue;
    }
    if (type === "summary" && typeof rec.summary == "string" && rec.summary.trim()) {
      title = rec.summary.trim();
      continue;
    }
    if (type === "custom-title" && typeof rec.customTitle == "string" && rec.customTitle.trim()) {
      title = rec.customTitle.trim();
      continue;
    }
    if (type === "session-meta" || type === "session_meta") {
      typeof rec.title == "string" && rec.title.trim() && (title = rec.title.trim());
      continue;
    }
    if (options.skipSidechain !== !1 && rec.isSidechain === !0 || rec.isMeta === !0) continue;
    if (type === "reasoning") {
      let ts2 = normalizeTimestamp(rec.timestamp, options.fileMtimeMs);
      (createdAt === void 0 || ts2 < createdAt) && (createdAt = ts2), (updatedAt === void 0 || ts2 > updatedAt) && (updatedAt = ts2);
      let rText = (Array.isArray(rec.rawContent) ? rec.rawContent : Array.isArray(rec.content) ? rec.content : []).map((b) => isRecord(b) && typeof b.text == "string" ? b.text : "").filter((s) => s.trim()).join(`

`), pd2 = isRecord(rec.providerData) ? rec.providerData : null, recModel2 = typeof pd2?.model == "string" ? pd2.model : model;
      recModel2 && !model && (model = recModel2), rText && messages.push({
        role: "assistant",
        timestamp: ts2,
        text: "",
        reasoning: rText,
        model: recModel2,
        provider: `imported-${options.harnessId}`
      });
      continue;
    }
    if (type === "function_call" || type === "custom_tool_call") {
      let ts2 = normalizeTimestamp(rec.timestamp, options.fileMtimeMs), callId = String(rec.call_id ?? rec.callId ?? rec.id ?? `call_${messages.length}`), name2 = String(rec.name ?? "tool"), rawArgs = rec.arguments ?? rec.input ?? "{}";
      messages.push({
        role: "assistant",
        timestamp: ts2,
        text: "",
        toolCalls: [{ id: callId, name: name2, arguments: typeof rawArgs == "string" ? rawArgs : JSON.stringify(rawArgs) }],
        model,
        provider: `imported-${options.harnessId}`
      });
      continue;
    }
    if (type === "function_call_output" || type === "custom_tool_call_output") {
      let ts2 = normalizeTimestamp(rec.timestamp, options.fileMtimeMs), callId = String(rec.call_id ?? rec.callId ?? rec.id ?? "");
      callId && messages.push({
        role: "tool",
        timestamp: ts2,
        text: "",
        toolResults: [
          {
            callId,
            output: stringifyContent(rec.output ?? rec.content ?? rec.result),
            isError: rec.is_error === !0 || rec.isError === !0
          }
        ]
      });
      continue;
    }
    if (type !== "user" && type !== "assistant" && type !== "message") continue;
    let msgObj = isRecord(rec.message) && type !== "message" ? rec.message : rec, rawRole = typeof msgObj.role == "string" ? msgObj.role : type;
    if (rawRole !== "user" && rawRole !== "assistant") continue;
    let ts = normalizeTimestamp(rec.timestamp ?? msgObj.timestamp, options.fileMtimeMs);
    (createdAt === void 0 || ts < createdAt) && (createdAt = ts), (updatedAt === void 0 || ts > updatedAt) && (updatedAt = ts);
    let blocks = extractStructuredBlocks(msgObj.content), pd = isRecord(rec.providerData) ? rec.providerData : null, recModel = (typeof msgObj.model == "string" ? msgObj.model : void 0) ?? (typeof pd?.model == "string" ? pd.model : void 0) ?? model;
    if (recModel && !model && (model = recModel), rawRole === "user") {
      let cleanedText = stripInternalPromptTags(blocks.text);
      blocks.toolResults.length > 0 && !cleanedText ? messages.push({
        role: "tool",
        timestamp: ts,
        text: "",
        toolResults: blocks.toolResults
      }) : (cleanedText || blocks.toolResults.length > 0) && messages.push({
        role: "user",
        timestamp: ts,
        text: cleanedText,
        toolResults: blocks.toolResults.length > 0 ? blocks.toolResults : void 0
      });
    } else rawRole === "assistant" && (blocks.text || blocks.reasoning || blocks.toolCalls.length > 0) && messages.push({
      role: "assistant",
      timestamp: ts,
      text: blocks.text,
      reasoning: blocks.reasoning || void 0,
      toolCalls: blocks.toolCalls.length > 0 ? blocks.toolCalls : void 0,
      model: recModel,
      provider: `imported-${options.harnessId}`
    });
  }
  return buildNormalizedSession({
    harnessId: options.harnessId,
    sourceSessionId: sessionId,
    sourcePath: options.sourcePath,
    cwd,
    title,
    createdAt: createdAt ?? options.fileMtimeMs,
    updatedAt: updatedAt ?? options.fileMtimeMs,
    model,
    messages
  });
}
function stripInternalPromptTags(text) {
  let out = text.trim();
  if (!out) return "";
  let uqMatch = /<user_query>\s*([\s\S]*?)\s*<\/user_query>/i.exec(out);
  if (uqMatch?.[1])
    return uqMatch[1].trim();
  if (/^<(?:local-command-caveat|command-name|local-command-stdout|system-reminder)\b/i.test(out)) {
    let stripped = out.replace(/<local-command-caveat[^>]*>[\s\S]*?<\/local-command-caveat>/gi, "").replace(/<system-reminder[^>]*>[\s\S]*?<\/system-reminder>/gi, "").trim();
    if (!stripped) return "";
    out = stripped;
  }
  return out;
}

// packages/modules/session-import/src/core/adapters/antigravity.ts
function resolveAntigravityRoots(ctx) {
  let candidates = [];
  return ctx.customPath && candidates.push(expandTilde(ctx.customPath, ctx.homeDir)), ctx.env.ANTIGRAVITY_HOME && candidates.push(expandTilde(ctx.env.ANTIGRAVITY_HOME, ctx.homeDir)), candidates.push(path3.join(ctx.homeDir, ".gemini", "antigravity")), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p));
}
function readAnnotationTitle(root, convId) {
  let pbtxtPath = path3.join(root, "annotations", `${convId}.pbtxt`);
  if (!isFileSync(pbtxtPath)) return null;
  try {
    let content = fs3.readFileSync(pbtxtPath, "utf8"), match = /title:\s*"((?:\\.|[^"\\])*)"/.exec(content);
    return match?.[1] ? JSON.parse(`"${match[1]}"`) : null;
  } catch {
    return null;
  }
}
function extractAntigravityCwd(root, convId) {
  let dbPath = path3.join(root, "conversations", `${convId}.db`);
  if (!isFileSync(dbPath)) return null;
  let handle = openReadOnlySqlite(dbPath);
  if (!handle) return null;
  try {
    if (!handle.tableExists("trajectory_metadata_blob")) return null;
    let row = handle.get("SELECT data FROM trajectory_metadata_blob LIMIT 1");
    if (!row?.data) return null;
    let text = Buffer.from(row.data).toString("utf8"), match = /file:\/\/\/[^\x00-\x1f"<>|]+/.exec(text);
    if (!match?.[0]) return null;
    let cleanedUri = match[0].replace(/[\u0080-\uffff].*$/, "").trim(), decoded = decodeFileUri(cleanedUri);
    return cleanWorkspacePath(decoded);
  } catch {
    return null;
  } finally {
    handle.close();
  }
}
function cleanAntigravityUserText(raw) {
  let match = /<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/i.exec(raw);
  return match?.[1] ? match[1].trim() : raw.replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/gi, "").replace(/<USER_SETTINGS_CHANGE>[\s\S]*?<\/USER_SETTINGS_CHANGE>/gi, "").trim();
}
async function parseAntigravityConversation(root, convId, transcriptPath) {
  let stat;
  try {
    stat = await fsp2.stat(transcriptPath);
  } catch {
    return null;
  }
  let records = await readJsonlRecords(transcriptPath);
  if (records.length === 0) return null;
  let title = readAnnotationTitle(root, convId), cwd = extractAntigravityCwd(root, convId), model, createdAt, updatedAt, messages = [], callCounter = 0;
  for (let rec of records) {
    let type = typeof rec.type == "string" ? rec.type : "", source = typeof rec.source == "string" ? rec.source : "", ts = normalizeTimestamp(rec.created_at ?? rec.timestamp, stat.mtimeMs);
    if ((createdAt === void 0 || ts < createdAt) && (createdAt = ts), (updatedAt === void 0 || ts > updatedAt) && (updatedAt = ts), typeof rec.model == "string" && rec.model.trim() && (model = rec.model.trim()), type === "USER_INPUT" || source === "USER_EXPLICIT") {
      let text = cleanAntigravityUserText(stringifyContent(rec.content ?? rec.text));
      text && messages.push({ role: "user", timestamp: ts, text });
      continue;
    }
    if (type === "PLANNER_RESPONSE") {
      let text = stringifyContent(rec.response ?? rec.content ?? rec.text), reasoning = stringifyContent(rec.thinking ?? rec.thought ?? rec.reasoning), toolCalls = [];
      if (Array.isArray(rec.tool_calls))
        for (let tc of rec.tool_calls) {
          if (!isRecord(tc)) continue;
          callCounter += 1;
          let id = String(tc.id ?? `ag_call_${rec.step_index ?? 0}_${callCounter}`), name2 = String(tc.name ?? "tool"), rawArgs = tc.args ?? tc.arguments ?? {};
          toolCalls.push({
            id,
            name: name2,
            arguments: typeof rawArgs == "string" ? rawArgs : JSON.stringify(rawArgs)
          });
        }
      (text || reasoning || toolCalls.length > 0) && messages.push({
        role: "assistant",
        timestamp: ts,
        text,
        reasoning: reasoning || void 0,
        toolCalls: toolCalls.length > 0 ? toolCalls : void 0,
        model: typeof rec.model == "string" ? rec.model : model,
        provider: "imported-antigravity"
      });
      continue;
    }
    if (source === "MODEL" && type !== "CHECKPOINT" && type !== "EPHEMERAL_MESSAGE") {
      let output = stringifyContent(rec.content ?? rec.output ?? rec.result);
      if (!output) continue;
      let prevAssistant = [...messages].reverse().find((m) => m.role === "assistant" && m.toolCalls && m.toolCalls.length > 0);
      if (prevAssistant?.toolCalls) {
        let matchedCallIds = new Set(
          messages.filter((m) => m.role === "tool" && m.toolResults).flatMap((m) => m.toolResults.map((r) => r.callId))
        ), nextCall = prevAssistant.toolCalls.find((c) => !matchedCallIds.has(c.id));
        nextCall && messages.push({
          role: "tool",
          timestamp: ts,
          text: "",
          toolResults: [
            {
              callId: nextCall.id,
              name: nextCall.name,
              output,
              isError: rec.status === "ERROR" || rec.status === "FAILED"
            }
          ]
        });
      }
    }
  }
  return buildNormalizedSession({
    harnessId: "antigravity",
    sourceSessionId: convId,
    sourcePath: transcriptPath,
    cwd,
    title,
    createdAt: createdAt ?? stat.mtimeMs,
    updatedAt: updatedAt ?? stat.mtimeMs,
    model,
    messages,
    locator: { root, convId }
  });
}
var antigravityAdapter = {
  id: "antigravity",
  async scan(ctx) {
    let roots = resolveAntigravityRoots(ctx);
    if (roots.length === 0)
      return { detected: !1, detectedRoots: [], sessions: [] };
    let sessions = [], seen = /* @__PURE__ */ new Set();
    for (let root of roots) {
      let brainDir = path3.join(root, "brain");
      if (!isDirectorySync(brainDir)) continue;
      let entries;
      try {
        entries = await fsp2.readdir(brainDir, { withFileTypes: !0 });
      } catch {
        continue;
      }
      for (let entry of entries) {
        if (!entry.isDirectory()) continue;
        let convId = entry.name;
        if (seen.has(convId)) continue;
        let compactPath = path3.join(brainDir, convId, ".system_generated", "logs", "transcript.jsonl"), fullPath = path3.join(brainDir, convId, ".system_generated", "logs", "transcript_full.jsonl"), target = isFileSync(compactPath) ? compactPath : isFileSync(fullPath) ? fullPath : null;
        if (!target) continue;
        let parsed = await parseAntigravityConversation(root, convId, target);
        parsed && (seen.add(convId), sessions.push(stripToSummary(parsed)));
      }
    }
    return {
      detected: !0,
      detectedRoots: roots,
      sessions
    };
  },
  async loadSession(_ctx, record) {
    let root = typeof record.locator?.root == "string" ? record.locator.root : path3.resolve(record.sourcePath, "..", "..", "..", "..", ".."), convId = typeof record.locator?.convId == "string" ? record.locator.convId : record.sourceSessionId;
    return parseAntigravityConversation(root, convId, record.sourcePath);
  }
};

// packages/modules/session-import/src/core/adapters/claude-code.ts
import fsp3 from "node:fs/promises";
import path4 from "node:path";
function resolveClaudeRoots(ctx) {
  let candidates = [];
  if (ctx.customPath) {
    let custom = expandTilde(ctx.customPath, ctx.homeDir);
    candidates.push(path4.join(custom, "projects"), custom);
  }
  if (ctx.env.CLAUDE_CONFIG_DIR) {
    let envDir = expandTilde(ctx.env.CLAUDE_CONFIG_DIR, ctx.homeDir);
    candidates.push(path4.join(envDir, "projects"), envDir);
  }
  return candidates.push(path4.join(ctx.homeDir, ".claude", "projects")), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p));
}
async function readSessionsIndex(projectDir) {
  let map = /* @__PURE__ */ new Map(), idxPath = path4.join(projectDir, "sessions-index.json"), raw = await safeReadJson(idxPath);
  if (!raw) return map;
  let entries = Array.isArray(raw.entries) ? raw.entries : Array.isArray(raw) ? raw : [];
  for (let item of entries) {
    if (!isRecord(item)) continue;
    let id = typeof item.sessionId == "string" ? item.sessionId : typeof item.id == "string" ? item.id : "";
    if (!id) continue;
    let title = typeof item.customTitle == "string" && item.customTitle.trim() ? item.customTitle.trim() : typeof item.summary == "string" && item.summary.trim() ? item.summary.trim() : typeof item.firstPrompt == "string" && item.firstPrompt.trim() ? item.firstPrompt.trim() : void 0, cwd = typeof item.projectPath == "string" ? item.projectPath : void 0;
    map.set(id, { title, cwd });
  }
  return map;
}
async function parseClaudeFile(filePath, encodedDirName, indexEntry) {
  let stat;
  try {
    stat = await fsp3.stat(filePath);
  } catch {
    return null;
  }
  let records = await readJsonlRecords(filePath);
  if (records.length === 0) return null;
  let fallbackSessionId = path4.basename(filePath, ".jsonl"), fallbackCwd = cleanWorkspacePath(indexEntry?.cwd) ?? decodeEncodedProjectDir(encodedDirName);
  return parseClaudeStyleJsonl(records, {
    harnessId: "claude-code",
    fallbackSessionId,
    sourcePath: filePath,
    fallbackCwd,
    fallbackTitle: indexEntry?.title ?? null,
    fileMtimeMs: stat.mtimeMs,
    skipSidechain: !0
  });
}
var claudeCodeAdapter = {
  id: "claude-code",
  async scan(ctx) {
    let roots = resolveClaudeRoots(ctx);
    if (roots.length === 0)
      return { detected: !1, detectedRoots: [], sessions: [] };
    let sessions = [], seen = /* @__PURE__ */ new Set();
    for (let root of roots) {
      let entries;
      try {
        entries = await fsp3.readdir(root, { withFileTypes: !0 });
      } catch {
        continue;
      }
      for (let entry of entries) {
        if (entry.isFile() && entry.name.endsWith(".jsonl")) {
          let full = path4.join(root, entry.name), parsed = await parseClaudeFile(full, path4.basename(root));
          parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
          continue;
        }
        if (!entry.isDirectory()) continue;
        let projectDir = path4.join(root, entry.name), files;
        try {
          files = await fsp3.readdir(projectDir, { withFileTypes: !0 });
        } catch {
          continue;
        }
        let jsonls = files.filter((f) => f.isFile() && f.name.endsWith(".jsonl") && !f.name.startsWith("agent-"));
        if (jsonls.length === 0) continue;
        let indexMap = await readSessionsIndex(projectDir);
        for (let jf of jsonls) {
          let full = path4.join(projectDir, jf.name), id = path4.basename(jf.name, ".jsonl"), parsed = await parseClaudeFile(full, entry.name, indexMap.get(id));
          parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
        }
      }
    }
    return {
      detected: !0,
      detectedRoots: roots,
      sessions
    };
  },
  async loadSession(_ctx, record) {
    let projectDir = path4.dirname(record.sourcePath), indexMap = await readSessionsIndex(projectDir);
    return parseClaudeFile(record.sourcePath, path4.basename(projectDir), indexMap.get(record.sourceSessionId));
  }
};

// packages/modules/session-import/src/core/adapters/codex.ts
import fs4 from "node:fs";
import fsp4 from "node:fs/promises";
import path5 from "node:path";
function resolveCodexHomes(ctx) {
  let candidates = [];
  return ctx.customPath && candidates.push(expandTilde(ctx.customPath, ctx.homeDir)), ctx.env.CODEX_HOME && candidates.push(expandTilde(ctx.env.CODEX_HOME, ctx.homeDir)), candidates.push(path5.join(ctx.homeDir, ".codex")), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p));
}
async function readCodexThreadTitles(codexHomes) {
  let titles = /* @__PURE__ */ new Map();
  for (let home of codexHomes) {
    let idxPath = path5.join(home, "session_index.jsonl");
    if (fs4.existsSync(idxPath))
      try {
        let records = await readJsonlRecords(idxPath);
        for (let rec of records) {
          let id = typeof rec.id == "string" ? rec.id.trim() : "", name2 = typeof rec.thread_name == "string" ? rec.thread_name.trim() : "";
          id && name2 && titles.set(id, name2);
        }
      } catch {
      }
  }
  return titles;
}
function isCodexBoilerplateUserText(text) {
  let trimmed = text.trim();
  return !!(!trimmed || /^<(?:app-context|multi_agent_role|environment_context|INSTRUCTIONS|permissions instructions|collaboration_mode|AGENTS\.md|user_instructions)\b/i.test(trimmed) || trimmed.startsWith("# AGENTS.md instructions for "));
}
async function parseCodexRollout(filePath, threadTitles) {
  let stat;
  try {
    stat = await fsp4.stat(filePath);
  } catch {
    return null;
  }
  let records = await readJsonlRecords(filePath);
  if (records.length === 0) return null;
  let sessionId = path5.basename(filePath, ".jsonl"), cwd = null, createdAt, updatedAt, model, messages = [], pendingReasoning = "", pendingToolCalls = [], sawResponseItemMessages = !1, flushPendingAssistantCalls = (ts) => {
    pendingToolCalls.length === 0 && !pendingReasoning || (messages.push({
      role: "assistant",
      timestamp: ts,
      text: "",
      reasoning: pendingReasoning || void 0,
      toolCalls: pendingToolCalls.length > 0 ? [...pendingToolCalls] : void 0,
      model,
      provider: "imported-codex"
    }), pendingReasoning = "", pendingToolCalls = []);
  };
  for (let rec of records) {
    let ts = normalizeTimestamp(rec.timestamp, stat.mtimeMs);
    (createdAt === void 0 || ts < createdAt) && (createdAt = ts), (updatedAt === void 0 || ts > updatedAt) && (updatedAt = ts);
    let type = typeof rec.type == "string" ? rec.type : "", payload = isRecord(rec.payload) ? rec.payload : null;
    if (type === "session_meta" && payload) {
      typeof payload.session_id == "string" && payload.session_id.trim() ? sessionId = payload.session_id.trim() : typeof payload.id == "string" && payload.id.trim() && (sessionId = payload.id.trim()), typeof payload.cwd == "string" && (cwd = cleanWorkspacePath(payload.cwd) ?? cwd), typeof payload.model == "string" && (model = payload.model), payload.timestamp && (createdAt = normalizeTimestamp(payload.timestamp, createdAt ?? stat.mtimeMs));
      continue;
    }
    if (type === "turn_context" && payload) {
      typeof payload.cwd == "string" && (cwd = cleanWorkspacePath(payload.cwd) ?? cwd), typeof payload.model == "string" && (model = payload.model);
      continue;
    }
    if (type === "response_item" && payload) {
      let pType = typeof payload.type == "string" ? payload.type : "";
      if (pType === "message") {
        let role = typeof payload.role == "string" ? payload.role : "";
        if (role === "developer" || role === "system") continue;
        let blocks = extractStructuredBlocks(payload.content);
        if (role === "user") {
          if (isCodexBoilerplateUserText(blocks.text)) continue;
          flushPendingAssistantCalls(ts), sawResponseItemMessages = !0, messages.push({
            role: "user",
            timestamp: ts,
            text: blocks.text
          });
        } else if (role === "assistant") {
          sawResponseItemMessages = !0;
          let reasoning = [pendingReasoning, blocks.reasoning].filter(Boolean).join(`

`), toolCalls = [...pendingToolCalls, ...blocks.toolCalls];
          pendingReasoning = "", pendingToolCalls = [], (blocks.text || reasoning || toolCalls.length > 0) && messages.push({
            role: "assistant",
            timestamp: ts,
            text: blocks.text,
            reasoning: reasoning || void 0,
            toolCalls: toolCalls.length > 0 ? toolCalls : void 0,
            model,
            provider: "imported-codex"
          });
        }
        continue;
      }
      if (pType === "reasoning") {
        let summary = Array.isArray(payload.summary) ? payload.summary.map((s) => isRecord(s) && typeof s.text == "string" ? s.text : "").filter(Boolean).join(`
`) : typeof payload.text == "string" ? payload.text : "";
        summary.trim() && (pendingReasoning = pendingReasoning ? `${pendingReasoning}

${summary.trim()}` : summary.trim());
        continue;
      }
      if (pType === "function_call" || pType === "custom_tool_call") {
        let callId = String(payload.call_id ?? payload.id ?? `codex_call_${messages.length}_${pendingToolCalls.length}`), name2 = String(payload.name ?? "tool"), rawArgs = payload.arguments ?? payload.input ?? "{}", args = typeof rawArgs == "string" ? rawArgs : JSON.stringify(rawArgs);
        pendingToolCalls.push({ id: callId, name: name2, arguments: args });
        continue;
      }
      if (pType === "function_call_output" || pType === "custom_tool_call_output") {
        flushPendingAssistantCalls(ts);
        let callId = String(payload.call_id ?? payload.id ?? ""), output = stringifyContent(payload.output ?? payload.result ?? "");
        if (callId) {
          let result = {
            callId,
            output,
            isError: payload.is_error === !0 || payload.status === "error"
          };
          messages.push({
            role: "tool",
            timestamp: ts,
            text: "",
            toolResults: [result]
          });
        }
        continue;
      }
    }
    if (type === "event_msg" && payload && !sawResponseItemMessages) {
      let evType = typeof payload.type == "string" ? payload.type : "";
      evType === "user_message" && typeof payload.message == "string" && !isCodexBoilerplateUserText(payload.message) ? messages.push({
        role: "user",
        timestamp: ts,
        text: payload.message.trim()
      }) : evType === "agent_message" && typeof payload.message == "string" && payload.message.trim() && messages.push({
        role: "assistant",
        timestamp: ts,
        text: payload.message.trim(),
        model,
        provider: "imported-codex"
      });
    }
  }
  return flushPendingAssistantCalls(updatedAt ?? stat.mtimeMs), buildNormalizedSession({
    harnessId: "codex",
    sourceSessionId: sessionId,
    sourcePath: filePath,
    cwd,
    title: threadTitles.get(sessionId) ?? null,
    createdAt: createdAt ?? stat.mtimeMs,
    updatedAt: updatedAt ?? stat.mtimeMs,
    model,
    messages
  });
}
var codexAdapter = {
  id: "codex",
  async scan(ctx) {
    let homes = resolveCodexHomes(ctx);
    if (homes.length === 0)
      return { detected: !1, detectedRoots: [], sessions: [] };
    let threadTitles = await readCodexThreadTitles(homes), searchDirs = [];
    for (let home of homes) {
      let sessionsDir = path5.join(home, "sessions"), archivedDir = path5.join(home, "archived_sessions");
      isDirectorySync(sessionsDir) && searchDirs.push(sessionsDir), isDirectorySync(archivedDir) && searchDirs.push(archivedDir), !isDirectorySync(sessionsDir) && !isDirectorySync(archivedDir) && searchDirs.push(home);
    }
    let files = [];
    for (let dir of searchDirs) {
      let found = await walkFiles(dir, {
        maxDepth: 5,
        filter: (name2) => name2.endsWith(".jsonl") && name2 !== "session_index.jsonl"
      });
      files.push(...found);
    }
    let sessions = [], seen = /* @__PURE__ */ new Set();
    for (let file of files) {
      let parsed = await parseCodexRollout(file, threadTitles);
      parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
    }
    return {
      detected: !0,
      detectedRoots: searchDirs.length > 0 ? searchDirs : homes,
      sessions
    };
  },
  async loadSession(ctx, record) {
    let homes = resolveCodexHomes(ctx), threadTitles = await readCodexThreadTitles(homes);
    return parseCodexRollout(record.sourcePath, threadTitles);
  }
};

// packages/modules/session-import/src/core/adapters/cursor.ts
import fs5 from "node:fs";
import path6 from "node:path";
function resolveCursorUserDirs(ctx) {
  let candidates = [];
  if (ctx.customPath) {
    let custom = expandTilde(ctx.customPath, ctx.homeDir);
    candidates.push(path6.join(custom, "User"), custom);
  }
  if (ctx.env.CURSOR_USER_DATA_DIR) {
    let envDir = expandTilde(ctx.env.CURSOR_USER_DATA_DIR, ctx.homeDir);
    candidates.push(path6.join(envDir, "User"), envDir);
  }
  return candidates.push(
    path6.join(getRoamingAppData(ctx), "Cursor", "User"),
    path6.join(ctx.homeDir, ".config", "Cursor", "User")
  ), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p) || isFileSync(p));
}
function decodeBlobToString(val) {
  return typeof val == "string" ? val : val instanceof Uint8Array || Buffer.isBuffer(val) ? Buffer.from(val).toString("utf8") : "";
}
function collectWorkspaceComposerMap(userDir) {
  let composerToCwd = /* @__PURE__ */ new Map(), wsStorage = path6.join(userDir, "workspaceStorage");
  if (!isDirectorySync(wsStorage)) return composerToCwd;
  let entries;
  try {
    entries = fs5.readdirSync(wsStorage, { withFileTypes: !0 });
  } catch {
    return composerToCwd;
  }
  for (let entry of entries) {
    if (!entry.isDirectory()) continue;
    let dir = path6.join(wsStorage, entry.name), wsJsonPath = path6.join(dir, "workspace.json"), cwd = null;
    if (isFileSync(wsJsonPath))
      try {
        let wsObj = JSON.parse(fs5.readFileSync(wsJsonPath, "utf8")), folder = typeof wsObj?.folder == "string" ? wsObj.folder : typeof wsObj?.workspace == "string" ? wsObj.workspace : "";
        folder && (cwd = cleanWorkspacePath(decodeFileUri(folder)));
      } catch {
      }
    if (!cwd) continue;
    let wsDbPath = path6.join(dir, "state.vscdb");
    if (!isFileSync(wsDbPath)) continue;
    let handle = openReadOnlySqlite(wsDbPath);
    if (handle)
      try {
        if (handle.tableExists("ItemTable")) {
          let row = handle.get(
            "SELECT value FROM ItemTable WHERE key = 'composer.composerData' LIMIT 1"
          );
          if (row?.value) {
            let parsed = JSON.parse(decodeBlobToString(row.value)), allComposers = Array.isArray(parsed?.allComposers) ? parsed.allComposers : [];
            for (let item of allComposers)
              isRecord(item) && typeof item.composerId == "string" && composerToCwd.set(item.composerId, cwd);
          }
        }
      } catch {
      } finally {
        handle.close();
      }
  }
  return composerToCwd;
}
function parseBubbleObject(bubble, fallbackTs, index) {
  let rawType = bubble.type, role = rawType === 1 || rawType === "user" ? "user" : rawType === 2 || rawType === "ai" || rawType === "assistant" ? "assistant" : null;
  if (!role) return null;
  let ts = normalizeTimestamp(bubble.createdAt ?? bubble.timestamp, fallbackTs + index * 10), text = stringifyContent(bubble.text ?? bubble.richText ?? bubble.rawText), thinkingObj = bubble.thinking, reasoning = isRecord(thinkingObj) ? stringifyContent(thinkingObj.text ?? thinkingObj.thinking) : stringifyContent(thinkingObj), toolCalls = [], toolResults = [];
  if (isRecord(bubble.toolFormerData)) {
    let tf = bubble.toolFormerData, callId = String(tf.toolCallId ?? tf.id ?? `cursor_tool_${index}`), name2 = String(tf.name ?? tf.toolName ?? "cursor_tool"), rawArgs = tf.rawArgs ?? tf.params ?? tf.input ?? {}, argsStr = typeof rawArgs == "string" ? rawArgs : JSON.stringify(rawArgs);
    toolCalls.push({ id: callId, name: name2, arguments: argsStr });
    let out = stringifyContent(tf.result ?? tf.output ?? tf.additionalData);
    out && toolResults.push({
      callId,
      name: name2,
      output: out,
      isError: tf.status === "error" || tf.status === "cancelled"
    });
  }
  return role === "user" ? text ? { role: "user", timestamp: ts, text } : null : !text && !reasoning && toolCalls.length === 0 ? null : {
    role: "assistant",
    timestamp: ts,
    text,
    reasoning: reasoning || void 0,
    toolCalls: toolCalls.length > 0 ? toolCalls : void 0,
    toolResults: toolResults.length > 0 ? toolResults : void 0,
    model: typeof bubble.modelType == "string" ? bubble.modelType : void 0,
    provider: "imported-cursor"
  };
}
function readCursorGlobalDb(dbPath, composerToCwd, targetComposerId) {
  let handle = openReadOnlySqlite(dbPath);
  if (!handle) return [];
  let sessions = [];
  try {
    let kvTable = handle.tableExists("cursorDiskKV") ? "cursorDiskKV" : handle.tableExists("ItemTable") ? "ItemTable" : null;
    if (!kvTable) return [];
    let composerRows = targetComposerId ? handle.all(
      `SELECT key, value FROM "${kvTable}" WHERE key = ?`,
      `composerData:${targetComposerId}`
    ) : handle.all(
      `SELECT key, value FROM "${kvTable}" WHERE key LIKE 'composerData:%'`
    );
    for (let row of composerRows) {
      let composerId = row.key.slice(13);
      if (!composerId) continue;
      let data;
      try {
        data = JSON.parse(decodeBlobToString(row.value));
      } catch {
        continue;
      }
      if (!isRecord(data)) continue;
      let title = typeof data.name == "string" && data.name.trim() || typeof data.title == "string" && data.title.trim() || null, createdAt = normalizeTimestamp(data.createdAt, Date.now()), updatedAt = normalizeTimestamp(data.lastUpdatedAt ?? data.updatedAt, createdAt), cwd = composerToCwd.get(composerId) ?? cleanWorkspacePath(data.workspacePath ?? data.cwd ?? data.rootPath);
      !cwd && Array.isArray(data.workspaceUris) && typeof data.workspaceUris[0] == "string" && (cwd = cleanWorkspacePath(decodeFileUri(data.workspaceUris[0])));
      let bubbles = loadCursorBubbles(handle, kvTable, composerId, data), messages = [];
      for (let i = 0; i < bubbles.length; i += 1) {
        let msg = parseBubbleObject(bubbles[i], createdAt, i);
        msg && messages.push(msg);
      }
      let built = buildNormalizedSession({
        harnessId: "cursor",
        sourceSessionId: composerId,
        sourcePath: dbPath,
        cwd,
        title,
        createdAt,
        updatedAt,
        messages,
        locator: { dbPath }
      });
      built && sessions.push(built);
    }
  } finally {
    handle.close();
  }
  return sessions;
}
function loadCursorBubbles(handle, kvTable, composerId, composerData) {
  if (Array.isArray(composerData.conversation) && composerData.conversation.length > 0)
    return composerData.conversation.filter((item) => isRecord(item));
  let rows = handle.all(
    `SELECT key, value FROM "${kvTable}" WHERE key LIKE ?`,
    `bubbleId:${composerId}:%`
  ), byBubbleId = /* @__PURE__ */ new Map(), prefix = `bubbleId:${composerId}:`;
  for (let row of rows)
    try {
      let parsed = JSON.parse(decodeBlobToString(row.value));
      if (isRecord(parsed)) {
        let bid = row.key.slice(prefix.length);
        byBubbleId.set(bid, parsed);
      }
    } catch {
    }
  let headers = Array.isArray(composerData.fullConversationHeadersOnly) ? composerData.fullConversationHeadersOnly : [];
  if (headers.length > 0) {
    let ordered = [];
    for (let h of headers) {
      if (!isRecord(h) || typeof h.bubbleId != "string") continue;
      let found = byBubbleId.get(h.bubbleId);
      found && ordered.push(found);
    }
    if (ordered.length > 0) return ordered;
  }
  return [...byBubbleId.values()].sort(
    (a, b) => normalizeTimestamp(a.createdAt, 0) - normalizeTimestamp(b.createdAt, 0)
  );
}
var cursorAdapter = {
  id: "cursor",
  async scan(ctx) {
    let userDirs = resolveCursorUserDirs(ctx);
    if (userDirs.length === 0)
      return { detected: !1, detectedRoots: [], sessions: [] };
    let sessions = [], seen = /* @__PURE__ */ new Set(), detectedRoots = [];
    for (let dir of userDirs) {
      let dbPath = isFileSync(dir) ? dir : path6.join(dir, "globalStorage", "state.vscdb");
      if (!isFileSync(dbPath)) continue;
      detectedRoots.push(dir);
      let composerToCwd = isDirectorySync(dir) ? collectWorkspaceComposerMap(dir) : /* @__PURE__ */ new Map();
      for (let s of readCursorGlobalDb(dbPath, composerToCwd))
        seen.has(s.sourceSessionId) || (seen.add(s.sourceSessionId), sessions.push(stripToSummary(s)));
    }
    return {
      detected: detectedRoots.length > 0,
      detectedRoots,
      sessions
    };
  },
  async loadSession(ctx, record) {
    let dbPath = typeof record.locator?.dbPath == "string" ? record.locator.dbPath : record.sourcePath, userDirs = resolveCursorUserDirs(ctx), composerToCwd = userDirs[0] && isDirectorySync(userDirs[0]) ? collectWorkspaceComposerMap(userDirs[0]) : /* @__PURE__ */ new Map();
    return readCursorGlobalDb(dbPath, composerToCwd, record.sourceSessionId)[0] ?? null;
  }
};

// packages/modules/session-import/src/core/adapters/hermes.ts
import fsp5 from "node:fs/promises";
import path7 from "node:path";
function resolveHermesHomes(ctx) {
  let candidates = [];
  return ctx.customPath && candidates.push(expandTilde(ctx.customPath, ctx.homeDir)), ctx.env.HERMES_HOME && candidates.push(expandTilde(ctx.env.HERMES_HOME, ctx.homeDir)), candidates.push(path7.join(ctx.homeDir, ".hermes")), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p) || isFileSync(p));
}
function parseHermesSqlite(dbPath, targetSessionId) {
  let handle = openReadOnlySqlite(dbPath);
  if (!handle) return [];
  let out = [];
  try {
    if (!handle.tableExists("sessions") || !handle.tableExists("messages")) return [];
    let sessionRows = targetSessionId ? handle.all("SELECT * FROM sessions WHERE id = ?", targetSessionId) : handle.all("SELECT * FROM sessions ORDER BY started_at DESC");
    for (let row of sessionRows) {
      let id = String(row.id ?? "").trim();
      if (!id) continue;
      let msgRows = handle.all(
        "SELECT * FROM messages WHERE session_id = ? ORDER BY id ASC",
        id
      );
      if (msgRows.length === 0) continue;
      let cwd = cleanWorkspacePath(row.cwd ?? row.working_dir ?? row.workspace_path);
      if (!cwd && typeof row.model_config == "string")
        try {
          let cfg = JSON.parse(row.model_config);
          isRecord(cfg) && (cwd = cleanWorkspacePath(cfg.cwd ?? cfg.workspace));
        } catch {
        }
      let model = typeof row.model == "string" ? row.model : void 0, title = typeof row.title == "string" && row.title.trim() ? row.title.trim() : null, messages = [];
      for (let mr of msgRows) {
        let role = String(mr.role ?? "").toLowerCase();
        if (role === "system") continue;
        let ts = normalizeTimestamp(mr.timestamp, normalizeTimestamp(row.started_at, Date.now())), rawContent = mr.content;
        if (typeof rawContent == "string" && (rawContent.startsWith("[") || rawContent.startsWith("{")))
          try {
            rawContent = JSON.parse(rawContent);
          } catch {
          }
        let blocks = extractStructuredBlocks(rawContent), reasoning = [
          blocks.reasoning,
          typeof mr.reasoning == "string" ? mr.reasoning : ""
        ].filter((s) => s.trim()).join(`

`), toolCalls = [...blocks.toolCalls];
        if (typeof mr.tool_calls == "string" && mr.tool_calls.trim())
          try {
            let parsed = JSON.parse(mr.tool_calls);
            if (Array.isArray(parsed))
              for (let ci = 0; ci < parsed.length; ci += 1) {
                let tc = parsed[ci];
                if (!isRecord(tc)) continue;
                let fn = isRecord(tc.function) ? tc.function : tc;
                toolCalls.push({
                  id: String(tc.id ?? `hermes_call_${mr.id}_${ci}`),
                  name: String(fn.name ?? tc.name ?? "tool"),
                  arguments: typeof fn.arguments == "string" ? fn.arguments : JSON.stringify(fn.arguments ?? {})
                });
              }
          } catch {
          }
        if (role === "user")
          blocks.text && messages.push({ role: "user", timestamp: ts, text: blocks.text });
        else if (role === "assistant")
          (blocks.text || reasoning || toolCalls.length > 0) && messages.push({
            role: "assistant",
            timestamp: ts,
            text: blocks.text,
            reasoning: reasoning || void 0,
            toolCalls: toolCalls.length > 0 ? toolCalls : void 0,
            model,
            provider: "imported-hermes"
          });
        else if (role === "tool") {
          let callId = String(mr.tool_call_id ?? "");
          callId && messages.push({
            role: "tool",
            timestamp: ts,
            text: "",
            toolResults: [
              {
                callId,
                name: typeof mr.tool_name == "string" ? mr.tool_name : void 0,
                output: blocks.text || stringifyContent(mr.content),
                isError: !1
              }
            ]
          });
        }
      }
      let built = buildNormalizedSession({
        harnessId: "hermes",
        sourceSessionId: id,
        sourcePath: dbPath,
        cwd,
        title,
        createdAt: row.started_at,
        updatedAt: row.ended_at ?? row.started_at,
        model,
        messages,
        locator: { kind: "sqlite", dbPath }
      });
      built && out.push(built);
    }
  } finally {
    handle.close();
  }
  return out;
}
async function parseHermesFile(filePath) {
  let stat;
  try {
    stat = await fsp5.stat(filePath);
  } catch {
    return null;
  }
  let rawMessages = [], title = null, cwd = null, model, sessionId = path7.basename(filePath, path7.extname(filePath));
  if (filePath.endsWith(".jsonl"))
    rawMessages = await readJsonlRecords(filePath);
  else {
    let obj = await safeReadJson(filePath);
    if (!obj) return null;
    typeof obj.id == "string" && (sessionId = obj.id), typeof obj.title == "string" && (title = obj.title), cwd = cleanWorkspacePath(obj.cwd ?? obj.workspace), typeof obj.model == "string" && (model = obj.model), rawMessages = Array.isArray(obj.messages) ? obj.messages : [];
  }
  let messages = [];
  for (let i = 0; i < rawMessages.length; i += 1) {
    let rec = rawMessages[i];
    if (!isRecord(rec)) continue;
    let role = String(rec.role ?? "").toLowerCase(), ts = normalizeTimestamp(rec.timestamp, stat.mtimeMs + i), blocks = extractStructuredBlocks(rec.content);
    role === "user" && blocks.text ? messages.push({ role: "user", timestamp: ts, text: blocks.text }) : role === "assistant" && (blocks.text || blocks.reasoning || blocks.toolCalls.length > 0) ? messages.push({
      role: "assistant",
      timestamp: ts,
      text: blocks.text,
      reasoning: blocks.reasoning || void 0,
      toolCalls: blocks.toolCalls.length > 0 ? blocks.toolCalls : void 0,
      model: typeof rec.model == "string" ? rec.model : model,
      provider: "imported-hermes"
    }) : role === "tool" && typeof rec.tool_call_id == "string" && messages.push({
      role: "tool",
      timestamp: ts,
      text: "",
      toolResults: [{ callId: rec.tool_call_id, output: blocks.text }]
    });
  }
  return buildNormalizedSession({
    harnessId: "hermes",
    sourceSessionId: sessionId,
    sourcePath: filePath,
    cwd,
    title,
    createdAt: stat.birthtimeMs || stat.mtimeMs,
    updatedAt: stat.mtimeMs,
    model,
    messages,
    locator: { kind: "file" }
  });
}
var hermesAdapter = {
  id: "hermes",
  async scan(ctx) {
    let roots = resolveHermesHomes(ctx);
    if (roots.length === 0)
      return { detected: !1, detectedRoots: [], sessions: [] };
    let sessions = [], seen = /* @__PURE__ */ new Set();
    for (let root of roots) {
      let dbPath = isFileSync(root) ? root : path7.join(root, "state.db");
      if (isFileSync(dbPath))
        for (let s of parseHermesSqlite(dbPath))
          seen.has(s.sourceSessionId) || (seen.add(s.sourceSessionId), sessions.push(stripToSummary(s)));
      let sessionsDir = isDirectorySync(root) ? path7.join(root, "sessions") : null;
      if (sessionsDir && isDirectorySync(sessionsDir)) {
        let files = await walkFiles(sessionsDir, {
          maxDepth: 2,
          filter: (name2) => name2.endsWith(".jsonl") || name2.endsWith(".json")
        });
        for (let file of files) {
          let parsed = await parseHermesFile(file);
          parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
        }
      }
    }
    return {
      detected: !0,
      detectedRoots: roots,
      sessions
    };
  },
  async loadSession(_ctx, record) {
    return record.locator?.kind === "sqlite" && typeof record.locator.dbPath == "string" ? parseHermesSqlite(record.locator.dbPath, record.sourceSessionId)[0] ?? null : parseHermesFile(record.sourcePath);
  }
};

// packages/modules/session-import/src/core/adapters/kimi-code.ts
import fsp6 from "node:fs/promises";
import path8 from "node:path";
import { createHash } from "node:crypto";
function resolveKimiRoots(ctx) {
  let candidates = [];
  return ctx.customPath && candidates.push(expandTilde(ctx.customPath, ctx.homeDir)), ctx.env.KIMI_CODE_HOME && candidates.push(expandTilde(ctx.env.KIMI_CODE_HOME, ctx.homeDir)), ctx.env.KIMI_DATA_DIR && candidates.push(expandTilde(ctx.env.KIMI_DATA_DIR, ctx.homeDir)), candidates.push(
    path8.join(ctx.homeDir, ".kimi-code"),
    path8.join(ctx.homeDir, ".kimi"),
    path8.join(getRoamingAppData(ctx), "kimi-desktop")
  ), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p));
}
async function readKimiWorkDirMap(roots) {
  let byHash = /* @__PURE__ */ new Map(), bySessionId = /* @__PURE__ */ new Map();
  for (let root of roots) {
    let kimiJson = await safeReadJson(path8.join(root, "kimi.json"));
    if (kimiJson && Array.isArray(kimiJson.work_dirs))
      for (let wd of kimiJson.work_dirs) {
        let dirPath = typeof wd == "string" ? wd : isRecord(wd) && typeof wd.path == "string" ? wd.path : "";
        if (!dirPath) continue;
        let hash = createHash("md5").update(dirPath).digest("hex");
        byHash.set(hash, dirPath);
      }
    let idxPath = path8.join(root, "session_index.jsonl");
    if (isFileSync(idxPath)) {
      let recs = await readJsonlRecords(idxPath);
      for (let rec of recs) {
        let sid = String(rec.sessionId ?? rec.id ?? "").trim();
        if (!sid) continue;
        let cwd = typeof rec.workDir == "string" ? rec.workDir : typeof rec.cwd == "string" ? rec.cwd : void 0, title = typeof rec.title == "string" ? rec.title : void 0;
        bySessionId.set(sid, { cwd, title });
      }
    }
    let createdWs = await safeReadJson(path8.join(root, "kimi-agent", "created-workspaces.json"));
    if (createdWs)
      for (let wsPath of Object.keys(createdWs)) {
        let hash = createHash("md5").update(wsPath).digest("hex");
        byHash.set(hash, wsPath);
      }
  }
  return { byHash, bySessionId };
}
async function parseKimiSessionFile(filePath, maps) {
  let stat;
  try {
    stat = await fsp6.stat(filePath);
  } catch {
    return null;
  }
  let records = await readJsonlRecords(filePath);
  if (records.length === 0) return null;
  let sessionDir = path8.dirname(filePath), parentDirName = path8.basename(sessionDir), grandParentName = path8.basename(path8.dirname(sessionDir)), sessionId = parentDirName === "main" || parentDirName === "agents" ? path8.basename(path8.resolve(sessionDir, "..", "..")) : parentDirName === "sessions" ? path8.basename(filePath, ".jsonl") : parentDirName, stateObj = await safeReadJson(path8.join(sessionDir, "state.json")) ?? await safeReadJson(path8.join(sessionDir, "..", "..", "state.json")), indexed = maps.bySessionId.get(sessionId), cwd = cleanWorkspacePath(stateObj?.workDir ?? stateObj?.cwd) ?? cleanWorkspacePath(indexed?.cwd) ?? cleanWorkspacePath(maps.byHash.get(grandParentName)), title = typeof stateObj?.title == "string" && stateObj.title.trim() || indexed?.title || null, model, createdAt, updatedAt, messages = [], wireAssistantText = "", wireAssistantReasoning = "", wireAssistantTs = 0, wireToolCalls = [], flushWireAssistant = () => {
    !wireAssistantText.trim() && !wireAssistantReasoning.trim() && wireToolCalls.length === 0 || (messages.push({
      role: "assistant",
      timestamp: wireAssistantTs || stat.mtimeMs,
      text: wireAssistantText.trim(),
      reasoning: wireAssistantReasoning.trim() || void 0,
      toolCalls: wireToolCalls.length > 0 ? [...wireToolCalls] : void 0,
      model,
      provider: "imported-kimi-code"
    }), wireAssistantText = "", wireAssistantReasoning = "", wireToolCalls = [], wireAssistantTs = 0);
  };
  for (let i = 0; i < records.length; i += 1) {
    let rec = records[i], ts = normalizeTimestamp(rec.timestamp ?? rec.ts, stat.mtimeMs + i);
    if ((createdAt === void 0 || ts < createdAt) && (createdAt = ts), (updatedAt === void 0 || ts > updatedAt) && (updatedAt = ts), typeof rec.workDir == "string" && !cwd && (cwd = cleanWorkspacePath(rec.workDir)), typeof rec.cwd == "string" && !cwd && (cwd = cleanWorkspacePath(rec.cwd)), typeof rec.model == "string" && !model && (model = rec.model), typeof rec.role == "string") {
      let role = rec.role.toLowerCase();
      if (role === "system") continue;
      let blocks = extractStructuredBlocks(rec.content, "kimi_call"), toolCalls = [...blocks.toolCalls];
      if (Array.isArray(rec.tool_calls))
        for (let ci = 0; ci < rec.tool_calls.length; ci += 1) {
          let tc = rec.tool_calls[ci];
          if (!isRecord(tc)) continue;
          let fn = isRecord(tc.function) ? tc.function : tc;
          toolCalls.push({
            id: String(tc.id ?? `kimi_call_${i}_${ci}`),
            name: String(fn.name ?? "tool"),
            arguments: typeof fn.arguments == "string" ? fn.arguments : JSON.stringify(fn.arguments ?? {})
          });
        }
      if (role === "user" && blocks.text)
        messages.push({ role: "user", timestamp: ts, text: blocks.text });
      else if (role === "assistant" && (blocks.text || blocks.reasoning || toolCalls.length > 0))
        messages.push({
          role: "assistant",
          timestamp: ts,
          text: blocks.text,
          reasoning: blocks.reasoning || void 0,
          toolCalls: toolCalls.length > 0 ? toolCalls : void 0,
          model: typeof rec.model == "string" ? rec.model : model,
          provider: "imported-kimi-code"
        });
      else if (role === "tool") {
        let callId = String(rec.tool_call_id ?? "");
        callId && messages.push({
          role: "tool",
          timestamp: ts,
          text: "",
          toolResults: [{ callId, output: blocks.text || stringifyContent(rec.content) }]
        });
      }
      continue;
    }
    let msg = isRecord(rec.message) ? rec.message : rec, evType = String(msg.type ?? rec.event ?? rec.type ?? ""), payload = isRecord(msg.payload) ? msg.payload : isRecord(rec.payload) ? rec.payload : msg;
    if (evType === "TurnBegin" || evType === "turn.prompt") {
      flushWireAssistant();
      let userText = stringifyContent(payload.user_input ?? payload.prompt ?? payload.text ?? payload.content);
      userText && messages.push({ role: "user", timestamp: ts, text: userText });
    } else if (evType === "context.append_message") {
      flushWireAssistant();
      let m = isRecord(payload.message) ? payload.message : payload, role = String(m.role ?? "").toLowerCase(), blocks = extractStructuredBlocks(m.content);
      role === "user" && blocks.text ? messages.push({ role: "user", timestamp: ts, text: blocks.text }) : role === "assistant" && (blocks.text || blocks.reasoning || blocks.toolCalls.length > 0) && messages.push({
        role: "assistant",
        timestamp: ts,
        text: blocks.text,
        reasoning: blocks.reasoning || void 0,
        toolCalls: blocks.toolCalls.length > 0 ? blocks.toolCalls : void 0,
        model,
        provider: "imported-kimi-code"
      });
    } else if (evType === "ContentPart" || evType === "context.append_loop_event") {
      let part = isRecord(payload.part) ? payload.part : isRecord(payload.content) && isRecord(payload.content.part) ? payload.content.part : payload, pType = String(part.type ?? "").toLowerCase();
      if (wireAssistantTs = wireAssistantTs || ts, pType === "think" || pType === "thinking" || pType === "reasoning") {
        let chunk = stringifyContent(part.think ?? part.thinking ?? part.text);
        chunk && (wireAssistantReasoning += chunk);
      } else if (pType === "text" || typeof part.text == "string") {
        let chunk = stringifyContent(part.text);
        chunk && (wireAssistantText += chunk);
      }
    } else if (evType === "ToolCall") {
      wireAssistantTs = wireAssistantTs || ts;
      let fn = isRecord(payload.function) ? payload.function : payload;
      wireToolCalls.push({
        id: String(payload.id ?? `kimi_wire_${i}`),
        name: String(fn.name ?? payload.name ?? "tool"),
        arguments: typeof fn.arguments == "string" ? fn.arguments : JSON.stringify(fn.arguments ?? payload.args ?? {})
      });
    } else if (evType === "ToolResult") {
      flushWireAssistant();
      let callId = String(payload.tool_call_id ?? payload.call_id ?? payload.id ?? ""), retVal = isRecord(payload.return_value) ? payload.return_value : payload;
      callId && messages.push({
        role: "tool",
        timestamp: ts,
        text: "",
        toolResults: [
          {
            callId,
            output: stringifyContent(retVal.output ?? retVal.message ?? retVal.content),
            isError: retVal.is_error === !0
          }
        ]
      });
    } else (evType === "TurnEnd" || evType === "StepEnd") && flushWireAssistant();
  }
  return flushWireAssistant(), buildNormalizedSession({
    harnessId: "kimi-code",
    sourceSessionId: sessionId,
    sourcePath: filePath,
    cwd,
    title,
    createdAt: createdAt ?? stat.mtimeMs,
    updatedAt: updatedAt ?? stat.mtimeMs,
    model,
    messages
  });
}
var kimiCodeAdapter = {
  id: "kimi-code",
  async scan(ctx) {
    let roots = resolveKimiRoots(ctx);
    if (roots.length === 0)
      return { detected: !1, detectedRoots: [], sessions: [] };
    let maps = await readKimiWorkDirMap(roots), sessions = [], seen = /* @__PURE__ */ new Set();
    for (let root of roots) {
      let searchDirs = dedupeExistingPaths([
        path8.join(root, "sessions"),
        path8.join(root, "daimon-share", "daimon", "agents"),
        root
      ]).filter((p) => isDirectorySync(p));
      for (let dir of searchDirs) {
        let files = await walkFiles(dir, {
          maxDepth: 5,
          filter: (name2) => name2 === "wire.jsonl" || name2 === "context.jsonl" || name2.endsWith(".jsonl") && name2 !== "session_index.jsonl"
        });
        files.sort((a, b) => {
          let aCtx = path8.basename(a) === "context.jsonl" ? 0 : 1, bCtx = path8.basename(b) === "context.jsonl" ? 0 : 1;
          return aCtx - bCtx;
        });
        for (let file of files) {
          let parsed = await parseKimiSessionFile(file, maps);
          parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
        }
      }
    }
    return {
      detected: !0,
      detectedRoots: roots,
      sessions
    };
  },
  async loadSession(ctx, record) {
    let roots = resolveKimiRoots(ctx), maps = await readKimiWorkDirMap(roots);
    return parseKimiSessionFile(record.sourcePath, maps);
  }
};

// packages/modules/session-import/src/core/adapters/kiro.ts
import fsp7 from "node:fs/promises";
import path9 from "node:path";
function resolveKiroRoots(ctx) {
  let candidates = [];
  return ctx.customPath && candidates.push(expandTilde(ctx.customPath, ctx.homeDir)), ctx.env.KIRO_HOME && candidates.push(expandTilde(ctx.env.KIRO_HOME, ctx.homeDir)), candidates.push(
    path9.join(getRoamingAppData(ctx), "Kiro", "User", "globalStorage", "kiro.kiroagent"),
    path9.join(ctx.homeDir, ".kiro"),
    path9.join(getXdgDataHome(ctx), "kiro-cli"),
    path9.join(getLocalAppData(ctx), "kiro-cli"),
    path9.join(getRoamingAppData(ctx), "kiro-cli")
  ), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p) || isFileSync(p));
}
async function parseKiroChatFile(filePath) {
  let stat;
  try {
    stat = await fsp7.stat(filePath);
  } catch {
    return null;
  }
  let obj = await safeReadJson(filePath);
  if (!obj) return null;
  let rawList = Array.isArray(obj.chat) ? obj.chat : Array.isArray(obj.messages) ? obj.messages : Array.isArray(obj.history) ? obj.history : [];
  if (rawList.length === 0) return null;
  let sessionId = typeof obj.executionId == "string" && obj.executionId.trim() || typeof obj.sessionId == "string" && obj.sessionId.trim() || typeof obj.id == "string" && obj.id.trim() || path9.basename(filePath, path9.extname(filePath)), cwd = cleanWorkspacePath(obj.workspaceDirectory) ?? cleanWorkspacePath(obj.workspacePath) ?? cleanWorkspacePath(obj.cwd), title = typeof obj.title == "string" && obj.title.trim() || typeof obj.name == "string" && obj.name.trim() || null, baseTs = normalizeTimestamp(obj.createdAt ?? obj.startTime, stat.birthtimeMs || stat.mtimeMs), messages = [];
  for (let i = 0; i < rawList.length; i += 1) {
    let item = rawList[i];
    if (!isRecord(item)) continue;
    let role = String(item.role ?? item.sender ?? "").toLowerCase(), ts = normalizeTimestamp(item.timestamp ?? item.createdAt, baseTs + i * 100), blocks = extractStructuredBlocks(item.content ?? item.message ?? item.text);
    role === "human" || role === "user" ? blocks.text && messages.push({ role: "user", timestamp: ts, text: blocks.text }) : (role === "bot" || role === "assistant" || role === "agent" || role === "model") && (blocks.text || blocks.reasoning || blocks.toolCalls.length > 0) && messages.push({
      role: "assistant",
      timestamp: ts,
      text: blocks.text,
      reasoning: blocks.reasoning || void 0,
      toolCalls: blocks.toolCalls.length > 0 ? blocks.toolCalls : void 0,
      model: typeof item.model == "string" ? item.model : void 0,
      provider: "imported-kiro"
    });
  }
  return buildNormalizedSession({
    harnessId: "kiro",
    sourceSessionId: sessionId,
    sourcePath: filePath,
    cwd,
    title,
    createdAt: baseTs,
    updatedAt: normalizeTimestamp(obj.updatedAt ?? obj.lastUpdatedAt, stat.mtimeMs),
    messages,
    locator: { kind: "chat-file" }
  });
}
function parseKiroCliSqlite(dbPath, targetSessionId) {
  let handle = openReadOnlySqlite(dbPath);
  if (!handle) return [];
  let results = [];
  try {
    let tableName = handle.tableExists("conversations_v2") ? "conversations_v2" : handle.tableExists("conversations") ? "conversations" : null;
    if (!tableName) return [];
    let rows = tableName === "conversations_v2" && targetSessionId ? handle.all(`SELECT * FROM "${tableName}" WHERE conversation_id = ?`, targetSessionId) : handle.all(`SELECT * FROM "${tableName}"`);
    for (let row of rows) {
      let cwd = cleanWorkspacePath(row.key), convId = String(row.conversation_id ?? row.key ?? "").trim();
      if (!convId || targetSessionId && convId !== targetSessionId) continue;
      let payload;
      try {
        payload = typeof row.value == "string" ? JSON.parse(row.value) : null;
      } catch {
        continue;
      }
      if (!isRecord(payload)) continue;
      let history = Array.isArray(payload.history) ? payload.history : [];
      if (history.length === 0) continue;
      let createdAt = normalizeTimestamp(row.created_at, Date.now()), updatedAt = normalizeTimestamp(row.updated_at, createdAt), messages = [];
      for (let i = 0; i < history.length; i += 1) {
        let entry = history[i];
        if (!isRecord(entry)) continue;
        let ts = normalizeTimestamp(entry.timestamp, createdAt + i * 100);
        if (isRecord(entry.user)) {
          let u = entry.user, content = isRecord(u.content) ? u.content : u, prompt = stringifyContent(
            (isRecord(content.Prompt) ? content.Prompt.prompt : void 0) ?? content.prompt ?? content.text ?? u.content
          );
          prompt && messages.push({ role: "user", timestamp: ts, text: prompt });
        }
        if (isRecord(entry.assistant)) {
          let a = entry.assistant, resp = isRecord(a.Response) ? a.Response : isRecord(a.ToolUse) ? a.ToolUse : a, text = stringifyContent(resp.content ?? resp.text ?? a.content), toolCalls = [], toolResults = [];
          if (Array.isArray(resp.tool_uses))
            for (let ti = 0; ti < resp.tool_uses.length; ti += 1) {
              let tu = resp.tool_uses[ti];
              isRecord(tu) && toolCalls.push({
                id: String(tu.id ?? `kiro_call_${i}_${ti}`),
                name: String(tu.name ?? "tool"),
                arguments: typeof tu.args == "string" ? tu.args : JSON.stringify(tu.args ?? {})
              });
            }
          (text || toolCalls.length > 0) && messages.push({
            role: "assistant",
            timestamp: ts + 10,
            text,
            toolCalls: toolCalls.length > 0 ? toolCalls : void 0,
            toolResults: toolResults.length > 0 ? toolResults : void 0,
            provider: "imported-kiro"
          });
        }
      }
      let built = buildNormalizedSession({
        harnessId: "kiro",
        sourceSessionId: convId,
        sourcePath: dbPath,
        cwd,
        title: typeof payload.title == "string" ? payload.title : null,
        createdAt,
        updatedAt,
        messages,
        locator: { kind: "sqlite", dbPath }
      });
      built && results.push(built);
    }
  } finally {
    handle.close();
  }
  return results;
}
var kiroAdapter = {
  id: "kiro",
  async scan(ctx) {
    let roots = resolveKiroRoots(ctx);
    if (roots.length === 0)
      return { detected: !1, detectedRoots: [], sessions: [] };
    let sessions = [], seen = /* @__PURE__ */ new Set();
    for (let root of roots) {
      let dbPath = isFileSync(root) ? root : path9.join(root, "data.sqlite3");
      if (isFileSync(dbPath))
        for (let s of parseKiroCliSqlite(dbPath))
          seen.has(s.sourceSessionId) || (seen.add(s.sourceSessionId), sessions.push(stripToSummary(s)));
      if (isDirectorySync(root)) {
        let files = await walkFiles(root, {
          maxDepth: 4,
          filter: (name2) => name2.endsWith(".chat") || name2.endsWith(".json") && !["settings.json", "mcp.json", "package.json", "preferences.json"].includes(name2.toLowerCase())
        });
        for (let file of files) {
          let parsed = await parseKiroChatFile(file);
          parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
        }
      }
    }
    return {
      detected: !0,
      detectedRoots: roots,
      sessions
    };
  },
  async loadSession(_ctx, record) {
    return record.locator?.kind === "sqlite" && typeof record.locator.dbPath == "string" ? parseKiroCliSqlite(record.locator.dbPath, record.sourceSessionId)[0] ?? null : parseKiroChatFile(record.sourcePath);
  }
};

// packages/modules/session-import/src/core/adapters/opencode.ts
import path10 from "node:path";
function resolveOpenCodeRoots(ctx) {
  let candidates = [];
  return ctx.customPath && candidates.push(expandTilde(ctx.customPath, ctx.homeDir)), ctx.env.OPENCODE_DATA_DIR && candidates.push(expandTilde(ctx.env.OPENCODE_DATA_DIR, ctx.homeDir)), candidates.push(
    path10.join(getXdgDataHome(ctx), "opencode"),
    path10.join(ctx.homeDir, ".local", "share", "opencode"),
    path10.join(getLocalAppData(ctx), "opencode"),
    path10.join(getRoamingAppData(ctx), "opencode")
  ), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p) || isFileSync(p));
}
function parseOpenCodeSqlite(dbPath, targetSessionId) {
  let handle = openReadOnlySqlite(dbPath);
  if (!handle) return [];
  let results = [];
  try {
    let projectMap = /* @__PURE__ */ new Map();
    if (handle.tableExists("project"))
      for (let p of handle.all("SELECT id, worktree FROM project"))
        typeof p.id == "string" && typeof p.worktree == "string" && projectMap.set(p.id, p.worktree);
    if (handle.tableExists("session_v2") && handle.tableExists("session_message")) {
      let rows = targetSessionId ? handle.all("SELECT * FROM session_v2 WHERE id = ?", targetSessionId) : handle.all("SELECT * FROM session_v2 ORDER BY time_updated DESC");
      for (let row of rows) {
        let id = String(row.id ?? "").trim();
        if (!id || !targetSessionId && row.parent_id) continue;
        let msgRows = handle.all(
          "SELECT * FROM session_message WHERE session_id = ? ORDER BY seq ASC, time_created ASC",
          id
        );
        if (msgRows.length === 0) continue;
        let cwd = cleanWorkspacePath(row.directory) ?? cleanWorkspacePath(typeof row.project_id == "string" ? projectMap.get(row.project_id) : null), title = typeof row.title == "string" && row.title.trim() ? row.title.trim() : null, detectedModel, messages = [];
        for (let mr of msgRows) {
          let msgType = String(mr.type ?? "").toLowerCase(), ts = normalizeTimestamp(mr.time_created, Date.now()), data = {};
          if (typeof mr.data == "string")
            try {
              let parsed = JSON.parse(mr.data);
              isRecord(parsed) && (data = parsed);
            } catch {
            }
          if (msgType === "user") {
            let text = typeof data.text == "string" && data.text.trim() || (isRecord(data.metadata) && typeof data.metadata.displayText == "string" ? data.metadata.displayText.trim() : "");
            text && messages.push({ role: "user", timestamp: ts, text });
          } else if (msgType === "assistant") {
            let modelObj = isRecord(data.model) ? data.model : null, mId = modelObj && typeof modelObj.id == "string" && modelObj.id || modelObj && typeof modelObj.modelID == "string" && modelObj.modelID || void 0;
            mId && !detectedModel && (detectedModel = mId);
            let texts = [], reasonings = [], toolCalls = [], toolResults = [], contentArr = Array.isArray(data.content) ? data.content : [];
            for (let ci = 0; ci < contentArr.length; ci += 1) {
              let part = contentArr[ci];
              if (!isRecord(part)) continue;
              let pType = String(part.type ?? "").toLowerCase();
              if (pType === "text") {
                let t = stringifyContent(part.text);
                t && texts.push(t);
              } else if (pType === "reasoning" || pType === "thinking") {
                let r = stringifyContent(part.text ?? part.thinking);
                r && reasonings.push(r);
              } else if (pType === "tool" || pType === "tool-invocation" || pType === "tool_use" || pType === "tool-call") {
                let callId = String(part.callID ?? part.callId ?? part.id ?? `oc_call_${mr.seq}_${ci}`), name2 = String(part.tool ?? part.name ?? "tool"), state = isRecord(part.state) ? part.state : part, rawInput = state.input ?? part.input ?? part.args ?? {};
                toolCalls.push({
                  id: callId,
                  name: name2,
                  arguments: typeof rawInput == "string" ? rawInput : JSON.stringify(rawInput)
                });
                let output = stringifyContent(state.output ?? state.error ?? part.output);
                output && toolResults.push({
                  callId,
                  name: name2,
                  output,
                  isError: state.status === "error" || !!state.error
                });
              }
            }
            let textStr = texts.join(`
`).trim(), reasoningStr = reasonings.join(`

`).trim();
            (textStr || reasoningStr || toolCalls.length > 0) && messages.push({
              role: "assistant",
              timestamp: ts,
              text: textStr,
              reasoning: reasoningStr || void 0,
              toolCalls: toolCalls.length > 0 ? toolCalls : void 0,
              toolResults: toolResults.length > 0 ? toolResults : void 0,
              model: mId,
              provider: "imported-opencode"
            });
          }
        }
        let built = buildNormalizedSession({
          harnessId: "opencode",
          sourceSessionId: id,
          sourcePath: dbPath,
          cwd,
          title,
          createdAt: row.time_created,
          updatedAt: row.time_updated ?? row.time_created,
          model: detectedModel,
          messages,
          locator: { kind: "sqlite-v2", dbPath }
        });
        built && results.push(built);
      }
    }
    if (handle.tableExists("session") && handle.tableExists("message")) {
      let hasPart = handle.tableExists("part"), rows = targetSessionId ? handle.all("SELECT * FROM session WHERE id = ?", targetSessionId) : handle.all("SELECT * FROM session ORDER BY time_updated DESC");
      for (let row of rows) {
        let id = String(row.id ?? "").trim();
        if (!id || !targetSessionId && row.parent_id) continue;
        let msgRows = handle.all("SELECT * FROM message WHERE session_id = ? ORDER BY time_created ASC", id);
        if (msgRows.length === 0) continue;
        let cwd = cleanWorkspacePath(row.directory) ?? cleanWorkspacePath(typeof row.project_id == "string" ? projectMap.get(row.project_id) : null), title = typeof row.title == "string" && row.title.trim() ? row.title.trim() : null, messages = [], detectedModel;
        for (let mr of msgRows) {
          let msgId = String(mr.id ?? ""), ts = normalizeTimestamp(mr.time_created, Date.now()), meta = {};
          if (typeof mr.data == "string")
            try {
              let p = JSON.parse(mr.data);
              isRecord(p) && (meta = p);
            } catch {
            }
          let role = String(meta.role ?? mr.role ?? "").toLowerCase(), mId = typeof meta.modelID == "string" ? meta.modelID : void 0;
          mId && !detectedModel && (detectedModel = mId);
          let partRows = hasPart ? handle.all("SELECT * FROM part WHERE message_id = ? ORDER BY time_created ASC", msgId) : [], texts = [], reasonings = [], toolCalls = [], toolResults = [];
          for (let pi = 0; pi < partRows.length; pi += 1) {
            let pData = {};
            if (typeof partRows[pi]?.data == "string")
              try {
                let parsed = JSON.parse(partRows[pi].data);
                isRecord(parsed) && (pData = parsed);
              } catch {
              }
            let pType = String(pData.type ?? "").toLowerCase();
            if (pType === "text") {
              let t = stringifyContent(pData.text);
              t && texts.push(t);
            } else if (pType === "reasoning") {
              let r = stringifyContent(pData.text);
              r && reasonings.push(r);
            } else if (pType === "tool") {
              let callId = String(pData.callID ?? `oc1_call_${pi}`), name2 = String(pData.tool ?? "tool"), st = isRecord(pData.state) ? pData.state : {};
              toolCalls.push({
                id: callId,
                name: name2,
                arguments: typeof st.input == "string" ? st.input : JSON.stringify(st.input ?? {})
              });
              let out = stringifyContent(st.output ?? st.error);
              out && toolResults.push({ callId, name: name2, output: out, isError: st.status === "error" });
            }
          }
          let textStr = texts.join(`
`).trim(), reasoningStr = reasonings.join(`

`).trim();
          role === "user" && textStr ? messages.push({ role: "user", timestamp: ts, text: textStr }) : role === "assistant" && (textStr || reasoningStr || toolCalls.length > 0) && messages.push({
            role: "assistant",
            timestamp: ts,
            text: textStr,
            reasoning: reasoningStr || void 0,
            toolCalls: toolCalls.length > 0 ? toolCalls : void 0,
            toolResults: toolResults.length > 0 ? toolResults : void 0,
            model: mId,
            provider: "imported-opencode"
          });
        }
        let built = buildNormalizedSession({
          harnessId: "opencode",
          sourceSessionId: id,
          sourcePath: dbPath,
          cwd,
          title,
          createdAt: row.time_created,
          updatedAt: row.time_updated ?? row.time_created,
          model: detectedModel,
          messages,
          locator: { kind: "sqlite-v1", dbPath }
        });
        built && results.push(built);
      }
    }
  } finally {
    handle.close();
  }
  return results;
}
async function parseLegacyJsonSession(storageDir, infoPath) {
  let info = await safeReadJson(infoPath);
  if (!info) return null;
  let sessionId = typeof info.id == "string" ? info.id : path10.basename(infoPath, ".json"), msgDir = path10.join(storageDir, "message", sessionId);
  if (!isDirectorySync(msgDir)) return null;
  let msgFiles = await walkFiles(msgDir, { maxDepth: 1, filter: (n) => n.endsWith(".json") }), rawMsgs = [];
  for (let mf of msgFiles) {
    let obj = await safeReadJson(mf);
    if (!obj) continue;
    let timeObj2 = isRecord(obj.time) ? obj.time : {};
    rawMsgs.push({
      id: typeof obj.id == "string" ? obj.id : path10.basename(mf, ".json"),
      role: String(obj.role ?? "").toLowerCase(),
      ts: normalizeTimestamp(timeObj2.created ?? obj.createdAt, Date.now()),
      model: typeof obj.modelID == "string" ? obj.modelID : void 0
    });
  }
  rawMsgs.sort((a, b) => a.ts - b.ts);
  let messages = [];
  for (let rm of rawMsgs) {
    let partDir = path10.join(storageDir, "part", rm.id), partFiles = isDirectorySync(partDir) ? await walkFiles(partDir, { maxDepth: 1, filter: (n) => n.endsWith(".json") }) : [], texts = [];
    for (let pf of partFiles) {
      let pObj = await safeReadJson(pf);
      pObj?.type === "text" && typeof pObj.text == "string" && texts.push(pObj.text);
    }
    let text = texts.join(`
`).trim();
    text && (rm.role === "user" ? messages.push({ role: "user", timestamp: rm.ts, text }) : rm.role === "assistant" && messages.push({ role: "assistant", timestamp: rm.ts, text, model: rm.model, provider: "imported-opencode" }));
  }
  let timeObj = isRecord(info.time) ? info.time : {};
  return buildNormalizedSession({
    harnessId: "opencode",
    sourceSessionId: sessionId,
    sourcePath: infoPath,
    cwd: cleanWorkspacePath(info.directory),
    title: typeof info.title == "string" ? info.title : null,
    createdAt: timeObj.created,
    updatedAt: timeObj.updated ?? timeObj.created,
    messages,
    locator: { kind: "legacy-json", storageDir }
  });
}
var opencodeAdapter = {
  id: "opencode",
  async scan(ctx) {
    let roots = resolveOpenCodeRoots(ctx);
    if (roots.length === 0)
      return { detected: !1, detectedRoots: [], sessions: [] };
    let sessions = [], seen = /* @__PURE__ */ new Set();
    for (let root of roots) {
      let dbPath = isFileSync(root) ? root : path10.join(root, "opencode.db");
      if (isFileSync(dbPath))
        for (let s of parseOpenCodeSqlite(dbPath))
          seen.has(s.sourceSessionId) || (seen.add(s.sourceSessionId), sessions.push(stripToSummary(s)));
      let storageDir = isDirectorySync(root) ? path10.join(root, "storage") : null;
      if (storageDir && isDirectorySync(path10.join(storageDir, "session"))) {
        let infoFiles = await walkFiles(path10.join(storageDir, "session"), {
          maxDepth: 3,
          filter: (name2) => name2.endsWith(".json")
        });
        for (let infoFile of infoFiles) {
          let parsed = await parseLegacyJsonSession(storageDir, infoFile);
          parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
        }
      }
    }
    return {
      detected: !0,
      detectedRoots: roots,
      sessions
    };
  },
  async loadSession(_ctx, record) {
    return (record.locator?.kind === "sqlite-v2" || record.locator?.kind === "sqlite-v1") && typeof record.locator.dbPath == "string" ? parseOpenCodeSqlite(record.locator.dbPath, record.sourceSessionId)[0] ?? null : record.locator?.kind === "legacy-json" && typeof record.locator.storageDir == "string" ? parseLegacyJsonSession(record.locator.storageDir, record.sourcePath) : null;
  }
};

// packages/modules/session-import/src/core/adapters/pi.ts
import fsp8 from "node:fs/promises";
import path11 from "node:path";
function resolvePiRoots(ctx) {
  let candidates = [];
  if (ctx.customPath) {
    let custom = expandTilde(ctx.customPath, ctx.homeDir);
    candidates.push(path11.join(custom, "sessions"), path11.join(custom, "agent", "sessions"), custom);
  }
  if (ctx.env.PI_CODING_AGENT_DIR) {
    let envDir = expandTilde(ctx.env.PI_CODING_AGENT_DIR, ctx.homeDir);
    candidates.push(path11.join(envDir, "sessions"), envDir);
  }
  return candidates.push(
    path11.join(ctx.homeDir, ".pi", "agent", "sessions"),
    path11.join(ctx.homeDir, ".pi", "sessions")
  ), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p));
}
async function parsePiSessionFile(filePath) {
  let stat;
  try {
    stat = await fsp8.stat(filePath);
  } catch {
    return null;
  }
  let records = await readJsonlRecords(filePath);
  if (records.length === 0) return null;
  let sessionId = path11.basename(filePath, ".jsonl"), cwd = decodeEncodedProjectDir(path11.basename(path11.dirname(filePath))), title = null, model, createdAt, updatedAt, byId = /* @__PURE__ */ new Map(), orderedEntries = [];
  for (let rec of records) {
    let type = typeof rec.type == "string" ? rec.type : "", ts = normalizeTimestamp(rec.timestamp, stat.mtimeMs);
    if ((createdAt === void 0 || ts < createdAt) && (createdAt = ts), (updatedAt === void 0 || ts > updatedAt) && (updatedAt = ts), type === "session") {
      typeof rec.id == "string" && rec.id.trim() && (sessionId = rec.id.trim()), typeof rec.cwd == "string" && rec.cwd.trim() && (cwd = cleanWorkspacePath(rec.cwd) ?? cwd);
      continue;
    }
    if (type === "session_info") {
      typeof rec.name == "string" && rec.name.trim() && (title = rec.name.trim());
      continue;
    }
    if (type === "model_change") {
      typeof rec.modelId == "string" && rec.modelId.trim() ? model = rec.modelId.trim() : typeof rec.model == "string" && rec.model.trim() && (model = rec.model.trim());
      continue;
    }
    typeof rec.id == "string" && byId.set(rec.id, rec), orderedEntries.push(rec);
  }
  let messageEntries = orderedEntries.filter((r) => r.type === "message" || r.type === "custom_message");
  if (messageEntries.length === 0) return null;
  let activeBranch, lastEntry = messageEntries[messageEntries.length - 1];
  if (typeof lastEntry.id == "string" && byId.size > 0 && typeof lastEntry.parentId == "string") {
    let chain = [], visited = /* @__PURE__ */ new Set(), cur = lastEntry;
    for (; cur; ) {
      let cid = typeof cur.id == "string" ? cur.id : "";
      if (cid && visited.has(cid)) break;
      cid && visited.add(cid), chain.push(cur);
      let pid = typeof cur.parentId == "string" ? cur.parentId : "";
      cur = pid ? byId.get(pid) : void 0;
    }
    activeBranch = chain.reverse();
  } else
    activeBranch = messageEntries;
  let messages = [];
  for (let entry of activeBranch) {
    if (entry.type !== "message" && entry.type !== "custom_message") continue;
    let msg = isRecord(entry.message) ? entry.message : entry, role = typeof msg.role == "string" ? msg.role.toLowerCase() : "", ts = normalizeTimestamp(msg.timestamp ?? entry.timestamp, stat.mtimeMs), entryModel = typeof msg.model == "string" ? msg.model : model;
    if (entryModel && !model && (model = entryModel), role === "user") {
      let blocks = extractStructuredBlocks(msg.content);
      blocks.text && messages.push({ role: "user", timestamp: ts, text: blocks.text });
    } else if (role === "assistant") {
      let blocks = extractStructuredBlocks(msg.content, "pi_call");
      (blocks.text || blocks.reasoning || blocks.toolCalls.length > 0) && messages.push({
        role: "assistant",
        timestamp: ts,
        text: blocks.text,
        reasoning: blocks.reasoning || void 0,
        toolCalls: blocks.toolCalls.length > 0 ? blocks.toolCalls : void 0,
        model: entryModel,
        provider: "imported-pi"
      });
    } else if (role === "toolresult" || role === "tool_result" || role === "tool") {
      let callId = String(msg.toolCallId ?? msg.tool_call_id ?? msg.callId ?? ""), blocks = extractStructuredBlocks(msg.content);
      callId && messages.push({
        role: "tool",
        timestamp: ts,
        text: "",
        toolResults: [
          {
            callId,
            name: typeof msg.toolName == "string" ? msg.toolName : void 0,
            output: blocks.text || stringifyContent(msg.content),
            isError: msg.isError === !0
          }
        ]
      });
    }
  }
  return buildNormalizedSession({
    harnessId: "pi",
    sourceSessionId: sessionId,
    sourcePath: filePath,
    cwd,
    title,
    createdAt: createdAt ?? stat.mtimeMs,
    updatedAt: updatedAt ?? stat.mtimeMs,
    model,
    messages
  });
}
var piAdapter = {
  id: "pi",
  async scan(ctx) {
    let roots = resolvePiRoots(ctx);
    if (roots.length === 0)
      return { detected: !1, detectedRoots: [], sessions: [] };
    let files = [];
    for (let root of roots) {
      let found = await walkFiles(root, {
        maxDepth: 3,
        filter: (name2) => name2.endsWith(".jsonl")
      });
      files.push(...found);
    }
    let sessions = [], seen = /* @__PURE__ */ new Set();
    for (let file of files) {
      let parsed = await parsePiSessionFile(file);
      parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
    }
    return {
      detected: !0,
      detectedRoots: roots,
      sessions
    };
  },
  async loadSession(_ctx, record) {
    return parsePiSessionFile(record.sourcePath);
  }
};

// packages/modules/session-import/src/core/adapters/qoder.ts
import fsp9 from "node:fs/promises";
import path12 from "node:path";
function createQoderAdapter(variant) {
  let isCn = variant === "qodercn";
  function resolveRoots(ctx) {
    let candidates = [];
    if (ctx.customPath) {
      let custom = expandTilde(ctx.customPath, ctx.homeDir);
      candidates.push(path12.join(custom, "projects"), custom);
    }
    let envVar = isCn ? "QODER_CN_CONFIG_DIR" : "QODER_CONFIG_DIR";
    if (ctx.env[envVar]) {
      let envDir = expandTilde(ctx.env[envVar], ctx.homeDir);
      candidates.push(path12.join(envDir, "projects"), envDir);
    }
    return isCn ? candidates.push(path12.join(ctx.homeDir, ".qoder-cn", "projects")) : candidates.push(
      path12.join(ctx.homeDir, ".qoder", "projects"),
      path12.join(ctx.homeDir, ".qoder-cli", "projects")
    ), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p));
  }
  async function parseQoderFile(filePath, encodedDirName) {
    let stat;
    try {
      stat = await fsp9.stat(filePath);
    } catch {
      return null;
    }
    let records = await readJsonlRecords(filePath);
    if (records.length === 0) return null;
    let fallbackSessionId = path12.basename(filePath, ".jsonl"), fallbackCwd = decodeEncodedProjectDir(encodedDirName);
    return parseClaudeStyleJsonl(records, {
      harnessId: variant,
      fallbackSessionId,
      sourcePath: filePath,
      fallbackCwd,
      fileMtimeMs: stat.mtimeMs,
      skipSidechain: !0
    });
  }
  return {
    id: variant,
    async scan(ctx) {
      let roots = resolveRoots(ctx);
      if (roots.length === 0)
        return { detected: !1, detectedRoots: [], sessions: [] };
      let sessions = [], seen = /* @__PURE__ */ new Set();
      for (let root of roots) {
        let entries;
        try {
          entries = await fsp9.readdir(root, { withFileTypes: !0 });
        } catch {
          continue;
        }
        for (let entry of entries) {
          if (entry.isFile() && entry.name.endsWith(".jsonl")) {
            let full = path12.join(root, entry.name), parsed = await parseQoderFile(full, path12.basename(root));
            parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
            continue;
          }
          if (!entry.isDirectory()) continue;
          let projDir = path12.join(root, entry.name), files;
          try {
            files = await fsp9.readdir(projDir, { withFileTypes: !0 });
          } catch {
            continue;
          }
          for (let jf of files) {
            if (!jf.isFile() || !jf.name.endsWith(".jsonl")) continue;
            let full = path12.join(projDir, jf.name), parsed = await parseQoderFile(full, entry.name);
            parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
          }
        }
      }
      return {
        detected: !0,
        detectedRoots: roots,
        sessions
      };
    },
    async loadSession(_ctx, record) {
      return parseQoderFile(record.sourcePath, path12.basename(path12.dirname(record.sourcePath)));
    }
  };
}
var qoderAdapter = createQoderAdapter("qoder"), qoderCnAdapter = createQoderAdapter("qodercn");

// packages/modules/session-import/src/core/adapters/workbuddy.ts
import fsp10 from "node:fs/promises";
import path13 from "node:path";
function createWorkBuddyAdapter(variant) {
  let isIntl = variant === "workbuddy-intl";
  function resolveRoots(ctx) {
    let candidates = [];
    return ctx.customPath && candidates.push(expandTilde(ctx.customPath, ctx.homeDir)), isIntl ? (ctx.env.WORKBUDDY_INTL_CONFIG_DIR && candidates.push(expandTilde(ctx.env.WORKBUDDY_INTL_CONFIG_DIR, ctx.homeDir)), candidates.push(
      path13.join(ctx.homeDir, ".workbuddy-ai"),
      path13.join(getRoamingAppData(ctx), "WorkBuddy AI"),
      path13.join(getRoamingAppData(ctx), "WorkBuddy International"),
      path13.join(getRoamingAppData(ctx), "WorkBuddy Global")
    )) : (ctx.env.WORKBUDDY_CONFIG_DIR && candidates.push(expandTilde(ctx.env.WORKBUDDY_CONFIG_DIR, ctx.homeDir)), ctx.env.CODEBUDDY_CONFIG_DIR && candidates.push(expandTilde(ctx.env.CODEBUDDY_CONFIG_DIR, ctx.homeDir)), candidates.push(
      path13.join(ctx.homeDir, ".workbuddy"),
      path13.join(ctx.homeDir, ".codebuddy"),
      path13.join(getRoamingAppData(ctx), "WorkBuddy")
    )), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p));
  }
  function readSqliteMetaAndSessions(dbPath, targetSessionId) {
    let metaById = /* @__PURE__ */ new Map(), dbSessions = [], handle = openReadOnlySqlite(dbPath);
    if (!handle) return { metaById, dbSessions };
    try {
      let sessionTable = handle.tableExists("sessions") ? "sessions" : handle.tableExists("conversations") ? "conversations" : null;
      if (!sessionTable) return { metaById, dbSessions };
      let rows = targetSessionId ? handle.all(`SELECT * FROM "${sessionTable}" WHERE id = ?`, targetSessionId) : handle.all(`SELECT * FROM "${sessionTable}"`), hasMessagesTable = handle.tableExists("messages");
      for (let row of rows) {
        let id = String(row.id ?? row.session_id ?? "").trim();
        if (!id) continue;
        let title = typeof row.title == "string" && row.title.trim() ? row.title.trim() : void 0, cwd = cleanWorkspacePath(row.cwd ?? row.workspace_path ?? row.project_path ?? row.directory) ?? void 0;
        if (metaById.set(id, { title, cwd }), !hasMessagesTable) continue;
        let msgRows = handle.all(
          'SELECT * FROM "messages" WHERE session_id = ? ORDER BY id ASC',
          id
        );
        if (msgRows.length === 0) continue;
        let messages = [];
        for (let mr of msgRows) {
          let role = String(mr.role ?? "").toLowerCase(), ts = normalizeTimestamp(mr.timestamp ?? mr.created_at, Date.now()), rawContent = mr.content;
          if (typeof rawContent == "string" && (rawContent.startsWith("[") || rawContent.startsWith("{")))
            try {
              rawContent = JSON.parse(rawContent);
            } catch {
            }
          let blocks = extractStructuredBlocks(rawContent), toolCalls = [...blocks.toolCalls];
          if (typeof mr.tool_calls == "string" && mr.tool_calls.trim())
            try {
              let parsedCalls = JSON.parse(mr.tool_calls);
              if (Array.isArray(parsedCalls))
                for (let ci = 0; ci < parsedCalls.length; ci += 1) {
                  let c = parsedCalls[ci];
                  if (!isRecord(c)) continue;
                  let fn = isRecord(c.function) ? c.function : c;
                  toolCalls.push({
                    id: String(c.id ?? `wb_call_${ci}`),
                    name: String(fn.name ?? "tool"),
                    arguments: typeof fn.arguments == "string" ? fn.arguments : JSON.stringify(fn.arguments ?? {})
                  });
                }
            } catch {
            }
          if (role === "user")
            (blocks.text || blocks.toolResults.length > 0) && messages.push({
              role: "user",
              timestamp: ts,
              text: blocks.text,
              toolResults: blocks.toolResults.length > 0 ? blocks.toolResults : void 0
            });
          else if (role === "assistant")
            (blocks.text || blocks.reasoning || toolCalls.length > 0) && messages.push({
              role: "assistant",
              timestamp: ts,
              text: blocks.text,
              reasoning: blocks.reasoning || void 0,
              toolCalls: toolCalls.length > 0 ? toolCalls : void 0,
              model: typeof mr.model == "string" ? mr.model : typeof row.model == "string" ? row.model : void 0,
              provider: `imported-${variant}`
            });
          else if (role === "tool") {
            let callId = String(mr.tool_call_id ?? mr.call_id ?? "");
            callId && messages.push({
              role: "tool",
              timestamp: ts,
              text: "",
              toolResults: [
                {
                  callId,
                  name: typeof mr.tool_name == "string" ? mr.tool_name : void 0,
                  output: blocks.text || stringifyContent(mr.content),
                  isError: mr.is_error === 1 || mr.is_error === !0
                }
              ]
            });
          }
        }
        let built = buildNormalizedSession({
          harnessId: variant,
          sourceSessionId: id,
          sourcePath: dbPath,
          cwd,
          title,
          createdAt: row.created_at ?? row.started_at,
          updatedAt: row.updated_at ?? row.ended_at,
          model: typeof row.model == "string" ? row.model : void 0,
          messages,
          locator: { kind: "sqlite", dbPath }
        });
        built && dbSessions.push(built);
      }
    } finally {
      handle.close();
    }
    return { metaById, dbSessions };
  }
  async function parseJsonlSession(filePath, metaById) {
    let stat;
    try {
      stat = await fsp10.stat(filePath);
    } catch {
      return null;
    }
    let records = await readJsonlRecords(filePath);
    if (records.length === 0) return null;
    let fallbackId = path13.basename(filePath, ".jsonl"), meta = metaById.get(fallbackId), parentName = path13.basename(path13.dirname(filePath)), fallbackCwd = cleanWorkspacePath(meta?.cwd) ?? decodeEncodedProjectDir(parentName);
    return parseClaudeStyleJsonl(records, {
      harnessId: variant,
      fallbackSessionId: fallbackId,
      sourcePath: filePath,
      fallbackCwd,
      fallbackTitle: meta?.title ?? null,
      fileMtimeMs: stat.mtimeMs,
      skipSidechain: !0
    });
  }
  return {
    id: variant,
    async scan(ctx) {
      let roots = resolveRoots(ctx);
      if (roots.length === 0)
        return { detected: !1, detectedRoots: [], sessions: [] };
      let sessions = [], seen = /* @__PURE__ */ new Set(), metaById = /* @__PURE__ */ new Map();
      for (let root of roots) {
        for (let dbName of ["workbuddy.db", "codebuddy.db", "sessions.db"]) {
          let dbPath = path13.join(root, dbName);
          if (!isFileSync(dbPath)) continue;
          let { metaById: m, dbSessions } = readSqliteMetaAndSessions(dbPath);
          for (let [k, v] of m) metaById.set(k, v);
          for (let s of dbSessions)
            seen.has(s.sourceSessionId) || (seen.add(s.sourceSessionId), sessions.push(stripToSummary(s)));
        }
        let jsonlRoots = dedupeExistingPaths([
          path13.join(root, "projects"),
          path13.join(root, "sessions")
        ]).filter((p) => isDirectorySync(p));
        for (let jr of jsonlRoots) {
          let files = await walkFiles(jr, {
            maxDepth: 3,
            filter: (name2) => name2.endsWith(".jsonl")
          });
          for (let file of files) {
            let parsed = await parseJsonlSession(file, metaById);
            parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
          }
        }
      }
      return {
        detected: !0,
        detectedRoots: roots,
        sessions
      };
    },
    async loadSession(_ctx, record) {
      if (record.locator?.kind === "sqlite" && typeof record.locator.dbPath == "string") {
        let { dbSessions } = readSqliteMetaAndSessions(record.locator.dbPath, record.sourceSessionId);
        return dbSessions[0] ?? null;
      }
      return parseJsonlSession(record.sourcePath, /* @__PURE__ */ new Map());
    }
  };
}
var workbuddyAdapter = createWorkBuddyAdapter("workbuddy"), workbuddyIntlAdapter = createWorkBuddyAdapter("workbuddy-intl");

// packages/modules/session-import/src/core/adapters/zcode.ts
import fsp11 from "node:fs/promises";
import path14 from "node:path";
function resolveZCodeRoots(ctx) {
  let candidates = [];
  if (ctx.customPath) {
    let custom = expandTilde(ctx.customPath, ctx.homeDir);
    candidates.push(path14.join(custom, "v2", "sessions"), path14.join(custom, "sessions"), custom);
  }
  if (ctx.env.ZCODE_HOME) {
    let envDir = expandTilde(ctx.env.ZCODE_HOME, ctx.homeDir);
    candidates.push(path14.join(envDir, "v2", "sessions"), path14.join(envDir, "sessions"), envDir);
  }
  return candidates.push(
    path14.join(ctx.homeDir, ".zcode", "v2", "sessions"),
    path14.join(ctx.homeDir, ".zcode", "sessions")
  ), dedupeExistingPaths(candidates).filter((p) => isDirectorySync(p));
}
async function parseZCodeSessionFile(filePath) {
  let stat;
  try {
    stat = await fsp11.stat(filePath);
  } catch {
    return null;
  }
  let obj = await safeReadJson(filePath);
  if (!obj) return null;
  let meta = isRecord(obj.meta) ? obj.meta : obj, rawMessages = Array.isArray(obj.messages) ? obj.messages : Array.isArray(obj.history) ? obj.history : [];
  if (rawMessages.length === 0) return null;
  let sessionId = typeof meta.taskId == "string" && meta.taskId.trim() || typeof meta.sessionId == "string" && meta.sessionId.trim() || typeof meta.id == "string" && meta.id.trim() || path14.basename(filePath, ".json"), cwd = cleanWorkspacePath(meta.workspacePath) ?? cleanWorkspacePath(meta.cwd) ?? cleanWorkspacePath(meta.projectPath) ?? cleanWorkspacePath(meta.workingDir), title = typeof meta.title == "string" && meta.title.trim() || typeof meta.name == "string" && meta.name.trim() || null, model = typeof meta.model == "string" ? meta.model : void 0, createdAt = normalizeTimestamp(meta.createdAt, stat.birthtimeMs || stat.mtimeMs), updatedAt = normalizeTimestamp(meta.updatedAt, stat.mtimeMs), messages = [];
  for (let i = 0; i < rawMessages.length; i += 1) {
    let item = rawMessages[i];
    if (!isRecord(item)) continue;
    let rawRole = typeof item.role == "string" ? item.role.toLowerCase() : "", ts = normalizeTimestamp(item.timestamp ?? item.createdAt, createdAt + i * 100), blocks = extractStructuredBlocks(item.content), extraReasoning = typeof item.thinking == "string" ? item.thinking : typeof item.reasoning == "string" ? item.reasoning : "", reasoning = [blocks.reasoning, extraReasoning].filter((s) => s.trim()).join(`

`), toolCalls = [...blocks.toolCalls], toolResults = [...blocks.toolResults];
    if (Array.isArray(item.toolCalls ?? item.tool_calls)) {
      let list = item.toolCalls ?? item.tool_calls;
      for (let ti = 0; ti < list.length; ti += 1) {
        let tc = list[ti];
        if (!isRecord(tc)) continue;
        let fn = isRecord(tc.function) ? tc.function : tc, id = String(tc.id ?? tc.callId ?? `zcode_call_${i}_${ti}`), name2 = String(fn.name ?? tc.name ?? "tool"), rawArgs = fn.arguments ?? tc.input ?? tc.args ?? {}, args = typeof rawArgs == "string" ? rawArgs : JSON.stringify(rawArgs);
        toolCalls.push({ id, name: name2, arguments: args }), (tc.result !== void 0 || tc.output !== void 0) && toolResults.push({
          callId: id,
          name: name2,
          output: stringifyContent(tc.result ?? tc.output),
          isError: tc.isError === !0 || tc.status === "error"
        });
      }
    }
    if (rawRole === "user" || rawRole === "human")
      (blocks.text || toolResults.length > 0) && messages.push({
        role: "user",
        timestamp: ts,
        text: blocks.text,
        toolResults: toolResults.length > 0 ? toolResults : void 0
      });
    else if (rawRole === "assistant" || rawRole === "model" || rawRole === "ai")
      (blocks.text || reasoning || toolCalls.length > 0) && messages.push({
        role: "assistant",
        timestamp: ts,
        text: blocks.text,
        reasoning: reasoning || void 0,
        toolCalls: toolCalls.length > 0 ? toolCalls : void 0,
        toolResults: toolResults.length > 0 ? toolResults : void 0,
        model: typeof item.model == "string" ? item.model : model,
        provider: "imported-zcode"
      });
    else if (rawRole === "tool") {
      let callId = String(item.toolCallId ?? item.tool_call_id ?? item.callId ?? "");
      callId && messages.push({
        role: "tool",
        timestamp: ts,
        text: "",
        toolResults: [
          {
            callId,
            name: typeof item.name == "string" ? item.name : void 0,
            output: blocks.text || stringifyContent(item.content ?? item.output),
            isError: item.isError === !0
          }
        ]
      });
    }
  }
  return buildNormalizedSession({
    harnessId: "zcode",
    sourceSessionId: sessionId,
    sourcePath: filePath,
    cwd,
    title,
    createdAt,
    updatedAt,
    model,
    messages
  });
}
var zcodeAdapter = {
  id: "zcode",
  async scan(ctx) {
    let roots = resolveZCodeRoots(ctx);
    if (roots.length === 0)
      return { detected: !1, detectedRoots: [], sessions: [] };
    let files = [];
    for (let root of roots) {
      let found = await walkFiles(root, {
        maxDepth: 3,
        filter: (name2) => name2.endsWith(".json")
      });
      files.push(...found);
    }
    let sessions = [], seen = /* @__PURE__ */ new Set();
    for (let file of files) {
      let parsed = await parseZCodeSessionFile(file);
      parsed && !seen.has(parsed.sourceSessionId) && (seen.add(parsed.sourceSessionId), sessions.push(stripToSummary(parsed)));
    }
    return {
      detected: !0,
      detectedRoots: roots,
      sessions
    };
  },
  async loadSession(_ctx, record) {
    return parseZCodeSessionFile(record.sourcePath);
  }
};

// packages/modules/session-import/src/core/adapters/index.ts
var HARNESS_ADAPTERS = {
  codex: codexAdapter,
  zcode: zcodeAdapter,
  qoder: qoderAdapter,
  qodercn: qoderCnAdapter,
  workbuddy: workbuddyAdapter,
  "workbuddy-intl": workbuddyIntlAdapter,
  "claude-code": claudeCodeAdapter,
  pi: piAdapter,
  hermes: hermesAdapter,
  antigravity: antigravityAdapter,
  cursor: cursorAdapter,
  opencode: opencodeAdapter,
  kiro: kiroAdapter,
  "kimi-code": kimiCodeAdapter
};
function getAllAdapters() {
  return ALL_HARNESS_IDS.map((id) => HARNESS_ADAPTERS[id]);
}
function getAdapter(id) {
  return HARNESS_ADAPTERS[id];
}

// packages/modules/session-import/src/core/converter.ts
import { randomUUID as randomUUID2 } from "node:crypto";
import { MessageId, ToolCallId } from "@deepseek-ai/dsh-llm";
import { SESSION_FORMAT_VERSION, SessionId, SessionSeq } from "@deepseek-ai/dsh-session";
function normalizeTitle(raw, maxBytes = DEFAULT_MAX_TITLE_BYTES) {
  let collapsed = raw.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
  if (!collapsed) return null;
  let encoder = new TextEncoder();
  if (encoder.encode(collapsed).byteLength <= maxBytes) return collapsed;
  let out = "", used = 0;
  for (let ch of collapsed) {
    let size = encoder.encode(ch).byteLength;
    if (used + size > maxBytes) break;
    out += ch, used += size;
  }
  let trimmed = out.trim();
  return trimmed.length > 0 ? trimmed : null;
}
function clampText(text, maxChars) {
  return text.length <= maxChars ? text : `${text.slice(0, maxChars)}
\u2026 [truncated ${text.length - maxChars} chars on import]`;
}
function safeJsonArguments(raw) {
  let trimmed = raw.trim();
  if (!trimmed) return "{}";
  try {
    return JSON.parse(trimmed), trimmed;
  } catch {
    return JSON.stringify({ raw: trimmed });
  }
}
function groupMessagesIntoTurns(messages, fallbackProvider, fallbackModel, includeToolCalls, includeReasoning) {
  let turns = [], currentTurn = null, currentStep = null, ensureTurn = (timestamp, fallbackUser = "(Continued imported session)") => (currentTurn || (currentTurn = {
    userText: fallbackUser,
    userTime: timestamp,
    assistantSteps: []
  }, turns.push(currentTurn)), currentTurn);
  for (let msg of messages) {
    let ts = Number.isFinite(msg.timestamp) && msg.timestamp > 0 ? Math.trunc(msg.timestamp) : Date.now(), text = msg.text?.trim() ?? "";
    if (msg.role === "user") {
      if (msg.toolResults && msg.toolResults.length > 0 && !text && currentStep) {
        if (includeToolCalls)
          for (let res of msg.toolResults)
            currentStep.toolResults.set(res.callId, res);
        continue;
      }
      if (!text) continue;
      let lastTurn = turns[turns.length - 1];
      lastTurn && lastTurn.assistantSteps.length === 0 ? (lastTurn.userText = `${lastTurn.userText}

${text}`, currentTurn = lastTurn) : (currentTurn = {
        userText: text,
        userTime: ts,
        assistantSteps: []
      }, turns.push(currentTurn)), currentStep = null;
      continue;
    }
    if (msg.role === "tool") {
      if (!includeToolCalls) continue;
      if (currentStep && msg.toolResults && msg.toolResults.length > 0)
        for (let res of msg.toolResults)
          currentStep.toolResults.set(res.callId, res);
      continue;
    }
    if (msg.role === "assistant") {
      let reasoningText = includeReasoning ? msg.reasoning?.trim() ?? "" : "", calls = includeToolCalls ? msg.toolCalls ?? [] : [], inlineResults = includeToolCalls ? msg.toolResults ?? [] : [];
      if (!text && !reasoningText && calls.length === 0) continue;
      let turn = ensureTurn(ts), step = {
        timestamp: ts,
        provider: msg.provider || fallbackProvider,
        model: msg.model || fallbackModel,
        reasoning: reasoningText ? [reasoningText] : [],
        texts: text ? [text] : [],
        toolCalls: [...calls],
        toolResults: /* @__PURE__ */ new Map()
      };
      for (let res of inlineResults)
        step.toolResults.set(res.callId, res);
      turn.assistantSteps.push(step), currentStep = step;
    }
  }
  return turns;
}
function convertToDshSession(session, options) {
  let createId = options.createId ?? (() => randomUUID2()), includeToolCalls = options.includeToolCalls ?? !0, includeReasoning = options.includeReasoning ?? !0, maxToolOutputChars = options.maxToolOutputChars ?? DEFAULT_MAX_TOOL_OUTPUT_CHARS, maxMessageTextChars = options.maxMessageTextChars ?? DEFAULT_MAX_MESSAGE_TEXT_CHARS, maxTitleBytes = options.maxTitleBytes ?? DEFAULT_MAX_TITLE_BYTES, harnessMeta = HARNESS_METADATA[session.harnessId], fallbackProvider = `imported-${session.harnessId}`, fallbackModel = session.model || `${harnessMeta.shortName.toLowerCase().replace(/\s+/g, "-")}-imported`, turns = groupMessagesIntoTurns(
    session.messages,
    fallbackProvider,
    fallbackModel,
    includeToolCalls,
    includeReasoning
  );
  if (turns.length === 0)
    throw new Error(`Session "${session.sourceKey}" contains no importable user or assistant messages.`);
  let rawTitle = session.title?.trim() || turns[0].userText.slice(0, 80), prefixedTitle = options.titlePrefixMode === "harness" ? `[${harnessMeta.shortName}] ${rawTitle}` : rawTitle, normalizedTitle = normalizeTitle(prefixedTitle, maxTitleBytes), sessionId = options.sessionId ?? `session-${createId()}`, events = [], clock = Math.max(
    1,
    Math.trunc(
      Number.isFinite(session.createdAt) && session.createdAt > 0 ? session.createdAt : turns[0].userTime || Date.now()
    )
  ), advanceTo = (time) => {
    Number.isFinite(time) && time > clock && (clock = Math.trunc(time));
  }, pushEvent = (event) => {
    let seq = SessionSeq(events.length);
    return events.push({
      ...event,
      seq,
      time: clock
    }), seq;
  };
  for (let turnIndex = 0; turnIndex < turns.length; turnIndex += 1) {
    let turnNumber = turnIndex + 1, bucket = turns[turnIndex];
    advanceTo(bucket.userTime), pushEvent({
      type: "turn/start",
      data: { turn: turnNumber }
    });
    let stepNumber = 1;
    if (pushEvent({
      type: "step/start",
      data: { turn: turnNumber, step: stepNumber }
    }), turnNumber === 1 && pushEvent({
      type: "system/message",
      data: {
        turn: turnNumber,
        step: stepNumber,
        message: {
          id: MessageId(createId()),
          role: "system",
          content: [],
          source: { kind: "system-prompt" }
        }
      },
      surfaceOp: "append"
    }), pushEvent({
      type: "user/message",
      data: {
        id: MessageId(createId()),
        role: "user",
        content: [{ type: "text", text: clampText(bucket.userText, maxMessageTextChars) }],
        source: { kind: "user" }
      },
      surfaceOp: "append"
    }), bucket.assistantSteps.length === 0)
      pushEvent({
        type: "step/end",
        data: { turn: turnNumber, step: stepNumber }
      }), pushEvent({
        type: "turn/end",
        data: {
          turn: turnNumber,
          reason: { kind: "completed" }
        }
      });
    else {
      for (let pos = 0; pos < bucket.assistantSteps.length; pos += 1) {
        let step = bucket.assistantSteps[pos];
        pos > 0 && (stepNumber += 1, pushEvent({
          type: "step/start",
          data: { turn: turnNumber, step: stepNumber }
        })), advanceTo(step.timestamp);
        let contentBlocks = [];
        for (let r of step.reasoning)
          r.trim() && contentBlocks.push({
            type: "reasoning",
            text: clampText(r, maxMessageTextChars)
          });
        for (let t of step.texts)
          t.trim() && contentBlocks.push({
            type: "text",
            text: clampText(t, maxMessageTextChars)
          });
        let preparedCalls = [], usedCallIds = /* @__PURE__ */ new Set();
        for (let call of step.toolCalls) {
          let rawId = call.id?.trim() || `call_${createId()}`;
          usedCallIds.has(rawId) && (rawId = `${rawId}_${createId().slice(0, 6)}`), usedCallIds.add(rawId);
          let brandedCallId = ToolCallId(rawId), safeName = call.name?.trim() || "tool", safeArgs = safeJsonArguments(call.arguments || "{}");
          contentBlocks.push({
            type: "tool-call",
            id: brandedCallId,
            name: safeName,
            arguments: safeArgs
          }), preparedCalls.push({
            originalId: call.id,
            callId: brandedCallId,
            name: safeName,
            arguments: safeArgs
          });
        }
        contentBlocks.length === 0 && contentBlocks.push({ type: "text", text: "" }), pushEvent({
          type: "assistant/message",
          data: {
            turn: turnNumber,
            step: stepNumber,
            message: {
              id: MessageId(createId()),
              role: "assistant",
              content: contentBlocks,
              source: {
                kind: "model",
                provider: step.provider,
                model: step.model
              }
            },
            stream: []
          },
          surfaceOp: "append"
        });
        let callSeqs = preparedCalls.map(
          (call) => pushEvent({
            type: "tool/call",
            data: {
              turn: turnNumber,
              step: stepNumber,
              callId: call.callId,
              name: call.name,
              arguments: call.arguments
            }
          })
        );
        for (let ci = 0; ci < preparedCalls.length; ci += 1) {
          let call = preparedCalls[ci], result = step.toolResults.get(call.originalId) ?? step.toolResults.get(call.callId), outputText = result ? clampText(result.output || "(no output)", maxToolOutputChars) : "(Tool output not recorded in source harness)";
          pushEvent({
            type: "tool/result",
            data: {
              turn: turnNumber,
              step: stepNumber,
              message: {
                id: MessageId(createId()),
                role: "tool",
                content: [{ type: "text", text: outputText }],
                isError: result?.isError === !0,
                source: {
                  kind: "tool",
                  callId: call.callId
                },
                toolCallId: call.callId
              }
            },
            surfaceOp: "append",
            sourceEventSeqs: [callSeqs[ci]]
          });
        }
        pos < bucket.assistantSteps.length - 1 && pushEvent({
          type: "step/end",
          data: { turn: turnNumber, step: stepNumber }
        });
      }
      pushEvent({
        type: "step/end",
        data: { turn: turnNumber, step: stepNumber }
      }), pushEvent({
        type: "turn/end",
        data: {
          turn: turnNumber,
          reason: { kind: "completed" }
        }
      });
    }
    turnNumber === 1 && normalizedTitle && pushEvent({
      type: "session/title",
      data: {
        title: normalizedTitle,
        messageSeqs: [],
        source: { kind: "user" }
      }
    });
  }
  return {
    header: {
      type: "session",
      version: SESSION_FORMAT_VERSION,
      id: SessionId(sessionId),
      createdAt: events[0].time,
      cwd: options.cwd,
      isSeeded: !1,
      delegationDepth: 0
    },
    events,
    title: normalizedTitle,
    turnCount: turns.length,
    eventCount: events.length
  };
}

// packages/modules/session-import/src/core/session-validation.ts
import { SessionId as SessionId2 } from "@deepseek-ai/dsh-session";
function isMissingSessionStore(error) {
  return error instanceof Error && error.code === "ERR_MODULE_NOT_FOUND" && error.message.includes("@deepseek-ai/dsh-session-store");
}
async function validateDshSessionLog(header, events) {
  try {
    (await import("@deepseek-ai/dsh-session-store")).validateSessionLog(header, events);
    return;
  } catch (error) {
    if (!isMissingSessionStore(error)) throw error;
  }
  let session = (await import("@deepseek-ai/dsh-session")).Session;
  if (typeof session?.create != "function")
    throw new Error(
      "DSH session validation is unavailable. Install @deepseek-ai/dsh-session-store for DSH 0.3.x."
    );
  session.create(SessionId2(header.id), events, header);
}

// packages/modules/session-import/src/host/service.ts
var PREVIEW_MESSAGE_LIMIT = 80;
function customPathsEqual(a, b) {
  for (let id of ALL_HARNESS_IDS)
    if ((a[id] ?? "").trim() !== (b[id] ?? "").trim()) return !1;
  return !0;
}
var SessionImportService = class {
  constructor(deps) {
    this.deps = deps;
  }
  discoveredByKey = /* @__PURE__ */ new Map();
  scanCache = null;
  lastScanAt = 0;
  importing = !1;
  buildAdapterContext(harnessId, settings) {
    return getDefaultAdapterContext(settings.customPaths[harnessId], this.deps.adapterContextOverrides);
  }
  listWorkspaces() {
    try {
      return this.deps.getWorkspaceRegistry()?.list() ?? [];
    } catch {
      return [];
    }
  }
  listWorkspaceSummaries() {
    return this.listWorkspaces().map((ws) => ({
      id: ws.id,
      path: ws.path,
      title: ws.title?.trim() || deriveProjectName(ws.path)
    }));
  }
  findMatchingWorkspace(cwd, workspaces) {
    if (!cwd) return;
    let key = canonicalPathKey(cwd);
    return workspaces.find((ws) => canonicalPathKey(ws.path) === key);
  }
  async getSettings() {
    return this.deps.settingsStore.load();
  }
  async updateSettings(patch) {
    let prev = await this.deps.settingsStore.load(), next = await this.deps.settingsStore.update(patch);
    return customPathsEqual(prev.customPaths, next.customPaths) || (this.scanCache = null, await this.deps.scanCacheStore?.clear()), next;
  }
  async clearImportHistory(sourceKeys) {
    return { removed: await this.deps.stateStore.clear(sourceKeys) };
  }
  async getValidCache(settings) {
    return !this.scanCache && this.deps.scanCacheStore && (this.scanCache = await this.deps.scanCacheStore.load()), !this.scanCache || !customPathsEqual(this.scanCache.customPaths, settings.customPaths) ? null : ALL_HARNESS_IDS.every((id) => this.scanCache.results[id] !== void 0) ? this.scanCache : null;
  }
  async scan(options) {
    let settings = await this.deps.settingsStore.load(), importedMap = await this.deps.stateStore.getAll(), workspaces = this.listWorkspaces(), workspaceSummaries = this.listWorkspaceSummaries(), targetIds = options?.harnesses && options.harnesses.length > 0 ? options.harnesses.filter((id) => ALL_HARNESS_IDS.includes(id)) : ALL_HARNESS_IDS, isFullScan = targetIds.length === ALL_HARNESS_IDS.length, scanResults, scannedAt, fromCache = !1, cached = !options?.force && isFullScan ? await this.getValidCache(settings) : null;
    if (cached)
      fromCache = !0, scannedAt = cached.scannedAt, scanResults = ALL_HARNESS_IDS.map((id) => ({
        id,
        result: cached.results[id] ?? { detected: !1, detectedRoots: [], sessions: [] }
      }));
    else if (scanResults = await Promise.all(
      targetIds.map(async (id) => {
        let adapter = getAdapter(id), ctx = this.buildAdapterContext(id, settings);
        try {
          let result = await adapter.scan(ctx);
          return { id, result };
        } catch (error) {
          let message = error instanceof Error ? error.message : String(error);
          return this.deps.warn?.(`dsh-session-import: scan failed for ${id}: ${message}`), {
            id,
            result: {
              detected: !1,
              detectedRoots: [],
              sessions: [],
              warning: message
            }
          };
        }
      })
    ), scannedAt = Date.now(), isFullScan) {
      let resultsRecord = {};
      for (let { id, result } of scanResults)
        resultsRecord[id] = result;
      let nextCache = {
        version: 1,
        scannedAt,
        customPaths: { ...settings.customPaths },
        results: resultsRecord
      };
      this.scanCache = nextCache;
      try {
        await this.deps.scanCacheStore?.save(nextCache);
      } catch (error) {
        this.deps.warn?.(
          `dsh-session-import: failed to persist scan cache: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    } else if (this.scanCache && customPathsEqual(this.scanCache.customPaths, settings.customPaths)) {
      let mergedResults = { ...this.scanCache.results };
      for (let { id, result } of scanResults)
        mergedResults[id] = result;
      let updatedCache = {
        ...this.scanCache,
        scannedAt,
        results: mergedResults
      };
      this.scanCache = updatedCache;
      try {
        await this.deps.scanCacheStore?.save(updatedCache);
      } catch {
      }
    }
    isFullScan && this.discoveredByKey.clear();
    let harnessSummaries = [], projectMap = /* @__PURE__ */ new Map(), totalSessions = 0, totalImported = 0, detectedHarnesses = 0;
    for (let { id, result } of scanResults) {
      let meta = HARNESS_METADATA[id], projectKeysForHarness = /* @__PURE__ */ new Set(), harnessImported = 0;
      result.detected && (detectedHarnesses += 1);
      for (let rec of result.sessions) {
        this.discoveredByKey.set(rec.sourceKey, rec);
        let importRec = importedMap.get(rec.sourceKey), imported = importRec !== void 0;
        imported && (harnessImported += 1, totalImported += 1), totalSessions += 1;
        let sessionItem = {
          ...rec,
          imported,
          importedDshSessionId: importRec?.dshSessionId,
          importedWorkspaceId: importRec?.workspaceId,
          importedAt: importRec?.importedAt
        }, projectKey = rec.cwd ? `path:${canonicalPathKey(rec.cwd)}` : `ungrouped:${rec.harnessId}`;
        projectKeysForHarness.add(projectKey);
        let group = projectMap.get(projectKey);
        if (!group) {
          let matchedWs = this.findMatchingWorkspace(rec.cwd, workspaces);
          group = {
            projectKey,
            name: rec.cwd ? deriveProjectName(rec.cwd) : `${meta.shortName} (No Project Path)`,
            cwd: rec.cwd,
            cwdExists: rec.cwd ? isDirectorySync(rec.cwd) : !1,
            matchedWorkspaceId: matchedWs?.id ?? null,
            matchedWorkspaceTitle: matchedWs ? matchedWs.title?.trim() || deriveProjectName(matchedWs.path) : null,
            harnesses: /* @__PURE__ */ new Set(),
            sessions: []
          }, projectMap.set(projectKey, group);
        }
        group.harnesses.add(rec.harnessId), group.sessions.push(sessionItem);
      }
      harnessSummaries.push({
        id,
        name: meta.name,
        shortName: meta.shortName,
        category: meta.category,
        accent: meta.accent,
        defaultHint: meta.defaultHint,
        detected: result.detected,
        detectedRoots: result.detectedRoots,
        customPath: settings.customPaths[id] ?? "",
        projectCount: projectKeysForHarness.size,
        sessionCount: result.sessions.length,
        importedCount: harnessImported,
        warning: result.warning
      });
    }
    let projects = [...projectMap.values()].map((group) => {
      group.sessions.sort((a, b) => b.updatedAt - a.updatedAt);
      let importedCount = group.sessions.filter((s) => s.imported).length, updatedAt = group.sessions[0]?.updatedAt ?? 0;
      return {
        projectKey: group.projectKey,
        name: group.name,
        cwd: group.cwd,
        cwdExists: group.cwdExists,
        matchedWorkspaceId: group.matchedWorkspaceId,
        matchedWorkspaceTitle: group.matchedWorkspaceTitle,
        harnesses: [...group.harnesses],
        sessionCount: group.sessions.length,
        importedCount,
        updatedAt,
        sessions: group.sessions
      };
    }).sort((a, b) => b.updatedAt - a.updatedAt);
    return harnessSummaries.sort((a, b) => a.sessionCount !== b.sessionCount ? b.sessionCount - a.sessionCount : a.detected !== b.detected ? a.detected ? -1 : 1 : ALL_HARNESS_IDS.indexOf(a.id) - ALL_HARNESS_IDS.indexOf(b.id)), this.lastScanAt = scannedAt, {
      scannedAt: this.lastScanAt,
      fromCache,
      harnesses: harnessSummaries,
      projects,
      workspaces: workspaceSummaries,
      settings,
      totals: {
        detectedHarnesses,
        totalHarnesses: getAllAdapters().length,
        projects: projects.length,
        sessions: totalSessions,
        imported: totalImported
      }
    };
  }
  async resolveDiscoveredRecord(harnessId, sourceSessionId) {
    let key = `${harnessId}:${sourceSessionId}`, found = this.discoveredByKey.get(key);
    return found || (await this.scan({ harnesses: [harnessId] }), found = this.discoveredByKey.get(key)), found;
  }
  async previewSession(harnessId, sourceSessionId) {
    let record = await this.resolveDiscoveredRecord(harnessId, sourceSessionId);
    if (!record)
      throw new Error(`Session "${harnessId}:${sourceSessionId}" was not found. Try re-scanning.`);
    let settings = await this.deps.settingsStore.load(), loaded = await getAdapter(harnessId).loadSession(this.buildAdapterContext(harnessId, settings), record);
    if (!loaded)
      throw new Error(`Could not load transcript for "${record.sourceKey}".`);
    let importRec = await this.deps.stateStore.get(record.sourceKey), workspaces = this.listWorkspaces(), matchedWs = this.findMatchingWorkspace(loaded.cwd, workspaces), previewMessages = loaded.messages.slice(0, PREVIEW_MESSAGE_LIMIT).map((m) => ({
      role: m.role,
      timestamp: m.timestamp,
      text: m.text.length > 2e3 ? `${m.text.slice(0, 2e3)}\u2026` : m.text,
      reasoning: m.reasoning ? m.reasoning.length > 1e3 ? `${m.reasoning.slice(0, 1e3)}\u2026` : m.reasoning : void 0,
      toolCallNames: m.toolCalls?.map((tc) => tc.name),
      toolError: m.toolResults?.some((r) => r.isError === !0) || void 0,
      model: m.model
    }));
    return {
      summary: {
        ...record,
        imported: importRec !== void 0,
        importedDshSessionId: importRec?.dshSessionId,
        importedWorkspaceId: importRec?.workspaceId,
        importedAt: importRec?.importedAt
      },
      matchedWorkspaceId: matchedWs?.id ?? null,
      matchedWorkspaceTitle: matchedWs ? matchedWs.title?.trim() || deriveProjectName(matchedWs.path) : null,
      cwdExists: loaded.cwd ? isDirectorySync(loaded.cwd) : !1,
      messages: previewMessages,
      truncatedMessages: Math.max(0, loaded.messages.length - PREVIEW_MESSAGE_LIMIT)
    };
  }
  async resolveOrCreateWorkspace(cwd, targetMode, targetWorkspaceId, createMissingWorkspaces) {
    let registry = this.deps.getWorkspaceRegistry();
    if (!registry)
      throw new Error("DSH workspaceRegistry service is unavailable.");
    if (targetMode === "workspace") {
      if (!targetWorkspaceId)
        throw new Error("Please choose a target DSH workspace.");
      let ws = registry.get(targetWorkspaceId);
      if (!ws)
        throw new Error(`Target workspace "${targetWorkspaceId}" was not found.`);
      return { workspace: ws, created: !1 };
    }
    if (cwd) {
      let normalized = path15.resolve(cwd);
      if (typeof registry.resolveByPath == "function")
        try {
          let direct = await registry.resolveByPath(normalized);
          if (direct) return { workspace: direct, created: !1 };
        } catch {
        }
      let matched = this.findMatchingWorkspace(normalized, registry.list());
      if (matched) return { workspace: matched, created: !1 };
      if (createMissingWorkspaces && isDirectorySync(normalized) && typeof registry.create == "function")
        return { workspace: await registry.create(normalized, deriveProjectName(normalized)), created: !0 };
    }
    if (targetWorkspaceId) {
      let ws = registry.get(targetWorkspaceId);
      if (ws) return { workspace: ws, created: !1 };
    }
    let existing = registry.list()[0];
    if (existing) return { workspace: existing, created: !1 };
    throw new Error(
      cwd ? `Project directory "${cwd}" does not exist locally and no fallback DSH workspace is registered.` : "No target DSH workspace is available. Create a workspace in DSH first."
    );
  }
  async importProjects(rawPaths) {
    let registry = this.deps.getWorkspaceRegistry();
    if (!registry)
      throw new Error("DSH workspaceRegistry service is unavailable.");
    let created = 0, existing = 0, failed = 0, items = [];
    for (let raw of rawPaths) {
      let cleaned = cleanWorkspacePath(raw);
      if (!cleaned) {
        failed += 1, items.push({ cwd: String(raw), status: "failed", reason: "Invalid project path." });
        continue;
      }
      let resolved = path15.resolve(cleaned), matched = this.findMatchingWorkspace(resolved, registry.list());
      if (matched) {
        existing += 1, items.push({
          cwd: resolved,
          status: "existing",
          workspaceId: matched.id,
          title: matched.title?.trim() || deriveProjectName(matched.path)
        });
        continue;
      }
      if (!isDirectorySync(resolved)) {
        failed += 1, items.push({ cwd: resolved, status: "failed", reason: "Directory does not exist on disk." });
        continue;
      }
      if (typeof registry.create != "function") {
        failed += 1, items.push({ cwd: resolved, status: "failed", reason: "DSH host does not support workspace creation." });
        continue;
      }
      try {
        let ws = await registry.create(resolved, deriveProjectName(resolved));
        created += 1, items.push({
          cwd: resolved,
          status: "created",
          workspaceId: ws.id,
          title: ws.title?.trim() || deriveProjectName(ws.path)
        });
      } catch (error) {
        failed += 1, items.push({
          cwd: resolved,
          status: "failed",
          reason: error instanceof Error ? error.message : String(error)
        });
      }
    }
    return { created, existing, failed, items };
  }
  async importSelection(request, signal) {
    if (this.importing)
      throw new Error("Another import operation is currently in progress.");
    if (!Array.isArray(request.items) || request.items.length === 0)
      return { imported: 0, skipped: 0, failed: 0, createdWorkspaces: 0, outcomes: [] };
    let persistence = this.deps.getPersistence();
    if (!persistence)
      throw new Error("DSH sessionPersistence service is unavailable.");
    let settings = await this.deps.settingsStore.load(), targetMode = request.targetMode ?? "auto", createMissingWorkspaces = request.createMissingWorkspaces ?? settings.autoCreateWorkspaces, includeToolCalls = request.includeToolCalls ?? settings.includeToolCalls, includeReasoning = request.includeReasoning ?? settings.includeReasoning, forceReimport = request.forceReimport === !0, titlePrefixMode = request.titlePrefixMode ?? settings.titlePrefixMode;
    this.importing = !0;
    let outcomes = [], imported = 0, skipped = 0, failed = 0, createdWorkspaces = 0;
    try {
      for (let item of request.items) {
        signal?.throwIfAborted();
        let sourceKey = `${item.harnessId}:${item.sourceSessionId}`;
        if (!forceReimport && settings.skipAlreadyImported) {
          let prev = await this.deps.stateStore.get(sourceKey);
          if (prev) {
            skipped += 1, outcomes.push({
              sourceKey,
              harnessId: item.harnessId,
              sourceSessionId: item.sourceSessionId,
              status: "skipped",
              dshSessionId: prev.dshSessionId,
              workspaceId: prev.workspaceId,
              title: prev.title,
              reason: "Already imported"
            });
            continue;
          }
        }
        try {
          let record = await this.resolveDiscoveredRecord(item.harnessId, item.sourceSessionId);
          if (!record)
            throw new Error("Session not found in scan cache; please re-scan.");
          let loaded = await getAdapter(item.harnessId).loadSession(this.buildAdapterContext(item.harnessId, settings), record);
          if (!loaded)
            throw new Error("Session transcript could not be parsed or contains no messages.");
          let { workspace, created } = await this.resolveOrCreateWorkspace(
            loaded.cwd,
            targetMode,
            request.targetWorkspaceId,
            createMissingWorkspaces
          );
          created && (createdWorkspaces += 1);
          let newSessionId = `session-${randomUUID3()}`, converted = convertToDshSession(loaded, {
            sessionId: newSessionId,
            cwd: workspace.path,
            includeToolCalls,
            includeReasoning,
            titlePrefixMode
          });
          await validateDshSessionLog(converted.header, converted.events), signal?.throwIfAborted();
          let handle = await persistence.create(converted.header, { signal });
          try {
            converted.events.length > 0 && await handle.append(converted.events), await handle.flush();
          } finally {
            await handle.close();
          }
          await workspace.attachSession(converted.header.id);
          let finalTitle = converted.title ?? loaded.title;
          await this.deps.stateStore.record({
            sourceKey,
            harnessId: item.harnessId,
            sourceSessionId: item.sourceSessionId,
            dshSessionId: converted.header.id,
            workspaceId: workspace.id,
            workspacePath: workspace.path,
            title: finalTitle,
            importedAt: Date.now(),
            sourceUpdatedAt: loaded.updatedAt
          }), imported += 1, outcomes.push({
            sourceKey,
            harnessId: item.harnessId,
            sourceSessionId: item.sourceSessionId,
            status: "imported",
            dshSessionId: converted.header.id,
            workspaceId: workspace.id,
            workspaceTitle: workspace.title?.trim() || deriveProjectName(workspace.path),
            createdWorkspace: created,
            title: finalTitle,
            turnCount: converted.turnCount,
            eventCount: converted.eventCount
          });
        } catch (error) {
          if (signal?.aborted) throw error;
          failed += 1, outcomes.push({
            sourceKey,
            harnessId: item.harnessId,
            sourceSessionId: item.sourceSessionId,
            status: "failed",
            reason: error instanceof Error ? error.message : String(error)
          });
        }
      }
    } finally {
      this.importing = !1;
    }
    return {
      imported,
      skipped,
      failed,
      createdWorkspaces,
      outcomes
    };
  }
};

// packages/modules/session-import/src/host/storage.ts
import fs6 from "node:fs/promises";
import path16 from "node:path";
var HARNESS_SET2 = new Set(ALL_HARNESS_IDS);
function isRecord2(value) {
  return typeof value == "object" && value !== null && !Array.isArray(value);
}
async function writeJsonAtomic(filePath, value) {
  await fs6.mkdir(path16.dirname(filePath), { recursive: !0 });
  let temp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs6.writeFile(temp, `${JSON.stringify(value, null, 2)}
`, "utf8"), await fs6.rename(temp, filePath);
}
function sanitizeImportSettings(raw) {
  if (!isRecord2(raw)) return { ...DEFAULT_IMPORT_SETTINGS, customPaths: {} };
  let customPaths = {};
  if (isRecord2(raw.customPaths))
    for (let [k, v] of Object.entries(raw.customPaths))
      HARNESS_SET2.has(k) && typeof v == "string" && v.trim().length > 0 && (customPaths[k] = v.trim());
  let titlePrefixMode = raw.titlePrefixMode === "harness" ? "harness" : "none";
  return {
    customPaths,
    includeToolCalls: typeof raw.includeToolCalls == "boolean" ? raw.includeToolCalls : DEFAULT_IMPORT_SETTINGS.includeToolCalls,
    includeReasoning: typeof raw.includeReasoning == "boolean" ? raw.includeReasoning : DEFAULT_IMPORT_SETTINGS.includeReasoning,
    autoCreateWorkspaces: typeof raw.autoCreateWorkspaces == "boolean" ? raw.autoCreateWorkspaces : DEFAULT_IMPORT_SETTINGS.autoCreateWorkspaces,
    skipAlreadyImported: typeof raw.skipAlreadyImported == "boolean" ? raw.skipAlreadyImported : DEFAULT_IMPORT_SETTINGS.skipAlreadyImported,
    titlePrefixMode
  };
}
var ImportSettingsStore = class {
  filePath;
  cached = null;
  constructor(dataDir) {
    this.filePath = path16.join(dataDir, "settings.json");
  }
  async load() {
    if (this.cached) return this.cached;
    try {
      let raw = JSON.parse(await fs6.readFile(this.filePath, "utf8"));
      this.cached = sanitizeImportSettings(raw);
    } catch {
      this.cached = { ...DEFAULT_IMPORT_SETTINGS, customPaths: {} };
    }
    return this.cached;
  }
  async update(patch) {
    let current = await this.load(), mergedCustomPaths = { ...current.customPaths };
    if (patch.customPaths && isRecord2(patch.customPaths))
      for (let [k, v] of Object.entries(patch.customPaths))
        HARNESS_SET2.has(k) && (typeof v == "string" && v.trim().length > 0 ? mergedCustomPaths[k] = v.trim() : delete mergedCustomPaths[k]);
    let next = sanitizeImportSettings({
      ...current,
      ...patch,
      customPaths: mergedCustomPaths
    });
    return this.cached = next, await writeJsonAtomic(this.filePath, next), next;
  }
}, ImportStateStore = class {
  filePath;
  records = null;
  constructor(dataDir) {
    this.filePath = path16.join(dataDir, "state.json");
  }
  async ensureLoaded() {
    if (this.records) return this.records;
    let map = /* @__PURE__ */ new Map();
    try {
      let raw = JSON.parse(await fs6.readFile(this.filePath, "utf8"));
      if (raw && isRecord2(raw.records))
        for (let [key, value] of Object.entries(raw.records))
          isRecord2(value) && typeof value.dshSessionId == "string" && map.set(key, value);
    } catch {
    }
    return this.records = map, map;
  }
  async persist() {
    let map = await this.ensureLoaded(), payload = {
      version: 1,
      records: Object.fromEntries(map.entries())
    };
    await writeJsonAtomic(this.filePath, payload);
  }
  async getAll() {
    return this.ensureLoaded();
  }
  async get(sourceKey) {
    return (await this.ensureLoaded()).get(sourceKey);
  }
  async record(entry) {
    (await this.ensureLoaded()).set(entry.sourceKey, entry), await this.persist();
  }
  async clear(sourceKeys) {
    let map = await this.ensureLoaded(), removed = 0;
    if (!sourceKeys || sourceKeys.length === 0)
      removed = map.size, map.clear();
    else
      for (let key of sourceKeys)
        map.delete(key) && (removed += 1);
    return removed > 0 && await this.persist(), removed;
  }
}, ScanCacheStore = class {
  filePath;
  cached = void 0;
  constructor(dataDir) {
    this.filePath = path16.join(dataDir, "scan-cache.json");
  }
  async load() {
    if (this.cached !== void 0) return this.cached;
    try {
      let raw = JSON.parse(await fs6.readFile(this.filePath, "utf8"));
      if (raw && raw.version === 1 && typeof raw.scannedAt == "number" && Number.isFinite(raw.scannedAt) && isRecord2(raw.results)) {
        let customPaths = {};
        if (isRecord2(raw.customPaths))
          for (let [k, v] of Object.entries(raw.customPaths))
            HARNESS_SET2.has(k) && typeof v == "string" && v.trim().length > 0 && (customPaths[k] = v.trim());
        let results = {};
        for (let [k, v] of Object.entries(raw.results))
          HARNESS_SET2.has(k) && isRecord2(v) && Array.isArray(v.sessions) && (results[k] = {
            detected: v.detected === !0,
            detectedRoots: Array.isArray(v.detectedRoots) ? v.detectedRoots.filter((r) => typeof r == "string") : [],
            sessions: v.sessions,
            warning: typeof v.warning == "string" ? v.warning : void 0
          });
        return this.cached = {
          version: 1,
          scannedAt: raw.scannedAt,
          customPaths,
          results
        }, this.cached;
      }
    } catch {
    }
    return this.cached = null, null;
  }
  async save(cache) {
    this.cached = cache, await writeJsonAtomic(this.filePath, cache);
  }
  async clear() {
    this.cached = null;
    try {
      await fs6.unlink(this.filePath);
    } catch {
    }
  }
};

// packages/modules/session-import/src/host/index.ts
var name = "dsh-session-import", inject = ["typertGateway"], Config = Schema.object({
  dataDir: Schema.string().default("")
});
function apply(ctx, config = {}) {
  let dataDir = config.dataDir && config.dataDir.trim().length > 0 ? path17.resolve(config.dataDir) : path17.join(resolveDshHome(), "dsh-session-import"), settingsStore = new ImportSettingsStore(dataDir), stateStore = new ImportStateStore(dataDir), scanCacheStore = new ScanCacheStore(dataDir), service = new SessionImportService({
    settingsStore,
    stateStore,
    scanCacheStore,
    getPersistence: () => ctx.get?.("sessionPersistence"),
    getWorkspaceRegistry: () => ctx.get?.("workspaceRegistry"),
    warn: (message) => ctx.logger?.warn?.(message)
  });
  new SessionImportRpcService(ctx, service), ctx.logger?.info?.("[dsh-session-import] active (14 harnesses ready for local scan & native import)");
}
export {
  Config,
  ImportSettingsStore,
  ImportStateStore,
  ScanCacheStore,
  SessionImportRpcService,
  SessionImportService,
  apply,
  inject,
  name,
  sanitizeImportSettings
};
