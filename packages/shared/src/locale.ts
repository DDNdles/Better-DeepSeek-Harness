export type DictionaryValue = string | { readonly [key: string]: DictionaryValue };

export function flattenDictionary(
  input: Record<string, DictionaryValue>,
  prefix = '',
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      out[nextKey] = value;
    } else if (value && typeof value === 'object') {
      Object.assign(out, flattenDictionary(value as Record<string, DictionaryValue>, nextKey));
    }
  }
  return out;
}
