/**
 * English is the source dictionary. Arabic, Sorani and Badini may omit keys (or leave them empty):
 * a missing key renders the English string until the owner's translation review lands.
 */
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends string ? string : DeepPartial<T[K]> };

type Tree = { [key: string]: string | Tree };

/** Copy of `base` with every non-empty string from `overlay` laid over it. Never mutates its inputs. */
export function mergeDictionary<T extends object>(base: T, overlay: DeepPartial<T> | undefined): T {
  const out: Tree = {};
  const b = base as unknown as Tree;
  const o = (overlay ?? {}) as unknown as Tree;
  for (const [key, value] of Object.entries(b)) {
    const over = o[key];
    if (typeof value === "string") out[key] = typeof over === "string" && over !== "" ? over : value;
    else out[key] = mergeDictionary(value, over && typeof over === "object" ? over : undefined);
  }
  return out as unknown as T;
}

function walk(node: Tree, prefix: string, visit: (key: string, value: string) => void) {
  for (const [k, v] of Object.entries(node)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") visit(key, v);
    else walk(v, key, visit);
  }
}

/** Dotted keys English has that the translation lacks or leaves empty. */
export function awaitingTranslation(en: object, translation: object): string[] {
  const have = new Map<string, string>();
  walk(translation as Tree, "", (k, v) => have.set(k, v));
  const missing: string[] = [];
  walk(en as Tree, "", (k) => {
    if (!have.get(k)) missing.push(k);
  });
  return missing;
}

/** Dotted keys a translation has that English lacks (typos, or strings added without English first). */
export function unknownKeys(en: object, translation: object): string[] {
  const known = new Set<string>();
  walk(en as Tree, "", (k) => known.add(k));
  const extra: string[] = [];
  walk(translation as Tree, "", (k) => {
    if (!known.has(k)) extra.push(k);
  });
  return extra;
}
