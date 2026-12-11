import { createHash } from 'node:crypto';

import { LOCALES } from './icon-source.mjs';

/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconConcept} IconConcept
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconLocale} IconLocale
 */

export const INDEPENDENT_ARTIFACT_VERSION = 1;

export const INDEPENDENT_GENERATOR = 'tools/icons/build-icons.mjs';

/**
 * Normalizes one free-text value into a search token: lowercase, strip
 * diacritics, keep ASCII alphanumerics. Display texts stay verbatim on the
 * entry; only the `normalized` array uses this form.
 *
 * @param {string} value
 * @returns {string}
 */
export function normalizeToken(value) {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Splits normalized text into tokens on non-alphanumeric boundaries.
 *
 * @param {string} value
 * @returns {string[]}
 */
function splitTokens(value) {
  return normalizeToken(value)
    .split(/[^a-z0-9]+/g)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}

/**
 * Builds the normalized token list for one concept in one locale.
 * Relevance order is preserved (identifier, aliases, keywords, categories,
 * description); duplicates collapse to the first occurrence. No ranking,
 * fuzzy matching, or engine behavior is encoded here.
 *
 * @param {IconConcept} concept
 * @param {IconLocale} locale
 * @returns {string[]}
 */
export function buildNormalizedTokens(concept, locale) {
  /** @type {string[]} */
  const candidates = [];
  candidates.push(normalizeToken(concept.name));
  for (const token of concept.name.split('-')) {
    const normalized = normalizeToken(token);
    if (normalized.length > 0) candidates.push(normalized);
  }
  for (const alias of concept.metadata.aliases ?? []) {
    candidates.push(normalizeToken(alias));
    for (const token of splitTokens(alias)) candidates.push(token);
  }
  for (const keyword of concept.metadata.keywords[locale] ?? []) {
    candidates.push(normalizeToken(keyword));
    for (const token of splitTokens(keyword)) candidates.push(token);
  }
  for (const category of concept.metadata.categories ?? []) {
    candidates.push(normalizeToken(category));
    for (const token of splitTokens(category)) candidates.push(token);
  }
  const description = concept.metadata.description[locale];
  if (typeof description === 'string') {
    for (const token of splitTokens(description)) candidates.push(token);
  }
  const seen = new Set();
  /** @type {string[]} */
  const normalized = [];
  for (const token of candidates) {
    const cleaned = token.trim();
    if (cleaned.length === 0 || seen.has(cleaned)) continue;
    seen.add(cleaned);
    normalized.push(cleaned);
  }
  return normalized;
}

/**
 * @param {IconConcept} concept
 * @param {IconLocale} locale
 * @returns {Record<string, unknown>}
 */
export function projectSearchEntry(concept, locale) {
  return {
    name: concept.name,
    aliases: [...(concept.metadata.aliases ?? [])],
    categories: [...concept.metadata.categories],
    description: concept.metadata.description[locale],
    keywords: [...concept.metadata.keywords[locale]],
    normalized: buildNormalizedTokens(concept, locale),
  };
}

/**
 * Full compiled geometry artifact: definitions plus availability and
 * semantics provenance. Metadata texts live in the metadata artifact and
 * are referenced by name, never duplicated here.
 *
 * @param {readonly IconConcept[]} concepts
 * @returns {Record<string, unknown>}
 */
export function buildCompiledArtifact(concepts) {
  return {
    version: INDEPENDENT_ARTIFACT_VERSION,
    generator: INDEPENDENT_GENERATOR,
    icons: concepts.map((concept) => ({
      name: concept.name,
      availability: { ...concept.availability },
      artworks: Object.fromEntries(
        Object.entries(concept.artworks).map(([variant, artwork]) => [
          variant,
          artwork === undefined
            ? undefined
            : {
                viewBox: artwork.viewBox,
                rootPresentation: { ...artwork.rootPresentation },
                semanticsProvenance: artwork.semanticsProvenance,
                nodes: artwork.nodes,
              },
        ]),
      ),
    })),
  };
}

/**
 * Lightweight identifier and variant manifest for consumers that do not
 * need geometry. Availability distinguishes `dedicated`, `synthetic`, and
 * `absent`; runtime fallbacks are resolution behavior and never appear
 * here.
 *
 * @param {readonly IconConcept[]} concepts
 * @returns {Record<string, unknown>}
 */
export function buildVariantsArtifact(concepts) {
  return {
    version: INDEPENDENT_ARTIFACT_VERSION,
    generator: INDEPENDENT_GENERATOR,
    icons: concepts.map((concept) => {
      /** @type {string[]} */
      const effective = ['outline'];
      for (const variant of ['solid', 'duotone']) {
        if (
          concept.availability[/** @type {'solid' | 'duotone'} */ (variant)] !==
          'absent'
        ) {
          effective.push(variant);
        }
      }
      return {
        name: concept.name,
        availability: { ...concept.availability },
        effectiveVariants: effective,
      };
    }),
  };
}

/**
 * Trilingual metadata artifact: verbatim display texts plus the closed
 * legacy record. Search derivation consumes this shape; no search engine
 * is included.
 *
 * @param {readonly IconConcept[]} concepts
 * @returns {Record<string, unknown>}
 */
export function buildMetadataArtifact(concepts) {
  return {
    version: INDEPENDENT_ARTIFACT_VERSION,
    generator: INDEPENDENT_GENERATOR,
    icons: concepts.map((concept) => ({
      name: concept.name,
      categories: [...concept.metadata.categories],
      description: { ...concept.metadata.description },
      keywords: {
        'en-US': [...concept.metadata.keywords['en-US']],
        'pt-BR': [...concept.metadata.keywords['pt-BR']],
        'es-419': [...concept.metadata.keywords['es-419']],
      },
      provenance: concept.metadata.provenance,
      ...(concept.metadata.aliases === undefined
        ? {}
        : { aliases: [...concept.metadata.aliases] }),
      ...(concept.metadata.artworkNotes === undefined
        ? {}
        : { artworkNotes: concept.metadata.artworkNotes }),
      ...(concept.metadata.deprecated === undefined
        ? {}
        : { deprecated: concept.metadata.deprecated }),
      ...(concept.metadata.replacement === undefined
        ? {}
        : { replacement: concept.metadata.replacement }),
      legacy: {
        class: concept.metadata.legacy.class,
        viewBox: concept.metadata.legacy.viewBox,
        availableVariants: [...concept.metadata.legacy.availableVariants],
        keywords: [...concept.metadata.legacy.keywords],
      },
    })),
  };
}

/**
 * Per-locale search data: verbatim display texts plus normalized tokens.
 *
 * @param {readonly IconConcept[]} concepts
 * @param {IconLocale} locale
 * @returns {Record<string, unknown>}
 */
export function buildSearchArtifact(concepts, locale) {
  return {
    version: INDEPENDENT_ARTIFACT_VERSION,
    generator: INDEPENDENT_GENERATOR,
    locale,
    icons: concepts.map((concept) => projectSearchEntry(concept, locale)),
  };
}

/**
 * Deterministic serialization: 2-space JSON plus trailing newline, no
 * timestamps, stable key insertion order, concepts in filename order.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function serializeArtifact(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/**
 * @param {string} content
 * @returns {{ sha256: string, bytes: number }}
 */
export function digestContent(content) {
  return {
    sha256: createHash('sha256').update(content, 'utf-8').digest('hex'),
    bytes: Buffer.byteLength(content, 'utf-8'),
  };
}

/**
 * Derived review-state artifact for future consumers: one entry per
 * compiled concept with its review state, approved variants, and
 * per-variant artwork availability, art identity, and approval flag.
 * Synthetic and absent variants carry no identity and are never approved.
 * Review data never enters the Angular bundle.
 *
 * @param {Array<{ name: string, state: string, approvedVariants: readonly string[], variants: Record<string, { artwork: 'dedicated' | 'synthetic' | 'absent', identity?: string, approved: boolean }> }>} entries
 * @param {string} algorithm
 * @returns {string}
 */
export function buildReviewArtifact(entries, algorithm) {
  return serializeArtifact({
    version: INDEPENDENT_ARTIFACT_VERSION,
    generator: INDEPENDENT_GENERATOR,
    algorithm,
    icons: entries.map((entry) => ({
      name: entry.name,
      state: entry.state,
      approvedVariants: [...entry.approvedVariants],
      variants: Object.fromEntries(
        Object.entries(entry.variants).map(([variant, info]) => [
          variant,
          info.identity === undefined
            ? { artwork: info.artwork, approved: info.approved }
            : {
                artwork: info.artwork,
                identity: info.identity,
                approved: info.approved,
              },
        ]),
      ),
    })),
  });
}

/**
 * Builds every independent artifact content addressed by repository-relative
 * output path. Callers hash the serialized contents into the manifest, so
 * the manifest is built last and covers every other file. The review
 * artifact is included only when a review snapshot is provided.
 *
 * @param {readonly IconConcept[]} concepts
 * @param {{ concepts: number, dedicatedArtworks: number, syntheticSolid: number, syntheticDuotone: number, internEntries: number, internHits: number }} stats
 * @param {{ algorithm: string, entries: Array<{ name: string, state: string, approvedVariants: readonly string[], variants: Record<string, { artwork: 'dedicated' | 'synthetic' | 'absent', identity?: string, approved: boolean }> }> }} [review]
 * @returns {Map<string, string>}
 */
export function buildIndependentArtifacts(concepts, stats, review) {
  /** @type {Map<string, string>} */
  const files = new Map();
  const base = 'packages/icons/src/generated';
  files.set(
    `${base}/solaris-icons.compiled.json`,
    serializeArtifact(buildCompiledArtifact(concepts)),
  );
  files.set(
    `${base}/solaris-icons.variants.json`,
    serializeArtifact(buildVariantsArtifact(concepts)),
  );
  files.set(
    `${base}/solaris-icons.metadata.json`,
    serializeArtifact(buildMetadataArtifact(concepts)),
  );
  for (const locale of LOCALES) {
    files.set(
      `${base}/solaris-icons.search.${locale}.json`,
      serializeArtifact(
        buildSearchArtifact(concepts, /** @type {IconLocale} */ (locale)),
      ),
    );
  }
  if (review !== undefined) {
    files.set(
      `${base}/solaris-icons.review.json`,
      buildReviewArtifact(review.entries, review.algorithm),
    );
  }
  /** @type {Array<{ path: string, sha256: string, bytes: number }>} */
  const entries = [];
  for (const [relativePath, content] of files) {
    const digest = digestContent(content);
    entries.push({
      path: relativePath,
      sha256: digest.sha256,
      bytes: digest.bytes,
    });
  }
  entries.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const manifest = {
    version: INDEPENDENT_ARTIFACT_VERSION,
    generator: INDEPENDENT_GENERATOR,
    concepts: stats.concepts,
    dedicatedArtworks: stats.dedicatedArtworks,
    syntheticSolid: stats.syntheticSolid,
    syntheticDuotone: stats.syntheticDuotone,
    files: entries,
  };
  files.set(`${base}/solaris-icons.manifest.json`, serializeArtifact(manifest));
  return files;
}
