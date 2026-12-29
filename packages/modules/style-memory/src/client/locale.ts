export type NestedDictionary = {
  [key: string]: string | NestedDictionary;
};

export function flattenDictionary(input: NestedDictionary, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    const next = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      out[next] = value;
    } else if (value && typeof value === 'object') {
      Object.assign(out, flattenDictionary(value, next));
    }
  }
  return out;
}
