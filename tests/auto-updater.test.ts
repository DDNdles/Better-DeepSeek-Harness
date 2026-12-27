import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BundleAutoUpdater,
  isTransientHmrError,
  pickNewestCompatibleVersion,
  registerAutoUpdater,
  type PluginManagerLike,
} from '../packages/bundle/src/host/auto-updater.js';

const tempDirs: string[] = [];

function createTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bdsh-auto-update-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  vi.useRealTimers();
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('BundleAutoUpdater', () => {
  it('orders numeric RC versions and keeps stable installations on stable releases', () => {
    const candidates = [{ version: '0.5.0-rc.10' }, { version: '0.5.0-rc.2' }];
    expect(pickNewestCompatibleVersion(candidates, '0.5.0-rc.1')).toBe('0.5.0-rc.10');
    expect(pickNewestCompatibleVersion(candidates, '0.4.10')).toBeFalsy();
    expect(pickNewestCompatibleVersion([...candidates, { version: '0.5.0' }], '0.5.0-rc.2')).toBe('0.5.0');
  });

  it('picks the newest compatible, non-deprecated, stable semver version', () => {
    const picked = pickNewestCompatibleVersion(
      [
        { version: '0.4.6' },
        { version: '0.4.7', deprecated: 'broken' },
        { version: '0.4.8', incompatible: { reason: 'dsh' } },
        { version: '0.4.9-rc.1' },
        { version: '0.4.10' },
        { version: '0.4.9' },
      ],
      '0.4.6',
    );
    expect(picked).toBe('0.4.10');
  });

  it('auto-updates silently when pluginManager reports a newer compatible version', async () => {
    const dataDir = createTempDir();
    const listVersions = vi.fn().mockResolvedValue({
      status: 'listed',
      installed: '0.4.6',
      registry: 'https://registry.npmjs.org/',
      versions: [{ version: '0.4.7' }, { version: '0.4.8' }],
    });
    const updateBundle = vi.fn().mockResolvedValue({
      from: '0.4.6',
      to: '0.4.8',
      step: 'install',
      result: { changed: true, application: 'applied' },
    });

    const updater = new BundleAutoUpdater(
      { listVersions, updateBundle },
      { dataDir, currentVersion: '0.4.6', now: () => 1_700_000_000_000 },
    );

    const outcome = await updater.checkAndUpdate();
    expect(outcome).toEqual({ status: 'updated', targetVersion: '0.4.8' });
    expect(updateBundle).toHaveBeenCalledWith('better-deepseek-harness', '0.4.8', {
      registry: 'https://registry.npmjs.org/',
    });

    const saved = JSON.parse(fs.readFileSync(path.join(dataDir, 'auto-update-state.json'), 'utf8'));
    expect(saved.lastUpdatedFrom).toBe('0.4.6');
    expect(saved.lastUpdatedTo).toBe('0.4.8');
  });

  it('skips silently when bundle is not updatable (e.g. local file tarball)', async () => {
    const dataDir = createTempDir();
    const pm: PluginManagerLike = {
      listVersions: vi.fn().mockResolvedValue({
        status: 'refused',
        problem: 'not-updatable',
      }),
      updateBundle: vi.fn(),
    };

    const updater = new BundleAutoUpdater(pm, { dataDir, currentVersion: '0.4.6' });
    const outcome = await updater.checkAndUpdate();
    expect(outcome).toEqual({ status: 'skipped' });
    expect(pm.updateBundle).not.toHaveBeenCalled();
  });

  it('respects retry cooldown to prevent infinite update loops for the same version', async () => {
    const dataDir = createTempDir();
    let clock = 1_700_000_000_000;
    const pm: PluginManagerLike = {
      listVersions: vi.fn().mockResolvedValue({
        status: 'listed',
        installed: '0.4.6',
        versions: [{ version: '0.4.7' }],
      }),
      updateBundle: vi.fn().mockResolvedValue({
        from: '0.4.6',
        to: '0.4.7',
        step: 'install',
        result: { changed: false, application: 'failed', error: { diagnostic: 'network' } },
      }),
    };

    const updater = new BundleAutoUpdater(pm, {
      dataDir,
      currentVersion: '0.4.6',
      retryCooldownMs: 60_000,
      now: () => clock,
    });

    expect(await updater.checkAndUpdate()).toEqual({
      status: 'failed',
      targetVersion: '0.4.7',
      reason: 'network',
    });
    expect(pm.updateBundle).toHaveBeenCalledTimes(1);

    // Within cooldown window -> skipped without calling updateBundle again
    clock += 10_000;
    expect(await updater.checkAndUpdate()).toEqual({ status: 'skipped', targetVersion: '0.4.7' });
    expect(pm.updateBundle).toHaveBeenCalledTimes(1);

    // Past cooldown window -> retries once
    clock += 60_000;
    expect(await updater.checkAndUpdate()).toEqual({
      status: 'failed',
      targetVersion: '0.4.7',
      reason: 'network',
    });
    expect(pm.updateBundle).toHaveBeenCalledTimes(2);
  });

  it('swallows unexpected registry errors without throwing', async () => {
    const dataDir = createTempDir();
    const warn = vi.fn();
    const pm: PluginManagerLike = {
      listVersions: vi.fn().mockRejectedValue(new Error('offline')),
      updateBundle: vi.fn(),
    };

    const updater = new BundleAutoUpdater(pm, {
      dataDir,
      currentVersion: '0.4.6',
      logger: { warn },
    });

    await expect(updater.checkAndUpdate()).resolves.toEqual({ status: 'failed', reason: 'offline' });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('persists per-package toggles, respects disabled state on scheduled runs, and supports forced manual checks', async () => {
    const dataDir = createTempDir();
    const listVersions = vi.fn().mockResolvedValue({
      status: 'listed',
      installed: '0.5.0',
      registry: 'https://registry.npmjs.org/',
      versions: [{ version: '0.5.1' }],
    });
    const updateBundle = vi.fn().mockResolvedValue({
      from: '0.5.0',
      to: '0.5.1',
      step: 'install',
      result: { changed: true, application: 'applied' },
    });
    const updater = new BundleAutoUpdater(
      { listVersions, updateBundle },
      { dataDir, currentVersion: '0.5.0', now: () => 1_700_000_000_000 },
    );

    // Defaults: primary bundle is enabled, third-party packages are disabled
    expect(updater.getStatus('better-deepseek-harness').enabled).toBe(true);
    expect(updater.getStatus('dsh-study').enabled).toBe(false);

    // Enabling a third-party package queues it BEFORE better-deepseek-harness
    updater.setEnabled('dsh-study', true);
    expect(updater.listEnabledPackages()).toEqual(['dsh-study', 'better-deepseek-harness']);

    // Disabling better-deepseek-harness skips scheduled checks, while force=true still checks
    updater.setEnabled('better-deepseek-harness', false);
    expect(await updater.checkAndUpdate('better-deepseek-harness')).toEqual({
      status: 'skipped',
      reason: 'Auto-update is disabled',
    });
    expect(listVersions).not.toHaveBeenCalled();

    const forced = await updater.checkAndUpdate('better-deepseek-harness', { force: true });
    expect(forced).toEqual({ status: 'updated', targetVersion: '0.5.1' });
    expect(updater.getStatus('better-deepseek-harness')).toMatchObject({
      enabled: false,
      lastOutcome: 'updated',
      lastUpdatedFrom: '0.5.0',
      lastUpdatedTo: '0.5.1',
    });
  });

  it('records not-updatable status when pluginManager refuses local or git bundles', async () => {
    const dataDir = createTempDir();
    const pm: PluginManagerLike = {
      listVersions: vi.fn().mockResolvedValue({
        status: 'refused',
        problem: 'not-updatable',
        reason: 'better-deepseek-harness is installed from a local file',
      }),
      updateBundle: vi.fn(),
    };
    const updater = new BundleAutoUpdater(pm, { dataDir, currentVersion: '0.5.1' });
    const res = await updater.checkAndUpdate('better-deepseek-harness', { force: true });
    expect(res).toEqual({
      status: 'skipped',
      reason: 'better-deepseek-harness is installed from a local file',
    });
    expect(updater.getStatus('better-deepseek-harness')).toMatchObject({
      lastOutcome: 'not-updatable',
      lastMessage: 'better-deepseek-harness is installed from a local file',
    });
  });

  it('retries transient HMR nesting errors with short backoff without burning the 6h cooldown', async () => {
    vi.useFakeTimers();
    const dataDir = createTempDir();
    let clock = 1_700_000_000_000;
    const listVersions = vi.fn().mockResolvedValue({
      status: 'listed',
      installed: '0.5.4',
      registry: 'https://registry.npmjs.org/',
      versions: [{ version: '0.6.0' }],
    });
    const updateBundle = vi
      .fn()
      .mockRejectedValueOnce(new Error('HMR transactions cannot be nested'))
      .mockResolvedValueOnce({
        from: '0.5.4',
        to: '0.6.0',
        step: 'install',
        result: { changed: true, application: 'applied' },
      });

    expect(isTransientHmrError('HMR transactions cannot be nested')).toBe(true);
    expect(isTransientHmrError('network timeout')).toBe(false);

    const updater = new BundleAutoUpdater(
      { listVersions, updateBundle },
      {
        dataDir,
        currentVersion: '0.5.4',
        retryCooldownMs: 6 * 60 * 60 * 1000,
        transientRetryDelayMs: 5_000,
        now: () => clock,
      },
    );

    const first = await updater.checkAndUpdate();
    expect(first).toEqual({
      status: 'skipped',
      targetVersion: '0.6.0',
      reason: 'HMR transactions cannot be nested',
    });
    expect(updateBundle).toHaveBeenCalledTimes(1);

    // Retry fires after transientRetryDelayMs (well before 6h cooldown) and succeeds
    clock += 5_000;
    await vi.advanceTimersByTimeAsync(5_000);
    expect(updateBundle).toHaveBeenCalledTimes(2);
    expect(updater.getStatus('better-deepseek-harness')).toMatchObject({
      lastOutcome: 'updated',
      lastUpdatedFrom: '0.5.4',
      lastUpdatedTo: '0.6.0',
    });
    updater.dispose();
  });

  it('registers lazily via ctx.inject(["pluginManager"]) and cleans up on dispose', () => {
    vi.useFakeTimers();
    const dataDir = createTempDir();
    const listVersions = vi.fn().mockResolvedValue({ status: 'refused' });
    const updateBundle = vi.fn();
    let disposeHook: (() => void) | undefined;

    const fakeCtx = {
      logger: {},
      inject: vi.fn((deps: string[], callback: (subCtx: any) => void) => {
        expect(deps).toEqual(['pluginManager']);
        callback({
          pluginManager: { listVersions, updateBundle },
          logger: {},
          effect: (fn: () => () => void) => {
            disposeHook = fn();
          },
        });
      }),
    };

    registerAutoUpdater(fakeCtx, { dataDir, currentVersion: '0.4.6' });
    expect(fakeCtx.inject).toHaveBeenCalledTimes(1);

    // Dispose before startup delay fires -> timer is cancelled
    disposeHook?.();
    vi.advanceTimersByTime(60_000);
    expect(listVersions).not.toHaveBeenCalled();
  });
});
