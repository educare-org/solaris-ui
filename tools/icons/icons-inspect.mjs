import fs from 'node:fs';

import { compileConcept, IconCompileError } from './icon-compiler.mjs';
import {
  CliUsageError,
  EXIT_ERROR,
  EXIT_OK,
  EXIT_USAGE,
  assertAllowedFlags,
  conceptDirFor,
  loadCollectionIndex,
  parseArgs,
  readConceptFiles,
  runMain,
} from './icon-cli-shared.mjs';
import { reviewViewForConcept, tryLoadRegistry } from './icon-review.mjs';

const HELP = `icons:inspect — inspect a single icon concept (read-only)

Usage:
  pnpm icons:inspect <name>
  pnpm icons:inspect <name> --json

Flags:
  --json               Machine-readable output for AI agents.
  --collection <dir>   Advanced/testing override for the collection root.
  --help, -h           Show this help.

Behavior:
  - Never modifies files or regenerates artifacts.
  - Reports identifier and aliases, categories, per-locale metadata,
    dedicated/synthetic/absent variant availability, per-variant viewBox
    and root presentation, duotone semantics provenance, artwork provenance,
    and the derived review state (legacy | unreviewed | reviewed |
    review-required) with per-variant approval flags when a review registry
    governs the collection.
  - Availability reflects authored art only (dedicated | synthetic | absent).
    Runtime fallbacks are resolution behavior and are never presented as art.
  - Review state derives from the versioned registry next to the
    collection (src/review/): approved art identities are compared
    against current art. Exit codes never signal artistic approval.

Exit codes:
  0  concept compiled and inspected
  1  concept exists but cannot be compiled (details included)
  2  usage error (unknown concept, invalid name, bad flags)
`;

/**
 * @typedef {object} VariantInspection
 * @property {'dedicated' | 'synthetic' | 'absent'} status
 * @property {string} [viewBox]
 * @property {Record<string, string | number>} [rootPresentation]
 * @property {string} [semanticsProvenance]
 * @property {string} [file]
 */

/**
 * @typedef {object} Inspection
 * @property {string} name
 * @property {readonly string[]} aliases
 * @property {readonly string[]} categories
 * @property {Record<string, string>} description
 * @property {Record<string, readonly string[]>} keywords
 * @property {string} provenance
 * @property {string} [artworkNotes]
 * @property {boolean} [deprecated]
 * @property {string} [replacement]
 * @property {unknown} legacy
 * @property {Record<'outline' | 'solid' | 'duotone', VariantInspection>} variants
 * @property {string[]} effectiveVariants
 * @property {boolean} compiled
 * @property {{ state: string, approvedVariants: string[], variants: Record<string, { approved: boolean, identity: string | null }> } | null} [review]
 * @property {Array<{ rule: string, detail: string, variant?: string, file?: string }>} [diagnostics]
 */

/**
 * File-presence availability for concepts that cannot be compiled. Files on
 * disk are reported as dedicated; anything else is absent. Synthetic
 * availability cannot be derived without compiled metadata, and runtime
 * fallbacks are never listed.
 *
 * @param {string} name
 * @param {{ outline: boolean, solid: boolean, duotone: boolean }} filesPresent
 * @returns {{ variants: Record<'outline' | 'solid' | 'duotone', VariantInspection>, effectiveVariants: string[] }}
 */
function fileBasedVariants(name, filesPresent) {
  return {
    variants: {
      outline: filesPresent.outline
        ? { status: 'dedicated', file: `${name}/outline.svg` }
        : { status: 'absent' },
      solid: filesPresent.solid
        ? { status: 'dedicated', file: `${name}/solid.svg` }
        : { status: 'absent' },
      duotone: filesPresent.duotone
        ? { status: 'dedicated', file: `${name}/duotone.svg` }
        : { status: 'absent' },
    },
    effectiveVariants: filesPresent.outline ? ['outline'] : [],
  };
}

/**
 * Best-effort echo of stored (unvalidated) metadata for failed inspections.
 * Display only: compilation always validates from the raw payload.
 *
 * @param {unknown} value
 * @returns {string[]}
 */
function echoStringList(value) {
  if (!Array.isArray(value)) return [];
  return /** @type {string[]} */ (
    value.filter((item) => typeof item === 'string')
  );
}

/**
 * @param {unknown} metadata
 */
function echoStoredMetadata(metadata) {
  const source =
    typeof metadata === 'object' && metadata !== null
      ? /** @type {Record<string, unknown>} */ (metadata)
      : {};
  const aliases = source['aliases'];
  const categories = source['categories'];
  const description = source['description'];
  const keywords = source['keywords'];
  const provenance = source['provenance'];
  return {
    aliases: echoStringList(aliases).filter((alias) => alias.length > 0),
    categories: echoStringList(categories),
    description:
      typeof description === 'object' && description !== null
        ? /** @type {Record<string, string>} */ (
            /** @type {unknown} */ (description)
          )
        : {},
    keywords:
      typeof keywords === 'object' && keywords !== null
        ? /** @type {Record<string, readonly string[]>} */ (
            /** @type {unknown} */ (keywords)
          )
        : {},
    provenance: typeof provenance === 'string' ? provenance : '',
    ...(typeof source['artworkNotes'] === 'string'
      ? { artworkNotes: source['artworkNotes'] }
      : {}),
    ...(typeof source['deprecated'] === 'boolean'
      ? { deprecated: source['deprecated'] }
      : {}),
    ...(typeof source['replacement'] === 'string'
      ? { replacement: source['replacement'] }
      : {}),
    legacy: source['legacy'],
  };
}

/**
 * @param {string} name
 * @param {{ outline: boolean, solid: boolean, duotone: boolean }} filesPresent
 * @param {unknown} metadata
 * @param {{ rule: string, detail: string, variant?: string, file?: string }} diagnostic
 * @param {{ state: string, approvedVariants: string[], variants: Record<string, { approved: boolean, identity: string | null }> } | null} review
 * @returns {Inspection}
 */
function uncompiledInspection(
  name,
  filesPresent,
  metadata,
  diagnostic,
  review,
) {
  return {
    name,
    ...echoStoredMetadata(metadata),
    ...fileBasedVariants(name, filesPresent),
    compiled: false,
    ...(review === null ? {} : { review }),
    diagnostics: [diagnostic],
  };
}

/**
 * @param {string} collectionDir
 * @param {string} name
 * @returns {Inspection}
 */
export function inspectIconConcept(collectionDir, name) {
  const conceptDir = conceptDirFor(collectionDir, name);
  if (!fs.existsSync(conceptDir)) {
    throw new CliUsageError(`unknown concept "${name}"`);
  }
  const { metadataRaw, sources, filesPresent } = readConceptFiles(
    collectionDir,
    name,
  );
  const registry = tryLoadRegistry(collectionDir);
  /**
   * @param {import('../../packages/icons/src/model/index.js').SolarisIconConcept | null} compiled
   * @returns {{ state: string, approvedVariants: string[], variants: Record<string, { approved: boolean, identity: string | null }> } | null}
   */
  const reviewFor = (compiled) =>
    registry === null
      ? null
      : reviewViewForConcept(compiled, name, registry, filesPresent);

  if (metadataRaw === undefined) {
    return uncompiledInspection(
      name,
      filesPresent,
      undefined,
      {
        rule: 'compile',
        detail: 'missing icon.json',
      },
      reviewFor(null),
    );
  }

  /** @type {unknown} */
  let metadata;
  try {
    metadata = JSON.parse(metadataRaw);
  } catch {
    return uncompiledInspection(
      name,
      filesPresent,
      undefined,
      {
        rule: 'compile',
        file: `${name}/icon.json`,
        detail: 'meta JSON is invalid',
      },
      reviewFor(null),
    );
  }

  const { names, aliasOwners } = loadCollectionIndex(collectionDir);
  const conceptNames = new Set(names);
  conceptNames.add(name);
  /** @type {import('../../packages/icons/src/model/index.js').SolarisIconConcept} */
  let concept;
  try {
    concept = compileConcept(
      name,
      /** @type {import('../../packages/icons/src/model/index.js').SolarisIconCollectionMetadata} */ (
        metadata
      ),
      /** @type {{ outline: string, solid?: string, duotone?: string }} */ (
        sources
      ),
      { conceptNames, aliasOwners },
    );
  } catch (error) {
    const detail =
      error instanceof IconCompileError ? error.detail : String(error);
    const failedVariant =
      error instanceof IconCompileError ? error.variant : undefined;
    return uncompiledInspection(
      name,
      filesPresent,
      metadata,
      {
        rule: 'compile',
        detail,
        ...(failedVariant !== undefined
          ? { variant: failedVariant, file: `${name}/${failedVariant}.svg` }
          : {}),
      },
      reviewFor(null),
    );
  }

  /**
   * @param {'outline' | 'solid' | 'duotone'} variant
   * @returns {VariantInspection}
   */
  const describe = (variant) => {
    const status = concept.availability[variant];
    if (status === 'absent') return { status };
    const artwork = concept.artworks[variant];
    if (!artwork) return { status };
    return {
      status,
      viewBox: artwork.viewBox,
      rootPresentation: {
        .../** @type {Record<string, string | number>} */ (
          /** @type {unknown} */ (artwork.rootPresentation)
        ),
      },
      semanticsProvenance: artwork.semanticsProvenance,
      ...(status === 'dedicated' ? { file: `${name}/${variant}.svg` } : {}),
    };
  };

  /** @type {string[]} */
  const effective = ['outline'];
  for (const variant of /** @type {Array<'solid' | 'duotone'>} */ ([
    'solid',
    'duotone',
  ])) {
    if (concept.availability[variant] !== 'absent') effective.push(variant);
  }

  return {
    name: concept.name,
    aliases: [...(concept.metadata.aliases ?? [])],
    categories: [...concept.metadata.categories],
    description: { ...concept.metadata.description },
    keywords: {
      'en-US': [...concept.metadata.keywords['en-US']],
      'pt-BR': [...concept.metadata.keywords['pt-BR']],
      'es-419': [...concept.metadata.keywords['es-419']],
    },
    provenance: concept.metadata.provenance,
    ...(concept.metadata.artworkNotes !== undefined
      ? { artworkNotes: concept.metadata.artworkNotes }
      : {}),
    ...(concept.metadata.deprecated !== undefined
      ? { deprecated: concept.metadata.deprecated }
      : {}),
    ...(concept.metadata.replacement !== undefined
      ? { replacement: concept.metadata.replacement }
      : {}),
    legacy: {
      class: concept.metadata.legacy.class,
      viewBox: concept.metadata.legacy.viewBox,
      availableVariants: [...concept.metadata.legacy.availableVariants],
      keywords: [...concept.metadata.legacy.keywords],
    },
    variants: {
      outline: describe('outline'),
      solid: describe('solid'),
      duotone: describe('duotone'),
    },
    effectiveVariants: effective,
    compiled: true,
    ...(registry === null ? {} : { review: reviewFor(concept) }),
  };
}

/**
 * @param {{ state: string, approvedVariants: string[] } | null | undefined} review
 * @returns {string}
 */
export function formatReviewLine(review) {
  if (review == null) return 'Review: (no review registry for this collection)';
  const approved =
    review.approvedVariants.length > 0
      ? ` (approved: ${review.approvedVariants.join(', ')})`
      : '';
  if (review.state === 'legacy') {
    return 'Review: legacy (baseline collection, no approval recorded).';
  }
  if (review.state === 'unreviewed') {
    return 'Review: unreviewed (no approval recorded).';
  }
  if (review.state === 'review-required') {
    return `Review: review-required${approved}.`;
  }
  return `Review: reviewed${approved}.`;
}

/**
 * @param {Inspection} inspection
 * @returns {string}
 */
export function formatHumanInspection(inspection) {
  const lines = [`icons:inspect ${inspection.name}`, ''];
  lines.push(`Identifier: ${inspection.name}`);
  lines.push(
    `Aliases: ${inspection.aliases.length > 0 ? inspection.aliases.join(', ') : '(none)'}`,
  );
  lines.push(
    `Categories: ${inspection.categories.length > 0 ? inspection.categories.join(', ') : '(none)'}`,
  );
  lines.push('');
  lines.push('Description:');
  for (const [locale, text] of Object.entries(inspection.description)) {
    lines.push(`  ${locale}: ${text === '' ? '(empty)' : text}`);
  }
  if (Object.keys(inspection.description).length === 0) lines.push('  (none)');
  lines.push('Keywords:');
  for (const [locale, list] of Object.entries(inspection.keywords)) {
    const items = /** @type {readonly string[]} */ (
      /** @type {unknown} */ (list)
    );
    lines.push(
      `  ${locale}: ${items.length > 0 ? items.join(', ') : '(none)'}`,
    );
  }
  if (Object.keys(inspection.keywords).length === 0) lines.push('  (none)');
  lines.push(
    `Provenance: ${inspection.provenance === '' ? '(empty)' : inspection.provenance}`,
  );
  if (inspection.artworkNotes !== undefined) {
    lines.push(`Artwork notes: ${inspection.artworkNotes}`);
  }
  lines.push('');
  lines.push(
    'Variants (authored art only; runtime fallbacks never listed as art):',
  );
  for (const variant of /** @type {Array<'outline' | 'solid' | 'duotone'>} */ ([
    'outline',
    'solid',
    'duotone',
  ])) {
    const info = inspection.variants[variant];
    const parts = [`status=${info.status}`];
    if (info.viewBox !== undefined) parts.push(`viewBox="${info.viewBox}"`);
    if (info.rootPresentation !== undefined) {
      parts.push(`presentation=${JSON.stringify(info.rootPresentation)}`);
    }
    if (info.semanticsProvenance !== undefined) {
      parts.push(`semantics=${info.semanticsProvenance}`);
    }
    if (info.file !== undefined) parts.push(`file=${info.file}`);
    lines.push(`  ${variant}: ${parts.join(', ')}`);
  }
  lines.push(
    `Effective variants: ${inspection.effectiveVariants.join(', ') || '(none)'}`,
  );
  lines.push(formatReviewLine(inspection.review));
  if (inspection.legacy !== undefined) {
    lines.push(`Legacy record: ${JSON.stringify(inspection.legacy)}`);
  }
  if (inspection.compiled) {
    lines.push('Compiled: yes.');
  } else {
    lines.push('Compiled: no (scaffold or invalid sources — see diagnostics).');
    for (const diagnostic of inspection.diagnostics ?? []) {
      lines.push(`  [ERROR] ${diagnostic.rule}: ${diagnostic.detail}`);
    }
  }
  return `${lines.join('\n')}\n`;
}

/**
 * @param {string[]} argv
 * @param {string} collectionDir
 * @returns {{ exitCode: number }}
 */
export function runInspect(argv, collectionDir) {
  /** @type {string[]} */
  let positional;
  /** @type {Record<string, string | boolean>} */
  let flags;
  try {
    ({ positional, flags } = parseArgs(argv));
    assertAllowedFlags(flags, new Set(['help', 'json', 'collection']));
  } catch (error) {
    process.stderr.write(
      `icons:inspect: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_USAGE };
  }
  if (flags['help'] === true) {
    process.stdout.write(`${HELP}\n`);
    return { exitCode: EXIT_OK };
  }
  const name = positional[0];
  if (name === undefined) {
    process.stderr.write(
      'icons:inspect: missing <name> argument. See --help.\n',
    );
    return { exitCode: EXIT_USAGE };
  }
  if (positional.length > 1) {
    process.stderr.write('icons:inspect: too many arguments. See --help.\n');
    return { exitCode: EXIT_USAGE };
  }
  try {
    const inspection = inspectIconConcept(collectionDir, name);
    if (flags['json'] === true) {
      process.stdout.write(`${JSON.stringify(inspection, null, 2)}\n`);
    } else {
      process.stdout.write(formatHumanInspection(inspection));
    }
    if (!inspection.compiled) return { exitCode: EXIT_ERROR };
    return { exitCode: EXIT_OK };
  } catch (error) {
    if (error instanceof CliUsageError) {
      process.stderr.write(`icons:inspect: ${error.message}\n`);
      return { exitCode: EXIT_USAGE };
    }
    process.stderr.write(
      `icons:inspect: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_ERROR };
  }
}

const isMain =
  process.argv[1] !== undefined &&
  process.argv[1].endsWith('icons-inspect.mjs');
if (isMain) {
  runMain('icons:inspect', process.argv.slice(2), runInspect);
}
