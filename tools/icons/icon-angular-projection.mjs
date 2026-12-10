import { nameTokens } from './icon-source.mjs';

/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconConcept} IconConcept
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconSvgNode} IconNode
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconVariant} IconVariant
 */

const CONTAINER_TAGS = new Set(['g', 'mask']);

const AUTHORING_ATTR_RE = /\sdata-(layer|treatment)="[^"]*"/g;

/**
 * Removes authoring-only layer semantics from projected legacy markup.
 * `data-layer`/`data-treatment` are consumed by the compiler into the
 * independent model (`semanticsProvenance: authored`) and must not leak
 * into the legacy Angular projection. Geometry, paint, order, and every
 * other attribute pass through byte-identically.
 *
 * @param {string} inner
 * @returns {string}
 */
export function stripAuthoringAttributes(inner) {
  return inner.replace(AUTHORING_ATTR_RE, '');
}

/**
 * Extracts the trimmed inner markup of a validated SVG source without
 * re-validating it. The compiler has already parsed and validated the
 * source; this is string slicing for byte-identical dedicated output, not
 * a second parse.
 *
 * @param {string} raw
 * @param {string} label
 * @returns {string}
 */
export function extractInner(raw, label) {
  const match = raw.match(/<svg([^<>]*)>([\s\S]*)<\/\s*svg\s*>/i);
  if (!match) {
    throw new Error(`${label}: root <svg> element not found`);
  }
  return (match[2] ?? '').trim();
}

/**
 * Flattens a compiled node tree into the legacy definition element shape.
 * Compiled attributes already use the canonical prop names and numeric
 * coercions, so this is a structural flattening, not a re-parse. Container
 * nodes (`g`, `mask`) are skipped exactly like the transitional pipeline:
 * their children are preserved in document order.
 *
 * @param {readonly IconNode[]} nodes
 * @returns {Array<Record<string, string | number>>}
 */
export function flattenToElements(nodes) {
  /** @type {Array<Record<string, string | number>>} */
  const elements = [];
  /** @type {IconNode[]} */
  const stack = [...nodes].reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    if (CONTAINER_TAGS.has(node.tag)) {
      for (let index = node.children.length - 1; index >= 0; index -= 1) {
        const child = node.children[index];
        if (child) stack.push(child);
      }
      continue;
    }
    const record = /** @type {Record<string, string | number>} */ (
      /** @type {unknown} */ (node.attrs)
    );
    /** @type {Record<string, string | number>} */
    const element = { type: node.tag };
    for (const key of Object.keys(record)) {
      const value = record[key];
      if (value !== undefined) element[key] = value;
    }
    elements.push(element);
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      const child = node.children[index];
      if (child) stack.push(child);
    }
  }
  return elements;
}

/**
 * Projects one concept to the legacy-compatible definition shape consumed
 * by the Angular registry. Outline carries the definition; per-variant
 * root attributes stay on their own artwork in the compiled model.
 *
 * @param {IconConcept} concept
 * @returns {Record<string, unknown>}
 */
export function projectDefinition(concept) {
  const outline = concept.artworks['outline'];
  if (!outline) {
    throw new Error(`${concept.name}: missing outline artwork`);
  }
  /** @type {Record<string, unknown>} */
  const definition = {
    name: concept.name,
    viewBox: outline.viewBox,
  };
  const presentation = /** @type {Record<string, string | number>} */ (
    /** @type {unknown} */ (outline.rootPresentation)
  );
  for (const key of [
    'fill',
    'stroke',
    'strokeWidth',
    'strokeLinecap',
    'strokeLinejoin',
  ]) {
    if (presentation[key] !== undefined) definition[key] = presentation[key];
  }
  definition['elements'] = flattenToElements([...outline.nodes]);
  return definition;
}

/**
 * Projects one concept to the legacy-compatible metadata shape. New
 * trilingual descriptions and keywords stay authoring-only; the bundle
 * keeps the pre-existing contract (legacy keywords plus name tokens).
 *
 * @param {IconConcept} concept
 * @returns {Record<string, unknown>}
 */
export function projectLegacyMetadata(concept) {
  const effective = ['outline'];
  for (const variant of /** @type {IconVariant[]} */ (['solid', 'duotone'])) {
    if (concept.availability[variant] !== 'absent') effective.push(variant);
  }
  return {
    categories: [...concept.metadata.categories],
    keywords: [
      ...new Set([
        ...concept.metadata.legacy.keywords,
        ...nameTokens(concept.name),
      ]),
    ],
    aliases: [...(concept.metadata.aliases ?? [])],
    class: concept.metadata.legacy.class,
    availableVariants: effective,
  };
}

/**
 * Shared synthetic Solid derivation: the fillable outline reused verbatim.
 * Single source with the transitional behavior, without authoring an SVG.
 *
 * @param {string} outlineInner
 * @returns {string}
 */
export function synthesizeSolidInner(outlineInner) {
  return outlineInner;
}

/**
 * Shared synthetic Duotone derivation: background fill layer plus the
 * outline repainted at full opacity. Defaults match the transitional
 * pipeline (`stroke-width` 2, round finish) when the outline root omits
 * them.
 *
 * @param {string} outlineInner
 * @param {{ strokeWidth?: string | number, strokeLinecap?: string, strokeLinejoin?: string }} rootPresentation
 * @returns {string}
 */
export function synthesizeDuotoneInner(outlineInner, rootPresentation) {
  const strokeWidth = String(rootPresentation['strokeWidth'] ?? '2');
  const linecap = rootPresentation['strokeLinecap'] ?? 'round';
  const linejoin = rootPresentation['strokeLinejoin'] ?? 'round';
  return (
    `<g fill="currentColor" opacity="0.25">${outlineInner}</g>` +
    `<g fill="none" stroke="currentColor" stroke-width="${strokeWidth}" ` +
    `stroke-linecap="${linecap}" stroke-linejoin="${linejoin}">${outlineInner}</g>`
  );
}

/**
 * Projects compiled concepts to the four legacy-compatible Angular
 * artifacts. Dedicated variant markup is the verified source inner
 * markup, reused byte-identically except for authoring-only `data-layer` /
 * `data-treatment` attributes, which are stripped here and preserved in the
 * canonical SVGs and the independent compiled model; the three synthetic
 * geometries (bookmark solid, bookmark duotone, contrast solid) come from
 * the shared synthesis above and are never authored as SVGs.
 *
 * @param {readonly IconConcept[]} concepts
 * @param {Record<string, { outline: string, solid?: string, duotone?: string }>} sources
 * @returns {{ metadata: Record<string, Record<string, unknown>>, solids: Record<string, string>, duotones: Record<string, string>, definitions: Array<Record<string, unknown>> }}
 */
export function projectAngularArtifacts(concepts, sources) {
  /** @type {Record<string, Record<string, unknown>>} */
  const metadata = {};
  /** @type {Record<string, string>} */
  const solids = {};
  /** @type {Record<string, string>} */
  const duotones = {};
  /** @type {Array<Record<string, unknown>>} */
  const definitions = [];

  for (const concept of concepts) {
    const source = sources[concept.name];
    if (!source) {
      throw new Error(`${concept.name}: missing verified sources`);
    }
    const outlineInner = extractInner(
      source.outline,
      `${concept.name}/outline.svg`,
    );
    const outlineArtwork = concept.artworks['outline'];
    if (!outlineArtwork) {
      throw new Error(`${concept.name}: missing outline artwork`);
    }

    if (source.solid !== undefined) {
      solids[concept.name] = stripAuthoringAttributes(
        extractInner(source.solid, `${concept.name}/solid.svg`),
      );
    } else if (concept.metadata.legacy.class === 'fillable') {
      solids[concept.name] = synthesizeSolidInner(outlineInner);
    }
    if (source.duotone !== undefined) {
      duotones[concept.name] = stripAuthoringAttributes(
        extractInner(source.duotone, `${concept.name}/duotone.svg`),
      );
    } else if (concept.metadata.legacy.class === 'fillable') {
      const presentation = /** @type {Record<string, string | number>} */ (
        /** @type {unknown} */ (outlineArtwork.rootPresentation)
      );
      duotones[concept.name] = synthesizeDuotoneInner(outlineInner, {
        strokeWidth: /** @type {string | number | undefined} */ (
          presentation['strokeWidth']
        ),
        strokeLinecap:
          presentation['strokeLinecap'] === undefined
            ? undefined
            : String(presentation['strokeLinecap']),
        strokeLinejoin:
          presentation['strokeLinejoin'] === undefined
            ? undefined
            : String(presentation['strokeLinejoin']),
      });
    }

    definitions.push(projectDefinition(concept));
    metadata[concept.name] = projectLegacyMetadata(concept);
  }

  return { metadata, solids, duotones, definitions };
}
