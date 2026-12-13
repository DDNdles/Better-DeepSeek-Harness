import fs from 'node:fs';
import path from 'node:path';
import pkg from '../../package.json' with { type: 'json' };

export const AUTO_UPDATE_PACKAGE_NAME = 'better-deepseek-harness';
export const DEFAULT_STARTUP_DELAY_MS = 15_000;
export const DEFAULT_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;
export const DEFAULT_RETRY_COOLDOWN_MS = 6 * 60 * 60 * 1000;
const STATE_FILENAME = 'auto-update-state.json';

export interface PluginManagerVersionEntry {
  version: string;
  deprecated?: string;
  incompatible?: unknown;
}

export interface PluginManagerListVersionsResult {
  status: string;
  installed?: string;
  registry?: string;
  versions?: readonly PluginManagerVersionEntry[];
}

export interface PluginManagerUpdateResult {
  from?: string;
  to?: string;
  step?: string;
  result?: {
    changed?: boolean;
    application?: string;
    stage?: string;
    error?: { code?: string; diagnostic?: string };
  };
}

export interface PluginManagerLike {
  listVersions(name: string): Promise<PluginManagerListVersionsResult>;
  updateBundle(
    name: string,
    version: string,
    options?: { registry?: string },
  ): Promise<PluginManagerUpdateResult>;
}

export interface AutoUpdateState {
  lastCheckAt?: number;
  lastAttemptedVersion?: string;
  lastAttemptAt?: number;
  lastUpdatedFrom?: string;
  lastUpdatedTo?: string;
  lastUpdatedAt?: number;
}

export interface AutoUpdaterOptions {
  dataDir: string;
  packageName?: string;
  currentVersion?: string;
  startupDelayMs?: number;
  checkIntervalMs?: number;
  retryCooldownMs?: number;
  now?: () => number;
  logger?: {
    info?: (message: string) => void;
    warn?: (message: string) => void;
    debug?: (message: string) => void;
  };
}

interface ParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease: string;
}

const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;

export function parseSemver(version: string): ParsedSemver | null {
  const match = SEMVER_RE.exec(version.trim());
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ?? '',
  };
}

export function compareSemver(a: string, b: string): number {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return 0;
  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  if (pa.patch !== pb.patch) return pa.patch - pb.patch;
  if (pa.prerelease === pb.prerelease) return 0;
  if (!pa.prerelease) return 1;
  if (!pb.prerelease) return -1;
  const left = pa.prerelease.split('.');
  const right = pb.prerelease.split('.');
  for (let index = 0; index < Math.min(left.length, right.length); index++) {
    const first = left[index];
    const second = right[index];
    if (first === second) continue;
    const firstNumeric = /^\d+$/.test(first);
    const secondNumeric = /^\d+$/.test(second);
    if (firstNumeric !== secondNumeric) return firstNumeric ? -1 : 1;
    if (firstNumeric && first.length !== second.length) return first.length - second.length;
    return first < second ? -1 : 1;
  }
  return left.length - right.length;
}

export function pickNewestCompatibleVersion(
  versions: readonly PluginManagerVersionEntry[],
  currentVersion: string,
): string | null {
  const currentParsed = parseSemver(currentVersion);
  const allowPrerelease = Boolean(currentParsed?.prerelease);
  let best: string | null = null;

  for (const entry of versions) {
    if (!entry || typeof entry.version !== 'string') continue;
    if (entry.deprecated !== undefined && entry.deprecated !== '') continue;
    if (entry.incompatible !== undefined) continue;

    const parsed = parseSemver(entry.version);
    if (!parsed) continue;
    if (parsed.prerelease && !allowPrerelease) continue;
    if (currentParsed && compareSemver(entry.version, currentVersion) <= 0) continue;

    if (!best || compareSemver(entry.version, best) > 0) {
      best = entry.version;
    }
  }

  return best;
}

function readState(stateFile: string): AutoUpdateState {
  try {
    const raw = fs.readFileSync(stateFile, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as AutoUpdateState) : {};
  } catch {
    return {};
  }
}

function writeState(stateFile: string, state: AutoUpdateState): void {
  try {
    fs.mkdirSync(path.dirname(stateFile), { recursive: true });
    const tmp = `${stateFile}.tmp-${process.pid}-${Date.now()}`;
    fs.writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
    fs.renameSync(tmp, stateFile);
  } catch {
    // Best-effort persistence; never crash host on state write failure.
  }
}

export class BundleAutoUpdater {
  private readonly packageName: string;
  private readonly currentVersion: string;
  private readonly startupDelayMs: number;
  private readonly checkIntervalMs: number;
  private readonly retryCooldownMs: number;
  private readonly stateFile: string;
  private readonly now: () => number;
  private readonly logger: AutoUpdaterOptions['logger'];

  private startupTimer: ReturnType<typeof setTimeout> | null = null;
  private intervalTimer: ReturnType<typeof setInterval> | null = null;
  private inFlight = false;
  private disposed = false;

  constructor(
    private readonly pluginManager: PluginManagerLike,
    options: AutoUpdaterOptions,
  ) {
    this.packageName = options.packageName ?? AUTO_UPDATE_PACKAGE_NAME;
    this.currentVersion =
      options.currentVersion ?? (typeof pkg.version === 'string' ? pkg.version : '0.0.0');
    this.startupDelayMs = options.startupDelayMs ?? DEFAULT_STARTUP_DELAY_MS;
    this.checkIntervalMs = options.checkIntervalMs ?? DEFAULT_CHECK_INTERVAL_MS;
    this.retryCooldownMs = options.retryCooldownMs ?? DEFAULT_RETRY_COOLDOWN_MS;
    this.stateFile = path.join(options.dataDir, STATE_FILENAME);
    this.now = options.now ?? (() => Date.now());
    this.logger = options.logger;
  }

  start(): void {
    if (this.disposed) return;
    this.stop();

    this.startupTimer = setTimeout(() => {
      this.startupTimer = null;
      void this.checkAndUpdate();
    }, this.startupDelayMs);
    this.startupTimer.unref?.();

    this.intervalTimer = setInterval(() => {
      void this.checkAndUpdate();
    }, this.checkIntervalMs);
    this.intervalTimer.unref?.();
  }

  stop(): void {
    if (this.startupTimer) {
      clearTimeout(this.startupTimer);
      this.startupTimer = null;
    }
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }
  }

  dispose(): void {
    this.disposed = true;
    this.stop();
  }

  async checkAndUpdate(): Promise<{
    status: 'updated' | 'up-to-date' | 'skipped' | 'failed';
    targetVersion?: string;
  }> {
    if (this.disposed || this.inFlight) {
      return { status: 'skipped' };
    }
    this.inFlight = true;

    try {
      const state = readState(this.stateFile);
      const checkedAt = this.now();
      state.lastCheckAt = checkedAt;
      writeState(this.stateFile, state);

      const listed = await this.pluginManager.listVersions(this.packageName);
      if (this.disposed) return { status: 'skipped' };

      if (!listed || listed.status !== 'listed' || !Array.isArray(listed.versions)) {
        return { status: 'skipped' };
      }

      const installedVersion =
        typeof listed.installed === 'string' && listed.installed.trim()
          ? listed.installed.trim()
          : this.currentVersion;

      const targetVersion = pickNewestCompatibleVersion(listed.versions, installedVersion);
      if (!targetVersion) {
        return { status: 'up-to-date' };
      }

      // Avoid retry loops if the same version was already attempted within the cooldown window.
      if (
        state.lastAttemptedVersion === targetVersion &&
        typeof state.lastAttemptAt === 'number' &&
        checkedAt - state.lastAttemptAt < this.retryCooldownMs
      ) {
        return { status: 'skipped', targetVersion };
      }

      state.lastAttemptedVersion = targetVersion;
      state.lastAttemptAt = checkedAt;
      writeState(this.stateFile, state);

      this.logger?.info?.(
        `[${this.packageName}] auto-updating ${installedVersion} -> ${targetVersion}`,
      );

      // Do not pass a signal tied to this plugin's dispose lifecycle: under HMR,
      // pluginManager.updateBundle stops the old bundle before installing the new one.
      const updateResult = await this.pluginManager.updateBundle(
        this.packageName,
        targetVersion,
        listed.registry ? { registry: listed.registry } : undefined,
      );

      const application = updateResult?.result?.application;
      if (application === 'failed' || application === 'cancelled') {
        const diagnostic = updateResult?.result?.error?.diagnostic ?? application;
        this.logger?.warn?.(
          `[${this.packageName}] auto-update to ${targetVersion} did not complete: ${diagnostic}`,
        );
        return { status: 'failed', targetVersion };
      }

      state.lastUpdatedFrom = installedVersion;
      state.lastUpdatedTo = targetVersion;
      state.lastUpdatedAt = this.now();
      writeState(this.stateFile, state);

      this.logger?.info?.(
        `[${this.packageName}] auto-updated to ${targetVersion} (${application ?? 'done'})`,
      );
      return { status: 'updated', targetVersion };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger?.warn?.(`[${this.packageName}] auto-update check skipped: ${message}`);
      return { status: 'failed' };
    } finally {
      this.inFlight = false;
    }
  }
}

export function registerAutoUpdater(
  ctx: any,
  options: { dataDir: string; packageName?: string; currentVersion?: string },
): void {
  if (!ctx || typeof ctx.inject !== 'function') return;

  ctx.inject(['pluginManager'], (pmCtx: any) => {
    const pluginManager = pmCtx?.pluginManager as PluginManagerLike | undefined;
    if (
      !pluginManager ||
      typeof pluginManager.listVersions !== 'function' ||
      typeof pluginManager.updateBundle !== 'function'
    ) {
      return;
    }

    const updater = new BundleAutoUpdater(pluginManager, {
      dataDir: options.dataDir,
      packageName: options.packageName,
      currentVersion: options.currentVersion,
      logger: pmCtx.logger ?? ctx.logger,
    });
    updater.start();
    pmCtx.effect?.(() => () => updater.dispose(), 'better-deepseek-harness: auto-updater');
  });
}
