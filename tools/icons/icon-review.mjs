import fs from 'node:fs';
import path from 'node:path';

import {
  CliUsageError,
  MAX_REGISTRY_BYTES,
  conceptDirFor,
  loadCollectionIndex,
  readConceptFiles,
  readTextFile,
} from './icon-cli-shared.mjs';
import { IDENTITY_ALGORITHM, artworkIdentity } from './icon-identity.mjs';
import { compileConcept, IconCompileError } from './icon-compiler.mjs';

/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconConcept} IconConcept
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconReviewRegistry} ReviewRegistry
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconReviewState} ReviewState
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconVariant} IconVariant
 */

export const REVIEW_VERSION = 1;

export const REVIEW_FILE_NAME = 'solaris-icons.review.json';

/**
 * The review registry lives next to the collection it governs, so review
 * state always resolves against the collection under inspection. Temporary
 * collections carry no registry and report no review state.
 *
 * @param {string} collectionDir
 * @returns {string}
 */
export function registryPathForCollection(collectionDir) {
  return path.join(
    path.dirname(path.resolve(collectionDir)),
    'review',
    REVIEW_FILE_NAME,
  );
}

/**
 * @param {unknown} value
 * @returns {value is string}
 */
function isKnownVariant(value) {
  return value === 'outline' || value === 'solid' || value === 'duotone';
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Loads and validates the versioned review registry. Reads go through the
 * shared confined reader (symlink rejection, size cap), mirroring source
 * reads: a registry is untrusted input until validated. The registry cap
 * is 1 MiB (MAX_REGISTRY_BYTES); SVG and metadata sources stay at 64 KiB.
 *
 * @param {string} registryPath
 * @returns {ReviewRegistry}
 */
export function loadReviewRegistry(registryPath) {
  /** @type {string} */
  let raw;
  try {
    raw = readTextFile(registryPath, 'review registry', MAX_REGISTRY_BYTES);
  } catch (error) {
    if (error instanceof CliUsageError) throw error;
    throw new CliUsageError(`cannot access review registry "${registryPath}"`);
  }
  /** @type {unknown} */
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new CliUsageError(
      `review registry is not valid JSON: "${registryPath}"`,
    );
  }
  if (!isRecord(data)) {
    throw new CliUsageError(
      `review registry must be an object: "${registryPath}"`,
    );
  }
  if (data['version'] !== REVIEW_VERSION) {
    throw new CliUsageError(
      `unsupported review registry version: "${registryPath}"`,
    );
  }
  if (
    typeof data['algorithm'] !== 'string' ||
    typeof data['standard'] !== 'string'
  ) {
    throw new CliUsageError(
      `review registry misses algorithm or standard: "${registryPath}"`,
    );
  }
  // The algorithm is a compatibility contract: identities recorded under an
  // unknown algorithm cannot be trusted, and registries are never migrated
  // automatically. The standard reference stays documentary: wording changes
  // in the standard must never invalidate recorded art identities.
  if (data['algorithm'] !== IDENTITY_ALGORITHM) {
    throw new CliUsageError(
      `unsupported review registry algorithm: "${registryPath}"`,
    );
  }
  for (const field of [
    'standardRevision',
    'baselineCheckpoint',
    'pilotCommit',
  ]) {
    if (typeof data[field] !== 'string' || data[field].length === 0) {
      throw new CliUsageError(
        `review registry misses ${field}: "${registryPath}"`,
      );
    }
  }
  if (
    !Array.isArray(data['baseline']) ||
    data['baseline'].some((name) => typeof name !== 'string')
  ) {
    throw new CliUsageError(
      `review registry baseline must be a string array: "${registryPath}"`,
    );
  }
  if (!isRecord(data['approvals'])) {
    throw new CliUsageError(
      `review registry approvals must be an object: "${registryPath}"`,
    );
  }
  for (const [name, approval] of Object.entries(data['approvals'])) {
    if (!isRecord(approval) || !isRecord(approval['variants'])) {
      throw new CliUsageError(
        `invalid approval record for "${name}": "${registryPath}"`,
      );
    }
    for (const [variant, entry] of Object.entries(approval['variants'])) {
      if (!isKnownVariant(variant)) {
        throw new CliUsageError(
          `invalid approval variant for "${name}": "${registryPath}"`,
        );
      }
      if (
        !isRecord(entry) ||
        typeof entry['identity'] !== 'string' ||
        !/^[0-9a-f]{64}$/.test(entry['identity'])
      ) {
        throw new CliUsageError(
          `invalid approval identity for "${name}": "${registryPath}"`,
        );
      }
    }
    if (
      !Array.isArray(approval['approvedVariants']) ||
      approval['approvedVariants'].some((variant) => !isKnownVariant(variant))
    ) {
      throw new CliUsageError(
        `invalid approvedVariants for "${name}": "${registryPath}"`,
      );
    }
    const recorded = Object.keys(approval['variants']).sort();
    const listed = [...approval['approvedVariants']].sort();
    if (JSON.stringify(recorded) !== JSON.stringify(listed)) {
      throw new CliUsageError(
        `approvedVariants must match recorded variants for "${name}": "${registryPath}"`,
      );
    }
  }
  return /** @type {ReviewRegistry} */ (/** @type {unknown} */ (data));
}

/**
 * @param {ReviewRegistry} registry
 * @returns {Set<string>}
 */
export function baselineSet(registry) {
  return new Set(registry.baseline);
}

/**
 * @param {string} tempPath
 */
function removeTempFile(tempPath) {
  try {
    fs.rmSync(tempPath, { force: true });
  } catch {
    // Best effort: the original error is what matters.
  }
}

/**
 * Exclusive creation write. A leftover temp file from a crashed run is
 * removed and the write retried once, so stale residue never blocks a
 * save and never leaks into the next attempt.
 *
 * @param {string} tempPath
 * @param {string} content
 */
function writeTempFileExclusive(tempPath, content) {
  try {
    fs.writeFileSync(tempPath, content, { encoding: 'utf-8', flag: 'wx' });
  } catch (error) {
    if (
      !(
        error instanceof Error &&
        /** @type {NodeJS.ErrnoException} */ (error).code === 'EEXIST'
      )
    ) {
      throw error;
    }
    removeTempFile(tempPath);
    fs.writeFileSync(tempPath, content, { encoding: 'utf-8', flag: 'wx' });
  }
}

/**
 * Persists the registry atomically: write to a sibling temp file with
 * exclusive creation, then rename over the target, so a crash never leaves
 * a half-written source of truth behind and a failed save never touches
 * the previous registry. Temp residue is removed before reporting.
 *
 * @param {string} registryPath
 * @param {ReviewRegistry} registry
 */
export function saveReviewRegistry(registryPath, registry) {
  fs.mkdirSync(path.dirname(registryPath), { recursive: true });
  const tempPath = `${registryPath}.tmp-${process.pid}`;
  const content = `${JSON.stringify(registry, null, 2)}\n`;
  try {
    writeTempFileExclusive(tempPath, content);
  } catch (error) {
    removeTempFile(tempPath);
    throw error;
  }
  try {
    fs.renameSync(tempPath, registryPath);
  } catch (error) {
    removeTempFile(tempPath);
    throw error;
  }
}

/**
 * Art identities of every dedicated variant of a compiled concept.
 * Synthetic and absent variants carry no authored art and are excluded.
 *
 * @param {IconConcept} concept
 * @returns {Record<string, string>}
 */
export function conceptIdentities(concept) {
  /** @type {Record<string, string>} */
  const identities = {};
  for (const [variant, artwork] of Object.entries(concept.artworks)) {
    if (artwork !== undefined) identities[variant] = artworkIdentity(artwork);
  }
  return identities;
}

/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconConceptApproval} ConceptApproval
 */

/**
 * @typedef {object} StateInput
 * @property {Record<string, string>} identities current dedicated art identities
 * @property {ConceptApproval | undefined} record
 * @property {boolean} baselineHas
 */

/**
 * Derives the review state. Reviewed requires the approved variant set to
 * cover exactly the current dedicated set with matching identities, so
 * additions, removals, and modifications each demand a new review while
 * untouched variants keep their individual approvals.
 *
 * @param {StateInput} input
 * @returns {ReviewState}
 */
export function deriveReviewState(input) {
  const dedicated = Object.keys(input.identities).sort();
  const { record } = input;
  if (record === undefined) {
    return input.baselineHas ? 'legacy' : 'unreviewed';
  }
  const approved = [...record.approvedVariants].sort();
  if (
    approved.length !== dedicated.length ||
    approved.some((variant, index) => variant !== dedicated[index])
  ) {
    return 'review-required';
  }
  for (const variant of dedicated) {
    if (record.variants[variant]?.identity !== input.identities[variant]) {
      return 'review-required';
    }
  }
  return 'reviewed';
}

/**
 * State for concepts that cannot be compiled: art cannot be verified, so a
 * recorded approval never counts as confirmed.
 *
 * @param {{ record: boolean, baselineHas: boolean }} input
 * @returns {ReviewState}
 */
export function deriveUncompiledState(input) {
  if (input.record) return 'review-required';
  return input.baselineHas ? 'legacy' : 'unreviewed';
}

/**
 * Loads the registry governing a collection, or null when the collection
 * carries none (temporary and fixture collections). Only a missing file
 * degrades to null: an existing-but-unreadable registry, a corrupt one, or
 * an incompatible one stays loud and never reads as legitimate absence.
 *
 * @param {string} collectionDir
 * @returns {ReviewRegistry | null}
 */
export function tryLoadRegistry(collectionDir) {
  const registryPath = registryPathForCollection(collectionDir);
  try {
    fs.lstatSync(registryPath);
  } catch (error) {
    if (
      error instanceof Error &&
      /** @type {NodeJS.ErrnoException} */ (error).code === 'ENOENT'
    ) {
      return null;
    }
    throw new CliUsageError(`cannot access review registry "${registryPath}"`);
  }
  return loadReviewRegistry(registryPath);
}

/**
 * @typedef {object} ReviewTarget
 * @property {boolean} ok
 * @property {IconConcept | null} concept
 * @property {string} [detail]
 * @property {string} [variant]
 * @property {string} [file]
 */

/**
 * @typedef {object} ReviewView
 * @property {ReviewState} state
 * @property {string[]} approvedVariants
 * @property {Record<string, { artwork: 'dedicated' | 'synthetic' | 'absent', approved: boolean, identity: string | null }>} variants
 */

/**
 * Compiles one concept a single time per review operation. Identity,
 * fingerprint, conformance, and record input all derive from this one
 * representation, so approval always binds the version effectively
 * inspected instead of a recompiled twin.
 *
 * @param {string} collectionDir
 * @param {string} name
 * @returns {ReviewTarget}
 */
export function compileReviewTarget(collectionDir, name) {
  const conceptDir = conceptDirFor(collectionDir, name);
  if (!fs.existsSync(conceptDir)) {
    throw new CliUsageError(`unknown concept "${name}"`);
  }
  const { names, aliasOwners } = loadCollectionIndex(collectionDir);
  const conceptNames = new Set(names);
  conceptNames.add(name);
  const { metadataRaw, sources } = readConceptFiles(collectionDir, name);
  if (metadataRaw === undefined) {
    return { ok: false, concept: null, detail: 'missing icon.json' };
  }
  /** @type {unknown} */
  let metadata;
  try {
    metadata = JSON.parse(metadataRaw);
  } catch {
    return {
      ok: false,
      concept: null,
      detail: 'meta JSON is invalid',
      file: `${name}/icon.json`,
    };
  }
  try {
    return {
      ok: true,
      concept: compileConcept(
        name,
        /** @type {import('../../packages/icons/src/model/index.js').SolarisIconCollectionMetadata} */ (
          metadata
        ),
        /** @type {{ outline: string, solid?: string, duotone?: string }} */ (
          sources
        ),
        { conceptNames, aliasOwners },
      ),
    };
  } catch (error) {
    if (error instanceof IconCompileError) {
      return {
        ok: false,
        concept: null,
        detail: error.detail,
        ...(error.variant !== undefined ? { variant: error.variant } : {}),
        ...(error.variant !== undefined
          ? { file: `${name}/${error.variant}.svg` }
          : {}),
      };
    }
    throw error;
  }
}

/**
 * Builds the review view shared by inspect, check, and review query output:
 * derived state, approved variants, and per-variant approval flags with art
 * identities when the concept compiled.
 *
 * @param {IconConcept | null} concept
 * @param {string} name
 * @param {ReviewRegistry} registry
 * @param {{ outline: boolean, solid: boolean, duotone: boolean } | null} filesPresent
 * @returns {ReviewView}
 */
export function reviewViewForConcept(concept, name, registry, filesPresent) {
  const baseline = baselineSet(registry);
  const record = registry.approvals[name];
  /** @type {ReviewView['variants']} */
  const variants = {
    outline: { artwork: 'absent', approved: false, identity: null },
    solid: { artwork: 'absent', approved: false, identity: null },
    duotone: { artwork: 'absent', approved: false, identity: null },
  };
  if (concept === null) {
    // Art cannot be verified: recorded approvals stay visible as history
    // (approvedVariants) but no variant is ever flagged as currently
    // approved. Identity stays null: nothing here confirms correspondence.
    for (const variant of /** @type {IconVariant[]} */ ([
      'outline',
      'solid',
      'duotone',
    ])) {
      if (filesPresent?.[variant] === true) {
        variants[variant] = {
          artwork: 'dedicated',
          approved: false,
          identity: null,
        };
      }
    }
    return {
      state: deriveUncompiledState({
        record: record !== undefined,
        baselineHas: baseline.has(name),
      }),
      approvedVariants: [...(record?.approvedVariants ?? [])],
      variants,
    };
  }
  const identities = conceptIdentities(concept);
  for (const variant of /** @type {IconVariant[]} */ ([
    'outline',
    'solid',
    'duotone',
  ])) {
    const status = concept.availability[variant];
    if (status === 'absent') continue;
    if (status === 'synthetic' || concept.artworks[variant] === undefined) {
      variants[variant] = {
        artwork: 'synthetic',
        approved: false,
        identity: null,
      };
      continue;
    }
    const identity = /** @type {string} */ (identities[variant]);
    variants[variant] = {
      artwork: 'dedicated',
      approved: record?.variants[variant]?.identity === identity,
      identity,
    };
  }
  return {
    state: deriveReviewState({
      identities,
      record,
      baselineHas: baseline.has(name),
    }),
    approvedVariants: [...(record?.approvedVariants ?? [])],
    variants,
  };
}

/**
 * @typedef {object} ConceptSnapshot
 * @property {string} name
 * @property {ReviewState} state
 * @property {string[]} approvedVariants
 * @property {Record<string, { artwork: 'dedicated' | 'synthetic' | 'absent', identity?: string, approved: boolean }>} variants
 */

/**
 * Builds the per-concept review snapshot consumed by the CLI and by the
 * independent review artifact. One entry per compiled concept, in order.
 * Derivation is shared with inspect/check/query through
 * reviewViewForConcept; only the artwork label is added here.
 *
 * @param {readonly IconConcept[]} concepts
 * @param {ReviewRegistry} registry
 * @returns {ConceptSnapshot[]}
 */
export function buildReviewSnapshot(concepts, registry) {
  return concepts.map((concept) => {
    const view = reviewViewForConcept(concept, concept.name, registry, null);
    /** @type {ConceptSnapshot['variants']} */
    const variants = {};
    for (const variant of /** @type {IconVariant[]} */ ([
      'outline',
      'solid',
      'duotone',
    ])) {
      const info = view.variants[variant];
      if (info === undefined) continue;
      variants[variant] = {
        artwork: info.artwork,
        ...(info.identity === null ? {} : { identity: info.identity }),
        approved: info.approved,
      };
    }
    return {
      name: concept.name,
      state: view.state,
      approvedVariants: [...view.approvedVariants].sort(),
      variants,
    };
  });
}
