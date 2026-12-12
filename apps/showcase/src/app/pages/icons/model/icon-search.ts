export interface IconSearchEntry {
  name: string;
  keywords: string[];
  aliases: string[];
}

export function normalizeIconText(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function matchesIconQuery(
  entry: IconSearchEntry,
  query: string,
): boolean {
  const q = normalizeIconText(query).trim();
  if (!q) return true;
  const parts = q.split(/\s+/).filter((part) => part.length > 0);
  if (parts.length === 0) return true;
  const haystack = [entry.name, ...entry.keywords, ...entry.aliases];
  const normalizedHaystack = haystack.map((term) => normalizeIconText(term));
  return parts.every((part) =>
    normalizedHaystack.some((term) => term.includes(part)),
  );
}
