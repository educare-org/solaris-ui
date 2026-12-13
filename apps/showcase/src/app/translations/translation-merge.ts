function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function deepMergeTranslations(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> {
  for (const [key, value] of Object.entries(source)) {
    const current = target[key];
    if (isRecord(value) && current !== undefined && isRecord(current)) {
      target[key] = deepMergeTranslations({ ...current }, value);
    } else {
      target[key] = value;
    }
  }
  return target;
}

function flattenTranslations(
  tree: unknown,
  prefix = '',
  out: Record<string, string> = {},
): Record<string, string> {
  if (typeof tree === 'string') {
    out[prefix] = tree;
    return out;
  }
  if (isRecord(tree)) {
    for (const [key, value] of Object.entries(tree)) {
      flattenTranslations(value, prefix ? `${prefix}.${key}` : key, out);
    }
  }
  return out;
}

export function buildShowcaseLocaleDictionary(
  modules: readonly unknown[],
  locale: string,
): Record<string, string> {
  const trees: unknown[] = [];
  for (const module of modules) {
    if (!isRecord(module)) {
      continue;
    }
    const tree = module[locale];
    if (isRecord(tree)) {
      trees.push(tree);
    }
  }
  return mergeShowcaseLocaleDictionaries(trees);
}

export function mergeShowcaseLocaleDictionaries(
  trees: readonly unknown[],
): Record<string, string> {
  let merged: Record<string, unknown> = {};
  for (const tree of trees) {
    if (isRecord(tree)) {
      merged = deepMergeTranslations(merged, tree);
    }
  }
  return flattenTranslations(merged);
}
