import type { SolarisIconVariant } from '@solaris-ui/angular';

// Exception: catalog-tooling — Showcase icon catalog is authorized catalog
// Exception: catalog-tooling — tooling consuming official discovery data
// Exception: catalog-tooling — (metadata, search, variants, review); discovery
// Exception: catalog-tooling — JSONs never enter the render path.
/* eslint-disable @nx/enforce-module-boundaries */
import metadataJson from '../../../../../../../packages/icons/src/generated/solaris-icons.metadata.json';
import searchEnJson from '../../../../../../../packages/icons/src/generated/solaris-icons.search.en-US.json';
import searchPtJson from '../../../../../../../packages/icons/src/generated/solaris-icons.search.pt-BR.json';
import searchEsJson from '../../../../../../../packages/icons/src/generated/solaris-icons.search.es-419.json';
import variantsJson from '../../../../../../../packages/icons/src/generated/solaris-icons.variants.json';
import reviewJson from '../../../../../../../packages/icons/src/generated/solaris-icons.review.json';
/* eslint-enable @nx/enforce-module-boundaries */

import { normalizeIconText } from './icon-search';

export type ShowcaseIconLocale = 'en-US' | 'pt-BR' | 'es-419';

export type ShowcaseIconReviewState =
  | 'reviewed'
  | 'legacy'
  | 'unreviewed'
  | 'review-required';

export type ShowcaseIconReviewFilter = 'all' | ShowcaseIconReviewState;

export type ShowcaseIconAvailabilityFilter = 'all' | 'dedicated-only';

export interface ShowcaseIconEntry {
  readonly name: string;
  readonly availability: {
    readonly outline: 'dedicated';
    readonly solid: 'dedicated' | 'absent';
    readonly duotone: 'dedicated' | 'absent';
  };
  readonly reviewState: ShowcaseIconReviewState;
  readonly approvedVariants: readonly SolarisIconVariant[];
  readonly description: Record<ShowcaseIconLocale, string>;
  readonly searchTokens: readonly string[];
}

interface MetadataJsonIcon {
  readonly name: string;
  readonly description: Record<ShowcaseIconLocale, string>;
}

interface SearchJsonIcon {
  readonly name: string;
  readonly normalized: readonly string[];
}

interface VariantsJsonIcon {
  readonly name: string;
  readonly availability: ShowcaseIconEntry['availability'];
}

interface ReviewJsonIcon {
  readonly name: string;
  readonly state: ShowcaseIconReviewState;
  readonly approvedVariants: readonly SolarisIconVariant[];
}

function asIconArray<T>(value: unknown): readonly T[] {
  if (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray((value as { icons?: unknown }).icons)
  ) {
    return (value as { icons: readonly T[] }).icons;
  }
  return [];
}

function buildSearchTokensByName(): ReadonlyMap<string, readonly string[]> {
  const byName = new Map<string, Set<string>>();
  const sources: readonly SearchJsonIcon[] = [
    ...asIconArray<SearchJsonIcon>(searchEnJson),
    ...asIconArray<SearchJsonIcon>(searchPtJson),
    ...asIconArray<SearchJsonIcon>(searchEsJson),
  ];
  for (const entry of sources) {
    let tokens = byName.get(entry.name);
    if (!tokens) {
      tokens = new Set<string>();
      byName.set(entry.name, tokens);
    }
    tokens.add(entry.name.toLowerCase());
    for (const token of entry.normalized ?? []) {
      if (typeof token === 'string' && token.length > 0) tokens.add(token);
    }
  }
  const frozen = new Map<string, readonly string[]>();
  for (const [name, tokens] of byName)
    frozen.set(name, Object.freeze([...tokens]));
  return frozen;
}

function buildCatalog(): readonly ShowcaseIconEntry[] {
  const metadataByName = new Map<string, MetadataJsonIcon>();
  for (const entry of asIconArray<MetadataJsonIcon>(metadataJson)) {
    metadataByName.set(entry.name, entry);
  }
  const variantsByName = new Map<string, VariantsJsonIcon['availability']>();
  for (const entry of asIconArray<VariantsJsonIcon>(variantsJson)) {
    variantsByName.set(entry.name, entry.availability);
  }
  const reviewByName = new Map<string, ReviewJsonIcon>();
  for (const entry of asIconArray<ReviewJsonIcon>(reviewJson)) {
    reviewByName.set(entry.name, entry);
  }
  const searchTokensByName = buildSearchTokensByName();
  const names = new Set<string>([
    ...metadataByName.keys(),
    ...variantsByName.keys(),
    ...reviewByName.keys(),
    ...searchTokensByName.keys(),
  ]);
  const catalog: ShowcaseIconEntry[] = [];
  for (const name of [...names].sort((a, b) => a.localeCompare(b))) {
    const metadata = metadataByName.get(name);
    const availability = variantsByName.get(name);
    const review = reviewByName.get(name);
    if (!metadata || !availability || !review) continue;
    catalog.push(
      Object.freeze({
        name,
        availability: Object.freeze({ ...availability }),
        reviewState: review.state,
        approvedVariants: Object.freeze([...review.approvedVariants]),
        description: Object.freeze({ ...metadata.description }),
        searchTokens: searchTokensByName.get(name) ?? Object.freeze([name]),
      }),
    );
  }
  return Object.freeze(catalog);
}

export const SHOWCASE_ICON_CATALOG: readonly ShowcaseIconEntry[] =
  buildCatalog();

export interface ShowcaseIconCounts {
  readonly total: number;
  readonly reviewed: number;
  readonly legacy: number;
  readonly unreviewed: number;
  readonly reviewRequired: number;
}

function countBy(
  catalog: readonly ShowcaseIconEntry[],
  state: ShowcaseIconReviewState,
): number {
  let count = 0;
  for (const entry of catalog) {
    if (entry.reviewState === state) count += 1;
  }
  return count;
}

export const SHOWCASE_ICON_COUNTS: ShowcaseIconCounts = Object.freeze({
  total: SHOWCASE_ICON_CATALOG.length,
  reviewed: countBy(SHOWCASE_ICON_CATALOG, 'reviewed'),
  legacy: countBy(SHOWCASE_ICON_CATALOG, 'legacy'),
  unreviewed: countBy(SHOWCASE_ICON_CATALOG, 'unreviewed'),
  reviewRequired: countBy(SHOWCASE_ICON_CATALOG, 'review-required'),
});

export function normalizeCatalogQuery(value: string): string {
  return normalizeIconText(value);
}

export function matchesCatalogQuery(
  entry: ShowcaseIconEntry,
  query: string,
): boolean {
  const normalized = normalizeIconText(query).trim();
  if (normalized === '') return true;
  const parts = normalized.split(/\s+/).filter((part) => part.length > 0);
  if (parts.length === 0) return true;
  return parts.every((part) =>
    entry.searchTokens.some((token) => token.includes(part)),
  );
}

export function isVariantDedicated(
  entry: ShowcaseIconEntry,
  variant: SolarisIconVariant,
): boolean {
  return entry.availability[variant] === 'dedicated';
}

export function describeIcon(entry: ShowcaseIconEntry, locale: string): string {
  if (locale === 'pt-BR' || locale === 'es-419' || locale === 'en-US') {
    return entry.description[locale];
  }
  if (locale.toLowerCase().startsWith('pt')) return entry.description['pt-BR'];
  if (locale.toLowerCase().startsWith('es')) return entry.description['es-419'];
  return entry.description['en-US'];
}
