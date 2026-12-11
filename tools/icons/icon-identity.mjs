import { createHash } from 'node:crypto';

import { serializeArtifact } from './icon-artifacts.mjs';

/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconSvgNode} IconNode
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconVariantArtwork} IconArtwork
 */

export const IDENTITY_ALGORITHM = 'solaris-art-identity/1';

export const ART_STANDARD_REF = 'docs/standards/icon-design-standard.md';

/**
 * Sorts record keys so formatting-only differences (attribute order in the
 * source) never change the identity. Values stay verbatim: the compiler
 * already normalized numbers and rejected anything outside the allow-list.
 *
 * @param {Record<string, string | number>} record
 * @returns {Record<string, string | number>}
 */
function sortRecord(record) {
  /** @type {Record<string, string | number>} */
  const sorted = {};
  for (const key of Object.keys(record).sort()) {
    const value = record[key];
    if (value !== undefined) sorted[key] = value;
  }
  return sorted;
}

/**
 * @param {IconNode} node
 * @returns {Record<string, unknown>}
 */
function canonicalNode(node) {
  return {
    tag: node.tag,
    attrs: sortRecord(
      /** @type {Record<string, string | number>} */ (
        /** @type {unknown} */ (node.attrs)
      ),
    ),
    children: node.children.map(canonicalNode),
    ...(node.semantics === undefined
      ? {}
      : { semantics: { ...node.semantics } }),
  };
}

/**
 * Normalizes viewBox whitespace (`0  0 24 24` paints exactly like
 * `0 0 24 24`). Every other presentation value stays verbatim as compiled:
 * only this separator-insignificant spacing is normalized, nothing else.
 *
 * @param {string} viewBox
 * @returns {string}
 */
function normalizeViewBox(viewBox) {
  return viewBox.split(/\s+/).filter(Boolean).join(' ');
}

/**
 * Canonical artwork form: viewBox, root presentation, geometry, attributes,
 * hierarchy, paint order, and layer semantics. Descriptive metadata
 * (translations, categories, keywords) never enters: it is not part of the
 * compiled artwork. Serialization reuses the shared deterministic artifact
 * serializer, so formatting-only source changes hash identically.
 *
 * @param {IconArtwork} artwork
 * @returns {Record<string, unknown>}
 */
export function canonicalArtworkForm(artwork) {
  return {
    viewBox: normalizeViewBox(artwork.viewBox),
    rootPresentation: sortRecord(
      /** @type {Record<string, string | number>} */ (
        /** @type {unknown} */ (artwork.rootPresentation)
      ),
    ),
    nodes: artwork.nodes.map(canonicalNode),
  };
}

/**
 * Deterministic SHA-256 identity of one dedicated variant artwork.
 *
 * @param {IconArtwork} artwork
 * @returns {string}
 */
export function artworkIdentity(artwork) {
  return createHash('sha256')
    .update(serializeArtifact(canonicalArtworkForm(artwork)), 'utf-8')
    .digest('hex');
}

/**
 * Concept review fingerprint: identifies the exact reviewed version shown
 * by inspection. Approval requires presenting this fingerprint, so content
 * changed after inspection cannot be approved by mistake.
 *
 * @param {string} name
 * @param {Record<string, string>} identities variant -> art identity, any order
 * @returns {string}
 */
export function conceptFingerprint(name, identities) {
  /** @type {Record<string, string>} */
  const variants = {};
  for (const variant of Object.keys(identities).sort()) {
    const identity = identities[variant];
    if (identity !== undefined) variants[variant] = identity;
  }
  return createHash('sha256')
    .update(serializeArtifact({ name, variants }), 'utf-8')
    .digest('hex');
}

/**
 * Single-variant review fingerprint for `--approve --variant`.
 *
 * @param {string} name
 * @param {string} variant
 * @param {string} identity
 * @returns {string}
 */
export function variantFingerprint(name, variant, identity) {
  return createHash('sha256')
    .update(serializeArtifact({ name, variant, identity }), 'utf-8')
    .digest('hex');
}
