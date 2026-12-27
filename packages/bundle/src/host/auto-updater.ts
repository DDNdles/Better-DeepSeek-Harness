import fs from 'node:fs';
import path from 'node:path';
import pkg from '../../package.json' with { type: 'json' };

export const AUTO_UPDATE_PACKAGE_NAME = 'better-deepseek-harness';
export const DEFAULT_STARTUP_DELAY_MS = 45_000;
export const DEFAULT_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;
export const DEFAULT_RETRY_COOLDOWN_MS = 6 * 60 * 60 * 1000;
export const DEFAULT_TRANSIENT_RETRY_DELAY_MS = 30_000;
export const MAX_TRANSIENT_RETRIES = 3;
const STATE_FILENAME = 'auto-update-state.json';
const PACKAGE_NAME_RE = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/i;
const TRANSIENT_HMR_RE = /HMR transactions cannot be nested|transaction.*in progress|\bbusy\b|\blocked\b/i;

export function isTransientHmrError(message: string | undefined): boolean {
  return typeof message === 'string' && TRANSIENT_HMR_RE.test(message);
}

export interface PluginManagerVersionEntry {
  version: string;
  deprecated?: string;
  incompatible?: unknown;
}

export interface PluginManagerListVersionsResult {
  status: string;
  installed?: string;
  registry?: string;
  problem?: string;
  reason?: string;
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

export type AutoUpdateRecordedOutcome =
  | 'updated'
  | 'up-to-date'
  | 'skipped'
  | 'not-updatable'
  | 'failed';

export interface AutoUpdatePackageState {
  enabled?: boolean;
  lastCheckAt?: number;
  lastAttemptedVersion?: string;
  lastAttemptAt?: number;
  lastUpdatedFrom?: string;
  lastUpdatedTo?: string;
  lastUpdatedAt?: number;
  lastOutcome?: AutoUpdateRecordedOutcome;
  lastMessage?: string;
  lastTargetVersion?: string;
}

export interface AutoUpdateState extends AutoUpdatePackageState {
  packages?: Record<string, AutoUpdatePackageState>;
}

export interface AutoUpdatePackageStatus {
  readonly packageName: string;
  readonly enabled: boolean;
  readonly defaultEnabled: boolean;
  readonly inFlight: boolean;
  readonly pluginManagerAvailable: boolean;
  readonly checkIntervalMs: number;
  readonly lastCheckAt?: number;
  readonly lastOutcome?: AutoUpdateRecordedOutcome;
  readonly lastMessage?: string;
  readonly lastTargetVersion?: string;
  readonly lastUpdatedFrom?: string;
  readonly lastUpdatedTo?: string;
  readonly lastUpdatedAt?: number;
}

export interface AutoUpdateCheckOutcome {
  readonly status: 'updated' | 'up-to-date' | 'skipped' | 'failed';
  readonly targetVersion?: string;
  readonly reason?: string;
}

export interface AutoUpdaterOptions {
  dataDir: string;
  packageName?: string;
  currentVersion?: string;
  startupDelayMs?: number;
  checkIntervalMs?: number;
  retryCooldownMs?: number;
  transientRetryDelayMs?: number;
  maxTransientRetries?: number;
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

export function isValidPackageName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length > 0 && trimmed.length <= 214 && PACKAGE_NAME_RE.test(trimmed);
}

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

function pickPackageState(
  state: AutoUpdateState,
  packageName: string,
  primaryPackageName: string,
): AutoUpdatePackageState {
  const stored = state.packages?.[packageName];
  if (stored && typeof stored === 'object') {
    return { ...stored };
  }
  if (packageName === primaryPackageName) {
    return {
      ...(typeof state.enabled === 'boolean' ? { enabled: state.enabled } : {}),
      ...(typeof state.lastCheckAt === 'number' ? { lastCheckAt: state.lastCheckAt } : {}),
      ...(typeof state.lastAttemptedVersion === 'string'
        ? { lastAttemptedVersion: state.lastAttemptedVersion }
        : {}),
      ...(typeof state.lastAttemptAt === 'number' ? { lastAttemptAt: state.lastAttemptAt } : {}),
      ...(typeof state.lastUpdatedFrom === 'string'
        ? { lastUpdatedFrom: state.lastUpdatedFrom }
        : {}),
      ...(typeof state.lastUpdatedTo === 'string' ? { lastUpdatedTo: state.lastUpdatedTo } : {}),
      ...(typeof state.lastUpdatedAt === 'number' ? { lastUpdatedAt: state.lastUpdatedAt } : {}),
      ...(state.lastOutcome ? { lastOutcome: state.lastOutcome } : {}),
      ...(typeof state.lastMessage === 'string' ? { lastMessage: state.lastMessage } : {}),
      ...(typeof state.lastTargetVersion === 'string'
        ? { lastTargetVersion: state.lastTargetVersion }
        : {}),
    };
  }
  return {};
}

function writePackageState(
  stateFile: string,
  packageName: string,
  primaryPackageName: string,
  updater: (current: AutoUpdatePackageState) => AutoUpdatePackageState,
): AutoUpdatePackageState {
  const state = readState(stateFile);
  const current = pickPackageState(state, packageName, primaryPackageName);
  const next = updater(current);
  const packages = {
    ...(state.packages && typeof state.packages === 'object' ? state.packages : {}),
    [packageName]: next,
  };
  const merged: AutoUpdateState = {
    ...state,
    ...(packageName === primaryPackageName ? next : {}),
    packages,
  };
  writeState(stateFile, merged);
  return next;
}

export class BundleAutoUpdater {
  private readonly packageName: string;
  private readonly currentVersion: string;
  private readonly startupDelayMs: number;
  private readonly checkIntervalMs: number;
  private readonly retryCooldownMs: number;
  private readonly transientRetryDelayMs: number;
  private readonly maxTransientRetries: number;
  private readonly stateFile: string;
  private readonly now: () => number;
  private pluginManager: PluginManagerLike | null;
  private logger: AutoUpdaterOptions['logger'];

  private startupTimer: ReturnType<typeof setTimeout> | null = null;
  private intervalTimer: ReturnType<typeof setInterval> | null = null;
  private readonly transientRetryTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly transientRetryCounts = new Map<string, number>();
  private readonly inFlightPackages = new Set<string>();
  private disposed = false;

  constructor(
    pluginManager: PluginManagerLike | null | undefined,
    options: AutoUpdaterOptions,
  ) {
    this.pluginManager = pluginManager ?? null;
    this.packageName = options.packageName ?? AUTO_UPDATE_PACKAGE_NAME;
    this.currentVersion =
      options.currentVersion ?? (typeof pkg.version === 'string' ? pkg.version : '0.0.0');
    this.startupDelayMs = options.startupDelayMs ?? DEFAULT_STARTUP_DELAY_MS;
    this.checkIntervalMs = options.checkIntervalMs ?? DEFAULT_CHECK_INTERVAL_MS;
    this.retryCooldownMs = options.retryCooldownMs ?? DEFAULT_RETRY_COOLDOWN_MS;
    this.transientRetryDelayMs = options.transientRetryDelayMs ?? DEFAULT_TRANSIENT_RETRY_DELAY_MS;
    this.maxTransientRetries = options.maxTransientRetries ?? MAX_TRANSIENT_RETRIES;
    this.stateFile = path.join(options.dataDir, STATE_FILENAME);
    this.now = options.now ?? (() => Date.now());
    this.logger = options.logger;
  }

  attachPluginManager(
    pluginManager: PluginManagerLike | null,
    logger?: AutoUpdaterOptions['logger'],
  ): void {
    this.pluginManager = pluginManager;
    if (logger) {
      this.logger = logger;
    }
    if (pluginManager && !this.disposed) {
      this.start();
    } else {
      this.stop();
    }
  }

  private resolvePackageName(targetPackageName?: string): string {
    const candidate = typeof targetPackageName === 'string' ? targetPackageName.trim() : '';
    return candidate || this.packageName;
  }

  private isDefaultEnabled(packageName: string): boolean {
    return packageName === this.packageName;
  }

  isEnabled(targetPackageName?: string): boolean {
    const pkgName = this.resolvePackageName(targetPackageName);
    const state = readState(this.stateFile);
    const entry = pickPackageState(state, pkgName, this.packageName);
    return typeof entry.enabled === 'boolean' ? entry.enabled : this.isDefaultEnabled(pkgName);
  }

  setEnabled(targetPackageName: string, enabled: boolean): AutoUpdatePackageStatus {
    const pkgName = this.resolvePackageName(targetPackageName);
    if (!isValidPackageName(pkgName)) {
      throw new Error(`Invalid package name: ${targetPackageName}`);
    }
    writePackageState(this.stateFile, pkgName, this.packageName, (current) => ({
      ...current,
      enabled,
    }));
    return this.getStatus(pkgName);
  }

  getStatus(targetPackageName?: string): AutoUpdatePackageStatus {
    const pkgName = this.resolvePackageName(targetPackageName);
    const state = readState(this.stateFile);
    const entry = pickPackageState(state, pkgName, this.packageName);
    const defaultEnabled = this.isDefaultEnabled(pkgName);
    const enabled = typeof entry.enabled === 'boolean' ? entry.enabled : defaultEnabled;

    return {
      packageName: pkgName,
      enabled,
      defaultEnabled,
      inFlight: this.inFlightPackages.has(pkgName),
      pluginManagerAvailable: this.pluginManager !== null,
      checkIntervalMs: this.checkIntervalMs,
      ...(typeof entry.lastCheckAt === 'number' ? { lastCheckAt: entry.lastCheckAt } : {}),
      ...(entry.lastOutcome ? { lastOutcome: entry.lastOutcome } : {}),
      ...(typeof entry.lastMessage === 'string' ? { lastMessage: entry.lastMessage } : {}),
      ...(typeof entry.lastTargetVersion === 'string'
        ? { lastTargetVersion: entry.lastTargetVersion }
        : {}),
      ...(typeof entry.lastUpdatedFrom === 'string'
        ? { lastUpdatedFrom: entry.lastUpdatedFrom }
        : {}),
      ...(typeof entry.lastUpdatedTo === 'string' ? { lastUpdatedTo: entry.lastUpdatedTo } : {}),
      ...(typeof entry.lastUpdatedAt === 'number' ? { lastUpdatedAt: entry.lastUpdatedAt } : {}),
    };
  }

  listEnabledPackages(): string[] {
    const state = readState(this.stateFile);
    const others: string[] = [];
    if (state.packages && typeof state.packages === 'object') {
      for (const [pkgName, entry] of Object.entries(state.packages)) {
        if (pkgName === this.packageName) continue;
        if (entry && typeof entry === 'object' && entry.enabled === true && isValidPackageName(pkgName)) {
          others.push(pkgName);
        }
      }
    }
    others.sort();
    // Always check self last because updating better-deepseek-harness under HMR stops the old bundle.
    if (this.isEnabled(this.packageName)) {
      others.push(this.packageName);
    }
    return others;
  }

  start(): void {
    if (this.disposed) return;
    this.stop();

    this.startupTimer = setTimeout(() => {
      this.startupTimer = null;
      void this.checkAllEnabled();
    }, this.startupDelayMs);
    this.startupTimer.unref?.();

    this.intervalTimer = setInterval(() => {
      void this.checkAllEnabled();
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
    for (const timer of this.transientRetryTimers.values()) {
      clearTimeout(timer);
    }
    this.transientRetryTimers.clear();
  }

  private scheduleTransientRetry(pkgName: string): boolean {
    if (this.disposed) return false;
    const attempts = this.transientRetryCounts.get(pkgName) ?? 0;
    if (attempts >= this.maxTransientRetries) return false;
    const nextAttempt = attempts + 1;
    this.transientRetryCounts.set(pkgName, nextAttempt);
    const existing = this.transientRetryTimers.get(pkgName);
    if (existing) clearTimeout(existing);
    const timer = setTimeout(() => {
      this.transientRetryTimers.delete(pkgName);
      void this.checkAndUpdate(pkgName);
    }, this.transientRetryDelayMs);
    timer.unref?.();
    this.transientRetryTimers.set(pkgName, timer);
    return true;
  }

  dispose(): void {
    this.disposed = true;
    this.stop();
  }

  async checkAllEnabled(): Promise<Record<string, AutoUpdateCheckOutcome>> {
    const results: Record<string, AutoUpdateCheckOutcome> = {};
    for (const pkgName of this.listEnabledPackages()) {
      if (this.disposed) break;
      results[pkgName] = await this.checkAndUpdate(pkgName);
    }
    return results;
  }

  async checkAndUpdate(
    targetPackageName?: string,
    options?: { force?: boolean },
  ): Promise<AutoUpdateCheckOutcome> {
    const pkgName = this.resolvePackageName(targetPackageName);
    const force = options?.force === true;

    if (this.disposed || this.inFlightPackages.has(pkgName)) {
      return { status: 'skipped' };
    }
    if (!this.pluginManager) {
      return { status: 'skipped', reason: 'Plugin manager is unavailable' };
    }
    if (!force && !this.isEnabled(pkgName)) {
      return { status: 'skipped', reason: 'Auto-update is disabled' };
    }

    this.inFlightPackages.add(pkgName);

    const state = readState(this.stateFile);
    const currentEntry = pickPackageState(state, pkgName, this.packageName);
    let attemptedTargetVersion: string | undefined;

    try {
      const checkedAt = this.now();
      writePackageState(this.stateFile, pkgName, this.packageName, (prev) => ({
        ...prev,
        lastCheckAt: checkedAt,
      }));

      const listed = await this.pluginManager.listVersions(pkgName);
      if (this.disposed) return { status: 'skipped' };

      if (!listed || listed.status !== 'listed' || !Array.isArray(listed.versions)) {
        const isNotUpdatable = listed?.problem === 'not-updatable';
        const reason = typeof listed?.reason === 'string' && listed.reason.trim()
          ? listed.reason.trim()
          : undefined;
        writePackageState(this.stateFile, pkgName, this.packageName, (prev) => ({
          ...prev,
          lastCheckAt: checkedAt,
          lastOutcome: isNotUpdatable ? 'not-updatable' : 'skipped',
          ...(reason ? { lastMessage: reason } : { lastMessage: undefined }),
        }));
        return { status: 'skipped', ...(reason ? { reason } : {}) };
      }

      const installedVersion =
        typeof listed.installed === 'string' && listed.installed.trim()
          ? listed.installed.trim()
          : pkgName === this.packageName
            ? this.currentVersion
            : '0.0.0';

      const targetVersion = pickNewestCompatibleVersion(listed.versions, installedVersion);
      if (!targetVersion) {
        this.transientRetryCounts.delete(pkgName);
        writePackageState(this.stateFile, pkgName, this.packageName, (prev) => ({
          ...prev,
          lastCheckAt: checkedAt,
          lastOutcome: 'up-to-date',
          lastMessage: undefined,
          lastTargetVersion: undefined,
        }));
        return { status: 'up-to-date' };
      }

      // Avoid retry loops if the same version was already attempted within the cooldown window.
      if (
        !force &&
        currentEntry.lastAttemptedVersion === targetVersion &&
        typeof currentEntry.lastAttemptAt === 'number' &&
        checkedAt - currentEntry.lastAttemptAt < this.retryCooldownMs
      ) {
        return { status: 'skipped', targetVersion };
      }

      attemptedTargetVersion = targetVersion;
      writePackageState(this.stateFile, pkgName, this.packageName, (prev) => ({
        ...prev,
        lastCheckAt: checkedAt,
        lastAttemptedVersion: targetVersion,
        lastAttemptAt: checkedAt,
        lastTargetVersion: targetVersion,
      }));

      this.logger?.info?.(`[${pkgName}] auto-updating ${installedVersion} -> ${targetVersion}`);

      // Do not pass a signal tied to this plugin's dispose lifecycle: under HMR,
      // pluginManager.updateBundle stops the old bundle before installing the new one.
      const updateResult = await this.pluginManager.updateBundle(
        pkgName,
        targetVersion,
        listed.registry ? { registry: listed.registry } : undefined,
      );

      const application = updateResult?.result?.application;
      if (application === 'failed' || application === 'cancelled') {
        const diagnostic = updateResult?.result?.error?.diagnostic ?? application;
        if (!force && isTransientHmrError(diagnostic) && this.scheduleTransientRetry(pkgName)) {
          writePackageState(this.stateFile, pkgName, this.packageName, (prev) => ({
            ...prev,
            lastAttemptedVersion: currentEntry.lastAttemptedVersion,
            lastAttemptAt: currentEntry.lastAttemptAt,
            lastOutcome: 'skipped',
            lastMessage: diagnostic,
            lastTargetVersion: targetVersion,
          }));
          this.logger?.debug?.(
            `[${pkgName}] auto-update deferred due to busy HMR (${diagnostic}); retrying in ${this.transientRetryDelayMs}ms`,
          );
          return { status: 'skipped', targetVersion, reason: diagnostic };
        }
        this.transientRetryCounts.delete(pkgName);
        writePackageState(this.stateFile, pkgName, this.packageName, (prev) => ({
          ...prev,
          lastOutcome: 'failed',
          lastMessage: diagnostic,
          lastTargetVersion: targetVersion,
        }));
        this.logger?.warn?.(
          `[${pkgName}] auto-update to ${targetVersion} did not complete: ${diagnostic}`,
        );
        return { status: 'failed', targetVersion, reason: diagnostic };
      }

      this.transientRetryCounts.delete(pkgName);
      const updatedAt = this.now();
      writePackageState(this.stateFile, pkgName, this.packageName, (prev) => ({
        ...prev,
        lastUpdatedFrom: installedVersion,
        lastUpdatedTo: targetVersion,
        lastUpdatedAt: updatedAt,
        lastOutcome: 'updated',
        lastMessage: undefined,
        lastTargetVersion: targetVersion,
      }));

      this.logger?.info?.(
        `[${pkgName}] auto-updated to ${targetVersion} (${application ?? 'done'})`,
      );
      return { status: 'updated', targetVersion };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (!force && isTransientHmrError(message) && this.scheduleTransientRetry(pkgName)) {
        writePackageState(this.stateFile, pkgName, this.packageName, (prev) => ({
          ...prev,
          lastAttemptedVersion: currentEntry.lastAttemptedVersion,
          lastAttemptAt: currentEntry.lastAttemptAt,
          lastOutcome: 'skipped',
          lastMessage: message,
          ...(attemptedTargetVersion ? { lastTargetVersion: attemptedTargetVersion } : {}),
        }));
        this.logger?.debug?.(
          `[${pkgName}] auto-update deferred due to busy HMR (${message}); retrying in ${this.transientRetryDelayMs}ms`,
        );
        return {
          status: 'skipped',
          ...(attemptedTargetVersion ? { targetVersion: attemptedTargetVersion } : {}),
          reason: message,
        };
      }
      this.transientRetryCounts.delete(pkgName);
      writePackageState(this.stateFile, pkgName, this.packageName, (prev) => ({
        ...prev,
        lastOutcome: 'failed',
        lastMessage: message,
      }));
      this.logger?.warn?.(`[${pkgName}] auto-update check skipped: ${message}`);
      return { status: 'failed', reason: message };
    } finally {
      this.inFlightPackages.delete(pkgName);
    }
  }
}

export function registerAutoUpdater(
  ctx: any,
  options: {
    dataDir: string;
    packageName?: string;
    currentVersion?: string;
    updater?: BundleAutoUpdater;
  },
): BundleAutoUpdater {
  const updater =
    options.updater ??
    new BundleAutoUpdater(null, {
      dataDir: options.dataDir,
      packageName: options.packageName,
      currentVersion: options.currentVersion,
      logger: ctx?.logger,
    });

  if (!ctx || typeof ctx.inject !== 'function') return updater;

  ctx.inject(['pluginManager'], (pmCtx: any) => {
    const pluginManager = pmCtx?.pluginManager as PluginManagerLike | undefined;
    if (
      !pluginManager ||
      typeof pluginManager.listVersions !== 'function' ||
      typeof pluginManager.updateBundle !== 'function'
    ) {
      return;
    }

    updater.attachPluginManager(pluginManager, pmCtx.logger ?? ctx.logger);
    pmCtx.effect?.(
      () => () => {
        if (options.updater) {
          updater.attachPluginManager(null);
        } else {
          updater.dispose();
        }
      },
      'better-deepseek-harness: auto-updater',
    );
  });

  return updater;
}
