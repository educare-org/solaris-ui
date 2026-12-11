import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  buildIndependentArtifacts,
  buildNormalizedTokens,
  normalizeToken,
} from '../icon-artifacts.mjs';
import { compileCollection } from '../icon-compiler.mjs';
import { IDENTITY_ALGORITHM } from '../icon-identity.mjs';
import {
  buildReviewSnapshot,
  loadReviewRegistry,
  registryPathForCollection,
} from '../icon-review.mjs';

const COLLECTION_DIR = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'collection',
);
const GENERATED_DIR = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'generated',
);

const EXPECTED_FILES = [
  'solaris-icons.compiled.json',
  'solaris-icons.variants.json',
  'solaris-icons.metadata.json',
  'solaris-icons.search.en-US.json',
  'solaris-icons.search.pt-BR.json',
  'solaris-icons.search.es-419.json',
  'solaris-icons.review.json',
  'solaris-icons.manifest.json',
];

/**
 * The review snapshot is build input like the compiled concepts: the
 * registry is versioned source, and the review artifact derives from it.
 *
 * @param {readonly import('../../../packages/icons/src/model/index.js').SolarisIconConcept[]} concepts
 * @returns {{ algorithm: string, entries: import('../icon-review.mjs').ConceptSnapshot[] }}
 */
function reviewSnapshotFor(concepts) {
  return {
    algorithm: IDENTITY_ALGORITHM,
    entries: buildReviewSnapshot(
      concepts,
      loadReviewRegistry(registryPathForCollection(COLLECTION_DIR)),
    ),
  };
}

describe('independent artifacts', () => {
  it('emits the versioned files with deterministic content', () => {
    const { concepts, stats } = compileCollection(COLLECTION_DIR);
    const review = reviewSnapshotFor(concepts);
    const files = buildIndependentArtifacts(concepts, stats, review);
    expect([...files.keys()].sort()).toEqual(
      EXPECTED_FILES.map(
        (file) => `packages/icons/src/generated/${file}`,
      ).sort(),
    );
    const second = buildIndependentArtifacts(concepts, stats, review);
    expect([...second.values()]).toEqual([...files.values()]);
    for (const [relativePath, content] of files) {
      expect(content.endsWith('\n')).toBe(true);
      const disk = fs.readFileSync(
        path.join(process.cwd(), relativePath),
        'utf-8',
      );
      expect(disk).toBe(content);
      const parsed = JSON.parse(content);
      expect(parsed.version).toBe(1);
    }
  });

  it('covers definitions, availability, and semantics provenance', () => {
    const { concepts, stats } = compileCollection(COLLECTION_DIR);
    const files = buildIndependentArtifacts(concepts, stats);
    const compiled = JSON.parse(
      /** @type {string} */ (
        files.get('packages/icons/src/generated/solaris-icons.compiled.json')
      ),
    );
    expect(compiled.icons).toHaveLength(227);
    expect(stats.dedicatedArtworks).toBe(582);
    let dedicated = 0;
    const authoredDuotone = new Set([
      'calendar',
      'download',
      'file-text',
      'folder',
      'heart',
      'home',
      'lock',
      'notification',
      'search',
      'security',
      'settings',
      'trash',
      'user',
    ]);
    for (const icon of compiled.icons) {
      expect(icon.availability.outline).toBe('dedicated');
      for (const variant of ['solid', 'duotone']) {
        expect(['dedicated', 'synthetic', 'absent']).toContain(
          icon.availability[variant],
        );
      }
      for (const [variant, artwork] of Object.entries(icon.artworks)) {
        dedicated += 1;
        if (variant === 'duotone' && authoredDuotone.has(icon.name)) {
          expect(/** @type {any} */ (artwork).semanticsProvenance).toBe(
            'authored',
          );
        } else {
          expect(/** @type {any} */ (artwork).semanticsProvenance).toBe(
            'legacy-unconfirmed',
          );
        }
      }
    }
    expect(dedicated).toBe(582);
    const byName = new Map(
      compiled.icons.map(/** @param {any} icon */ (icon) => [icon.name, icon]),
    );
    expect(byName.get('bookmark').availability).toEqual({
      outline: 'dedicated',
      solid: 'synthetic',
      duotone: 'synthetic',
    });
    expect(byName.get('contrast').availability).toEqual({
      outline: 'dedicated',
      solid: 'synthetic',
      duotone: 'dedicated',
    });
    expect(byName.get('google').availability).toEqual({
      outline: 'dedicated',
      solid: 'absent',
      duotone: 'absent',
    });
  });

  it('keeps the lightweight variant manifest consistent with the compiler', () => {
    const { concepts, stats } = compileCollection(COLLECTION_DIR);
    const files = buildIndependentArtifacts(concepts, stats);
    const variants = JSON.parse(
      /** @type {string} */ (
        files.get('packages/icons/src/generated/solaris-icons.variants.json')
      ),
    );
    expect(variants.icons).toHaveLength(227);
    const byName = new Map(
      variants.icons.map(/** @param {any} icon */ (icon) => [icon.name, icon]),
    );
    expect(byName.get('bookmark').effectiveVariants).toEqual([
      'outline',
      'solid',
      'duotone',
    ]);
    expect(byName.get('check').effectiveVariants).toEqual(['outline']);
    expect(byName.get('google').effectiveVariants).toEqual(['outline']);
    for (const icon of variants.icons) {
      const compiled = concepts.find((concept) => concept.name === icon.name);
      expect(icon.availability).toEqual({ ...compiled?.availability });
    }
  });

  it('preserves trilingual metadata verbatim', () => {
    const { concepts, stats } = compileCollection(COLLECTION_DIR);
    const files = buildIndependentArtifacts(concepts, stats);
    const metadata = JSON.parse(
      /** @type {string} */ (
        files.get('packages/icons/src/generated/solaris-icons.metadata.json')
      ),
    );
    expect(metadata.icons).toHaveLength(227);
    for (const icon of metadata.icons) {
      for (const locale of ['en-US', 'pt-BR', 'es-419']) {
        expect(typeof icon.description[locale]).toBe('string');
        expect(icon.description[locale].length).toBeGreaterThan(0);
        expect(Array.isArray(icon.keywords[locale])).toBe(true);
        expect(icon.keywords[locale].length).toBeGreaterThan(0);
      }
      expect(typeof icon.provenance).toBe('string');
      expect(typeof icon.legacy.class).toBe('string');
      expect(typeof icon.legacy.viewBox).toBe('string');
    }
    const analytics = metadata.icons.find(
      /** @param {any} icon */ (icon) => icon.name === 'analytics',
    );
    expect(analytics.description['pt-BR']).toContain('Gráfico');
    expect(analytics.keywords['pt-BR']).toContain('gráfico');
  });

  it('generates per-locale search data with display and normalized forms', () => {
    const { concepts, stats } = compileCollection(COLLECTION_DIR);
    const files = buildIndependentArtifacts(concepts, stats);
    for (const locale of ['en-US', 'pt-BR', 'es-419']) {
      const search = JSON.parse(
        /** @type {string} */ (
          files.get(
            `packages/icons/src/generated/solaris-icons.search.${locale}.json`,
          )
        ),
      );
      expect(search.locale).toBe(locale);
      expect(search.icons).toHaveLength(227);
      for (const entry of search.icons) {
        expect(typeof entry.description).toBe('string');
        expect(Array.isArray(entry.keywords)).toBe(true);
        expect(Array.isArray(entry.normalized)).toBe(true);
        expect(entry.normalized).toContain(normalizeToken(entry.name));
        for (const token of entry.normalized) {
          expect(token).toBe(normalizeToken(token));
        }
      }
    }
    const analytics = concepts.find((concept) => concept.name === 'analytics');
    expect(analytics).toBeDefined();
    if (!analytics) return;
    expect(buildNormalizedTokens(analytics, 'pt-BR')).toContain('grafico');
    expect(buildNormalizedTokens(analytics, 'pt-BR')).toContain('analytics');
    const searchPt = JSON.parse(
      /** @type {string} */ (
        files.get(
          'packages/icons/src/generated/solaris-icons.search.pt-BR.json',
        )
      ),
    );
    const entry = searchPt.icons.find(
      /** @param {any} icon */ (icon) => icon.name === 'analytics',
    );
    expect(entry.description).toContain('Gráfico');
    expect(entry.keywords).toContain('gráfico');
    expect(entry.normalized).toContain('grafico');
  });

  it('proves integrity through the manifest hashes', () => {
    const { concepts, stats } = compileCollection(COLLECTION_DIR);
    const files = buildIndependentArtifacts(concepts, stats);
    const manifest = JSON.parse(
      /** @type {string} */ (
        files.get('packages/icons/src/generated/solaris-icons.manifest.json')
      ),
    );
    expect(manifest.concepts).toBe(227);
    expect(manifest.dedicatedArtworks).toBe(582);
    expect(manifest.syntheticSolid).toBe(2);
    expect(manifest.syntheticDuotone).toBe(1);
    expect(manifest.files).toHaveLength(6);
    for (const record of manifest.files) {
      const content = files.get(record.path);
      expect(content).toBeDefined();
      expect(record.bytes).toBe(
        Buffer.byteLength(/** @type {string} */ (content), 'utf-8'),
      );
      expect(record.sha256).toBe(
        createHash('sha256')
          .update(/** @type {string} */ (content), 'utf-8')
          .digest('hex'),
      );
      const disk = fs.readFileSync(
        path.join(process.cwd(), record.path),
        'utf-8',
      );
      expect(disk).toBe(content);
    }
  });

  it('keeps generated JSON free of timestamps', () => {
    const { concepts, stats } = compileCollection(COLLECTION_DIR);
    const files = buildIndependentArtifacts(concepts, stats);
    for (const content of files.values()) {
      expect(content).not.toMatch(/generatedAt/i);
    }
    expect(
      fs.existsSync(path.join(GENERATED_DIR, 'solaris-icons.manifest.json')),
    ).toBe(true);
  });
});
