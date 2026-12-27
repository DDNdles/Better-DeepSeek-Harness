type ModelCatalogResult =
  | {
      readonly ok: true;
      readonly value: {
        readonly groups: readonly unknown[];
        readonly auxiliarySlots?: readonly unknown[];
      };
    }
  | { readonly ok: false };

interface ModelsRemote {
  catalog?(): Promise<ModelCatalogResult>;
}

export async function loadModelCatalog(ctx: {
  get(name: 'remote.models'): ModelsRemote | undefined;
}): Promise<ModelCatalogResult> {
  try {
    return (await ctx.get('remote.models')?.catalog?.()) ?? { ok: false };
  } catch {
    return { ok: false };
  }
}
