import { describe, expect, it, vi } from 'vitest';
import { loadModelCatalog } from '../src/client/model-catalog.js';

describe('loadModelCatalog', () => {
  it('reads the optional models remote through Cordis get()', async () => {
    const catalog = vi.fn(async () => ({
      ok: true as const,
      value: { groups: [{ id: 'deepseek-account', models: [] }] },
    }));

    const get = vi.fn(() => ({ catalog }));
    const result = await loadModelCatalog({ get });

    expect(result.ok).toBe(true);
    expect(get).toHaveBeenCalledWith('remote.models');
    expect(catalog).toHaveBeenCalledOnce();
  });

  it('treats an unavailable optional remote as an empty catalog', async () => {
    const result = await loadModelCatalog({
      get: vi.fn(() => undefined),
    });

    expect(result).toEqual({ ok: false });
  });

  it('does not abort the settings page when catalog discovery fails', async () => {
    const result = await loadModelCatalog({
      get: vi.fn(() => ({
        catalog: vi.fn(async () => {
          throw new Error('models remote unavailable');
        }),
      })),
    });

    expect(result).toEqual({ ok: false });
  });
});
