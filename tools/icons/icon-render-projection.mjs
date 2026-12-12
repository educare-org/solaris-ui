/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconConcept} IconConcept
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconSvgNode} IconNode
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconNodeSemantics} IconSemantics
 */

const KEBAB_OVERRIDES = {
  fillRule: 'fill-rule',
  clipRule: 'clip-rule',
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  fillOpacity: 'fill-opacity',
  strokeOpacity: 'stroke-opacity',
  vectorEffect: 'vector-effect',
};

/**
 * Converts canonical model attribute names to serialized SVG attribute
 * names. The compiler stores attributes with canonical prop names and
 * numeric coercions; the Angular renderer binds kebab-case attributes, so
 * the projection converts once here instead of on every render.
 *
 * @param {string} key
 * @returns {string}
 */
export function toRenderAttrName(key) {
  if (Object.hasOwn(KEBAB_OVERRIDES, key)) {
    return /** @type {string} */ (
      /** @type {unknown} */ (
        KEBAB_OVERRIDES[/** @type {keyof typeof KEBAB_OVERRIDES} */ (key)]
      )
    );
  }
  return key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
}

/**
 * Projects one attribute record to serialized SVG attributes, dropping
 * `undefined` values. Numbers stay numeric; the generated artifact keeps
 * them as JSON numbers and the renderer serializes on bind.
 *
 * @param {Record<string, unknown>} attrs
 * @returns {Record<string, string | number>}
 */
export function projectRenderAttrs(attrs) {
  /** @type {Record<string, string | number>} */
  const out = {};
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value === undefined) continue;
    if (typeof value !== 'string' && typeof value !== 'number') continue;
    out[toRenderAttrName(key)] = value;
  }
  return out;
}

/**
 * Projects one compiled node to its render record, preserving hierarchy,
 * paint order, and layer semantics. Authoring-only semantics stay as data
 * (never rendered as attributes); the renderer applies customization from
 * them without inferring new semantics.
 *
 * @param {IconNode} node
 * @returns {Record<string, unknown>}
 */
export function projectRenderNode(node) {
  /** @type {Record<string, unknown>} */
  const out = {
    tag: node.tag,
    attrs: projectRenderAttrs(
      /** @type {Record<string, unknown>} */ (
        /** @type {unknown} */ (node.attrs)
      ),
    ),
    children: [...(node.children ?? [])].map(projectRenderNode),
  };
  if (node.semantics !== undefined) {
    out['semantics'] = { ...node.semantics };
  }
  return out;
}

/**
 * @param {import('../../packages/icons/src/model/index.js').SolarisIconVariantArtwork} artwork
 * @returns {Record<string, unknown>}
 */
export function projectRenderArtwork(artwork) {
  return {
    viewBox: artwork.viewBox,
    root: projectRenderAttrs(
      /** @type {Record<string, unknown>} */ (
        /** @type {unknown} */ (artwork.rootPresentation)
      ),
    ),
    semanticsProvenance: artwork.semanticsProvenance,
    nodes: [...artwork.nodes].map(projectRenderNode),
  };
}

/**
 * Converts a concept name to its per-concept export identifier.
 * Concept names match `^[a-z0-9-]+$`, so uppercasing plus dash-to-underscore
 * is injective: no two concept names share an export name.
 *
 * @param {string} name
 * @returns {string}
 */
export function toRenderConceptExportName(name) {
  return `SOLARIS_ICON_${name.toUpperCase().replace(/-/g, '_')}`;
}

/**
 * Projects one compiled concept to its selective render record, carrying
 * the concept name so provisioned definitions stay self-describing
 * (availability, artwork, and declared variant stay consistent in the
 * registry without relying on the record key).
 *
 * @param {import('../../packages/icons/src/model/index.js').SolarisIconConcept} concept
 * @returns {Record<string, unknown>}
 */
export function projectRenderConcept(concept) {
  const outline = concept.artworks['outline'];
  if (!outline) {
    throw new Error(`${concept.name}: missing outline artwork`);
  }
  /** @type {Record<string, unknown>} */
  const artworks = { outline: projectRenderArtwork(outline) };
  for (const variant of /** @type {const} */ (['solid', 'duotone'])) {
    const artwork = concept.artworks[variant];
    if (concept.availability[variant] === 'dedicated' && artwork) {
      artworks[variant] = projectRenderArtwork(artwork);
    }
  }
  return {
    name: concept.name,
    availability: {
      outline: 'dedicated',
      solid: concept.availability.solid,
      duotone: concept.availability.duotone,
    },
    artworks,
  };
}

/**
 * Projects one compiled concept to its standalone granular module. The
 * module carries the same bytes as the matching monolithic record plus the
 * concept name, so selective consumers import exactly the concepts they
 * provision and bundlers drop every other definition.
 *
 * @param {import('../../packages/icons/src/model/index.js').SolarisIconConcept} concept
 * @returns {{ fileName: string, exportName: string, content: string }}
 */
export function projectRenderConceptModule(concept) {
  const header =
    '// Generated by tools/icons/build-icons.mjs. Do not edit manually.\n';
  const exportName = toRenderConceptExportName(concept.name);
  const record = projectRenderConcept(concept);
  const content =
    `${header}import type { SolarisIconRenderConcept } from '../../icon-types';\n\n` +
    `export const ${exportName}: SolarisIconRenderConcept = ` +
    `${JSON.stringify(record)};\n`;
  return { fileName: `${concept.name}.ts`, exportName, content };
}

/**
 * Projects the barrel re-exporting every granular per-concept module.
 * Named exports keep selective imports tree-shakable for published
 * consumers, who cannot rely on deep source paths.
 *
 * @param {readonly { fileName: string, exportName: string }[]} modules
 * @returns {string}
 */
export function projectRenderConceptBarrel(modules) {
  const header =
    '// Generated by tools/icons/build-icons.mjs. Do not edit manually.\n';
  const lines = [header];
  const sorted = [...modules].sort((a, b) =>
    a.fileName < b.fileName ? -1 : a.fileName > b.fileName ? 1 : 0,
  );
  for (const module of sorted) {
    const base = module.fileName.replace(/\.ts$/, '');
    lines.push(`export { ${module.exportName} } from './${base}';`);
  }
  lines.push('');
  return lines.join('\n');
}

/**
 * Projects the monolithic compatibility record as a composition of the
 * granular per-concept modules. The record carries the same bytes through
 * references, so the bundle holds every definition exactly once and
 * selective importers drop every unreferenced concept.
 *
 * @returns {string}
 */
export function projectRenderDataIndex() {
  const header =
    '// Generated by tools/icons/build-icons.mjs. Do not edit manually.\n';
  const lines = [header];
  lines.push(`export * from './icons/index';`);
  lines.push(`import type { SolarisIconRenderConcept } from '../icon-types';`);
  lines.push(`import * as ALL from './icons/index';`);
  lines.push('');
  lines.push('const BY_NAME: Record<string, SolarisIconRenderConcept> = {};');
  lines.push(
    'for (const concept of Object.values(ALL) as SolarisIconRenderConcept[]) {',
  );
  lines.push('  BY_NAME[concept.name] = concept;');
  lines.push('}');
  lines.push(
    'export const SOLARIS_ICON_RENDER_DATA: Record<string, SolarisIconRenderConcept> = BY_NAME;',
  );
  lines.push('');
  return lines.join('\n');
}

/**
 * Projects the lightweight resolution catalog: the sorted concept names,
 * without geometry, metadata, search, or review state. The renderer uses
 * it only to distinguish unknown concepts from known-but-unprovisioned
 * ones; per-concept availability travels with each provisioned definition.
 *
 * @param {readonly import('../../packages/icons/src/model/index.js').SolarisIconConcept[]} concepts
 * @returns {string[]}
 */
export function projectRenderCatalog(concepts) {
  return concepts.map((concept) => concept.name).sort();
}

/**
 * Projects compiled concepts to the render records consumed by the Angular
 * renderer. Only authored art is projected: every concept carries its
 * Outline artwork, and Solid/Duotone appear only when dedicated files were
 * shipped. Availability mirrors the compiler (`dedicated | absent`); the
 * legacy `synthetic` label never appears here.
 *
 * @param {readonly IconConcept[]} concepts
 * @returns {Record<string, Record<string, unknown>>}
 */
export function projectRenderData(concepts) {
  /** @type {Record<string, Record<string, unknown>>} */
  const data = {};
  for (const concept of concepts) {
    data[concept.name] = projectRenderConcept(concept);
  }
  return data;
}
