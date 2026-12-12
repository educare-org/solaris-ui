import { describe, expect, it } from 'vitest';

import {
  describeIcon,
  isVariantDedicated,
  matchesCatalogQuery,
  SHOWCASE_ICON_CATALOG,
  SHOWCASE_ICON_COUNTS,
  type ShowcaseIconEntry,
} from './icons-catalog';

function findEntry(name: string): ShowcaseIconEntry {
  const entry = SHOWCASE_ICON_CATALOG.find((icon) => icon.name === name);
  if (!entry) throw new Error(`Expected catalog to contain "${name}"`);
  return entry;
}

const heart = (): ShowcaseIconEntry => findEntry('heart');
const bookmark = (): ShowcaseIconEntry => findEntry('bookmark');
const check = (): ShowcaseIconEntry => findEntry('check');

describe('showcase icon catalog baseline', () => {
  it('covers every official concept', () => {
    expect(SHOWCASE_ICON_CATALOG.length).toBe(227);
    expect(SHOWCASE_ICON_COUNTS.total).toBe(227);
  });

  it('derives review counts from the catalog entries', () => {
    const derived = {
      total: SHOWCASE_ICON_CATALOG.length,
      reviewed: SHOWCASE_ICON_CATALOG.filter(
        (entry) => entry.reviewState === 'reviewed',
      ).length,
      legacy: SHOWCASE_ICON_CATALOG.filter(
        (entry) => entry.reviewState === 'legacy',
      ).length,
      unreviewed: SHOWCASE_ICON_CATALOG.filter(
        (entry) => entry.reviewState === 'unreviewed',
      ).length,
      reviewRequired: SHOWCASE_ICON_CATALOG.filter(
        (entry) => entry.reviewState === 'review-required',
      ).length,
    };
    expect(SHOWCASE_ICON_COUNTS).toEqual(derived);
    expect(SHOWCASE_ICON_COUNTS.reviewed).toBe(18);
    expect(SHOWCASE_ICON_COUNTS.legacy).toBe(209);
    expect(SHOWCASE_ICON_COUNTS.unreviewed).toBe(0);
    expect(SHOWCASE_ICON_COUNTS.reviewRequired).toBe(0);
  });

  it('derives variant availability from the catalog entries', () => {
    const dedicatedSolid = SHOWCASE_ICON_CATALOG.filter((entry) =>
      isVariantDedicated(entry, 'solid'),
    ).length;
    const dedicatedDuotone = SHOWCASE_ICON_CATALOG.filter((entry) =>
      isVariantDedicated(entry, 'duotone'),
    ).length;
    expect(dedicatedSolid).toBe(176);
    expect(dedicatedDuotone).toBe(179);
    for (const entry of SHOWCASE_ICON_CATALOG) {
      expect(entry.availability.outline).toBe('dedicated');
    }
  });
});

describe('showcase icon catalog search', () => {
  it('matches heart trilingually regardless of locale', () => {
    expect(matchesCatalogQuery(heart(), 'heart')).toBe(true);
    expect(matchesCatalogQuery(heart(), 'coração')).toBe(true);
    expect(matchesCatalogQuery(heart(), 'corazón')).toBe(true);
  });

  it('matches heart ignoring case and accents', () => {
    expect(matchesCatalogQuery(heart(), 'CORAÇÃO')).toBe(true);
    expect(matchesCatalogQuery(heart(), 'coracao')).toBe(true);
    expect(matchesCatalogQuery(heart(), 'Corazón')).toBe(true);
    expect(matchesCatalogQuery(heart(), 'corazon')).toBe(true);
  });

  it('matches heart by partial terms', () => {
    expect(matchesCatalogQuery(heart(), 'cora')).toBe(true);
    expect(matchesCatalogQuery(heart(), 'hear')).toBe(true);
  });

  it('matches heart by alias and keyword synonyms', () => {
    expect(matchesCatalogQuery(heart(), 'like')).toBe(true);
    expect(matchesCatalogQuery(heart(), 'favorite')).toBe(true);
    expect(matchesCatalogQuery(heart(), 'amor')).toBe(true);
  });

  it('matches bookmark by keyword synonyms', () => {
    expect(matchesCatalogQuery(bookmark(), 'save')).toBe(true);
    expect(matchesCatalogQuery(bookmark(), 'salvar')).toBe(true);
    expect(matchesCatalogQuery(bookmark(), 'mark')).toBe(true);
  });

  it('requires every term to match (multi-term AND)', () => {
    expect(matchesCatalogQuery(heart(), 'heart amor')).toBe(true);
    expect(matchesCatalogQuery(heart(), 'heart truck')).toBe(false);
    expect(matchesCatalogQuery(bookmark(), 'save favorite')).toBe(true);
    expect(matchesCatalogQuery(bookmark(), 'save truck')).toBe(false);
  });

  it('returns every entry for an empty query', () => {
    for (const entry of SHOWCASE_ICON_CATALOG) {
      expect(matchesCatalogQuery(entry, '')).toBe(true);
      expect(matchesCatalogQuery(entry, '   ')).toBe(true);
    }
  });

  it('rejects unrelated queries', () => {
    expect(matchesCatalogQuery(heart(), 'truck')).toBe(false);
    expect(matchesCatalogQuery(bookmark(), 'truck')).toBe(false);
  });
});

describe('showcase icon catalog availability', () => {
  it('marks reviewed heart artwork as dedicated in every variant', () => {
    const entry = heart();
    expect(entry.reviewState).toBe('reviewed');
    expect(isVariantDedicated(entry, 'outline')).toBe(true);
    expect(isVariantDedicated(entry, 'solid')).toBe(true);
    expect(isVariantDedicated(entry, 'duotone')).toBe(true);
  });

  it('marks legacy bookmark without solid or duotone artwork', () => {
    const entry = bookmark();
    expect(entry.reviewState).toBe('legacy');
    expect(isVariantDedicated(entry, 'outline')).toBe(true);
    expect(isVariantDedicated(entry, 'solid')).toBe(false);
    expect(isVariantDedicated(entry, 'duotone')).toBe(false);
  });

  it('marks check without solid artwork', () => {
    const entry = check();
    expect(isVariantDedicated(entry, 'outline')).toBe(true);
    expect(isVariantDedicated(entry, 'solid')).toBe(false);
  });
});

describe('showcase icon catalog descriptions', () => {
  it('returns the heart description per locale', () => {
    const entry = heart();
    expect(describeIcon(entry, 'en-US')).toContain('Symmetric heart');
    expect(describeIcon(entry, 'pt-BR')).toContain('Coração');
    expect(describeIcon(entry, 'es-419')).toContain('Corazón');
  });

  it('falls back by language prefix before defaulting to en-US', () => {
    const entry = heart();
    expect(describeIcon(entry, 'pt-PT')).toBe(entry.description['pt-BR']);
    expect(describeIcon(entry, 'es-MX')).toBe(entry.description['es-419']);
    expect(describeIcon(entry, 'fr-FR')).toBe(entry.description['en-US']);
    expect(describeIcon(entry, 'xx')).toBe(entry.description['en-US']);
  });
});

describe('showcase icon catalog payload', () => {
  it('exposes no render geometry, only discovery metadata', () => {
    for (const entry of SHOWCASE_ICON_CATALOG) {
      expect(Object.keys(entry).sort()).toEqual([
        'approvedVariants',
        'availability',
        'description',
        'name',
        'reviewState',
        'searchTokens',
      ]);
      expect(entry).not.toHaveProperty('nodes');
      expect(entry).not.toHaveProperty('geometry');
      expect(entry).not.toHaveProperty('artworks');
      expect(entry).not.toHaveProperty('viewBox');
      expect(Object.keys(entry.availability).sort()).toEqual([
        'duotone',
        'outline',
        'solid',
      ]);
    }
  });

  it('freezes entries against external mutation', () => {
    for (const entry of SHOWCASE_ICON_CATALOG) {
      expect(Object.isFrozen(entry)).toBe(true);
      expect(Object.isFrozen(entry.availability)).toBe(true);
      expect(Object.isFrozen(entry.description)).toBe(true);
      expect(Object.isFrozen(entry.approvedVariants)).toBe(true);
      expect(Object.isFrozen(entry.searchTokens)).toBe(true);
    }
  });
});
