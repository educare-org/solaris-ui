import fs from 'node:fs';
import path from 'node:path';

import {
  ALLOWED_ATTRS,
  ALLOWED_TAGS,
  ATTR_TO_PROP,
  NAME_RE,
  NUMERIC_ATTRS,
  UNSAFE_RE,
  validateIconJson,
} from './icon-source.mjs';

/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconSvgNode} IconNode
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconSvgAttributes} IconAttrs
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconNodeSemantics} IconSemantics
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconVariantArtwork} IconArtwork
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconVariantAvailability} IconAvailability
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconCollectionMetadata} IconMetadata
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconConcept} IconConcept
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconVariant} IconVariant
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconRootPresentation} IconRootPresentation
 */

export class IconCompileError extends Error {
  /** @type {string} */
  concept;
  /** @type {string} */
  detail;
  /** @type {string | undefined} */
  variant;

  /**
   * @param {string} concept
   * @param {string} detail
   * @param {string} [variant]
   */
  constructor(concept, detail, variant) {
    super(
      variant ? `${concept}/${variant}: ${detail}` : `${concept}: ${detail}`,
    );
    this.name = 'IconCompileError';
    this.concept = concept;
    this.detail = detail;
    this.variant = variant;
  }
}

const CONTAINER_TAGS = new Set(['g', 'mask']);
const CONCEPT_FILES = new Set([
  'icon.json',
  'outline.svg',
  'solid.svg',
  'duotone.svg',
]);
const MAX_SOURCE_BYTES = 65536;
const MAX_NESTING_DEPTH = 32;
const ROOT_PRESENTATION_KEYS = new Set([
  'fill',
  'stroke',
  'strokeWidth',
  'strokeLinecap',
  'strokeLinejoin',
]);
const DATA_LAYER = 'data-layer';
const DATA_TREATMENT = 'data-treatment';
const FILL_RULE_VALUES = new Set(['nonzero', 'evenodd']);
const LINE_CAP_VALUES = new Set(['butt', 'round', 'square']);
const LINE_JOIN_VALUES = new Set(['miter', 'round', 'bevel', 'arcs']);
const LAYER_ROLES = new Set(['primary', 'secondary']);
const TREATMENT_VALUES = new Set(['fill', 'dim']);
const STRICT_NUMERIC_RE = /^-?(\d+\.?\d*|\.\d+)$/;

const TAG_RE = /<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9-]*)\s*([^<>]*?)(\/?)\s*>/g;
const ATTR_RE =
  /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const COMMENT_RE = /<!--[\s\S]*?-->/g;

/**
 * @param {string} value
 * @returns {value is 'nonzero' | 'evenodd'}
 */
function isFillRule(value) {
  return FILL_RULE_VALUES.has(value);
}

/**
 * Parses a raw attribute string into validated geometric attributes plus
 * authoring semantics. `data-layer`/`data-treatment` are consumed here and
 * never leak into the geometric attributes. Rejects duplicate attributes
 * and non-finite numeric spellings instead of coercing them.
 *
 * @param {string} rawAttrs
 * @param {string} label
 * @param {boolean} allowSemantics
 * @param {boolean} allowViewBox
 * @returns {{ attrs: Record<string, string | number>, semantics: IconSemantics | undefined }}
 */
function parseAttributes(rawAttrs, label, allowSemantics, allowViewBox) {
  /** @type {Record<string, string | number>} */
  const attrs = {};
  /** @type {Set<string>} */
  const seen = new Set();
  /** @type {IconSemantics | undefined} */
  let semantics;
  /** @type {string | undefined} */
  let layer;
  /** @type {string | undefined} */
  let treatment;

  ATTR_RE.lastIndex = 0;
  let match;
  while ((match = ATTR_RE.exec(rawAttrs)) !== null) {
    const rawName = match[1] ?? '';
    const value = match[2] ?? match[3] ?? match[4] ?? '';
    const name = rawName.toLowerCase();

    if (name === DATA_LAYER || name === DATA_TREATMENT) {
      if (!allowSemantics) {
        throw new IconCompileError(
          label,
          `authoring attribute ${rawName} is not allowed here`,
        );
      }
      if (seen.has(name)) {
        throw new IconCompileError(label, `duplicate attribute ${rawName}`);
      }
      seen.add(name);
      if (name === DATA_LAYER) layer = value;
      else treatment = value;
      continue;
    }
    if (name.startsWith('on')) {
      throw new IconCompileError(label, `disallowed attribute ${rawName}`);
    }
    if (name === 'href' || name === 'xlink:href' || name === 'style') {
      throw new IconCompileError(label, `disallowed attribute ${rawName}`);
    }
    // viewBox is the only camelCase member of the shared allow-list; attribute
    // names are lowercased for case-insensitive matching and canonicalized
    // through ATTR_TO_PROP below. Inner elements never carry a viewBox.
    if (name === 'viewbox' && !allowViewBox) {
      throw new IconCompileError(label, `disallowed attribute ${rawName}`);
    }
    if (!ALLOWED_ATTRS.has(name) && name !== 'viewbox') {
      throw new IconCompileError(label, `disallowed attribute ${rawName}`);
    }
    const prop = ATTR_TO_PROP[name] ?? name;
    if (seen.has(prop)) {
      throw new IconCompileError(label, `duplicate attribute ${rawName}`);
    }
    seen.add(prop);
    if (NUMERIC_ATTRS.has(name)) {
      if (!STRICT_NUMERIC_RE.test(value)) {
        throw new IconCompileError(
          label,
          `non-numeric value for ${rawName}: ${value}`,
        );
      }
      attrs[prop] = Number(value);
      continue;
    }
    if (prop === 'fillRule' || prop === 'clipRule') {
      if (!isFillRule(value)) {
        throw new IconCompileError(
          label,
          `unsupported ${rawName} value: ${value}`,
        );
      }
    }
    if (prop === 'strokeLinecap' && !LINE_CAP_VALUES.has(value)) {
      throw new IconCompileError(
        label,
        `unsupported ${rawName} value: ${value}`,
      );
    }
    if (prop === 'strokeLinejoin' && !LINE_JOIN_VALUES.has(value)) {
      throw new IconCompileError(
        label,
        `unsupported ${rawName} value: ${value}`,
      );
    }
    attrs[prop] = value;
  }

  if (allowSemantics && (layer !== undefined || treatment !== undefined)) {
    if (layer === undefined) {
      throw new IconCompileError(
        label,
        `${DATA_TREATMENT} requires ${DATA_LAYER}`,
      );
    }
    if (!LAYER_ROLES.has(layer)) {
      throw new IconCompileError(
        label,
        `unsupported ${DATA_LAYER} value: ${layer}`,
      );
    }
    if (layer === 'primary') {
      if (treatment !== undefined) {
        throw new IconCompileError(
          label,
          `${DATA_TREATMENT} is only allowed on secondary layers`,
        );
      }
      semantics = { role: 'primary' };
    } else {
      if (treatment === undefined) {
        throw new IconCompileError(
          label,
          `secondary layers require ${DATA_TREATMENT}`,
        );
      }
      if (!TREATMENT_VALUES.has(treatment)) {
        throw new IconCompileError(
          label,
          `unsupported ${DATA_TREATMENT} value: ${treatment}`,
        );
      }
      semantics =
        treatment === 'fill'
          ? { role: 'secondary', treatment: 'fill' }
          : { role: 'secondary', treatment: 'dim' };
    }
  }

  return { attrs, semantics };
}

/**
 * @param {Record<string, string | number>} attrs
 * @returns {IconAttrs}
 */
function toNodeAttrs(attrs) {
  return /** @type {IconAttrs} */ (/** @type {unknown} */ (attrs));
}

/**
 * @typedef {object} OpenElement
 * @property {IconNode['tag']} tag
 * @property {Record<string, string | number>} attrs
 * @property {IconSemantics | undefined} semantics
 * @property {IconNode[]} children
 * @property {boolean} container
 */

/**
 * @param {IconNode[]} children
 * @param {IconNode['tag']} tag
 * @param {Record<string, string | number>} attrs
 * @param {IconSemantics | undefined} semantics
 * @returns {IconNode}
 */
function buildNode(children, tag, attrs, semantics) {
  if (semantics === undefined) {
    return { tag, attrs: toNodeAttrs(attrs), children };
  }
  return { tag, attrs: toNodeAttrs(attrs), children, semantics };
}

/**
 * Parses inner SVG markup into an ordered node tree. Document order is paint
 * order, including nesting. Containers (`g`, `mask`) keep their children;
 * anything else carrying children is rejected.
 *
 * @param {string} inner
 * @param {string} label
 * @returns {IconNode[]}
 */
function parseNodes(inner, label) {
  /** @type {IconNode[]} */
  const root = [];
  /** @type {OpenElement[]} */
  const stack = [];
  TAG_RE.lastIndex = 0;
  let cursor = 0;
  let match;
  while ((match = TAG_RE.exec(inner)) !== null) {
    const between = inner.slice(cursor, match.index);
    if (between.trim() !== '') {
      throw new IconCompileError(label, 'non-whitespace text is not allowed');
    }
    cursor = match.index + match[0].length;

    const isClose = match[1] === '/';
    const tag = (match[2] ?? '').toLowerCase();
    const rawAttrs = match[3] ?? '';
    const selfClosing = match[4] === '/';

    if (isClose) {
      if (rawAttrs.trim() !== '') {
        throw new IconCompileError(label, `malformed closing tag </${tag}>`);
      }
      const open = stack.pop();
      if (open?.tag !== tag) {
        throw new IconCompileError(label, `mismatched closing tag </${tag}>`);
      }
      const node = buildNode(
        open.children,
        open.tag,
        open.attrs,
        open.semantics,
      );
      if (stack.length > 0) {
        const parent = stack[stack.length - 1];
        if (parent) parent.children.push(node);
      } else {
        root.push(node);
      }
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      throw new IconCompileError(label, `disallowed tag <${tag}>`);
    }
    const nodeTag = /** @type {IconNode['tag']} */ (tag);
    const { attrs, semantics } = parseAttributes(rawAttrs, label, true, false);
    const container = CONTAINER_TAGS.has(nodeTag);
    if (selfClosing || !container) {
      const node = buildNode([], nodeTag, attrs, semantics);
      if (stack.length > 0) {
        const parent = stack.at(-1);
        if (parent) parent.children.push(node);
      } else {
        root.push(node);
      }
      if (!selfClosing && !container) {
        throw new IconCompileError(
          label,
          `non-container <${tag}> requires self-closing syntax`,
        );
      }
      continue;
    }
    if (stack.length >= MAX_NESTING_DEPTH) {
      throw new IconCompileError(
        label,
        `exceeds maximum nesting depth (${MAX_NESTING_DEPTH})`,
      );
    }
    stack.push({ tag: nodeTag, attrs, semantics, children: [], container });
  }

  const trailing = inner.slice(cursor);
  if (trailing.trim() !== '') {
    throw new IconCompileError(label, 'non-whitespace text is not allowed');
  }
  if (stack.length > 0) {
    const open = stack[stack.length - 1];
    throw new IconCompileError(
      label,
      `unclosed <${open ? open.tag : 'unknown'}> element`,
    );
  }
  return root;
}

/**
 * @param {string} source
 * @param {string} label
 * @returns {{ viewBox: string, rootPresentation: IconRootPresentation, nodes: IconNode[] }}
 */
function parseVariantSvg(source, label) {
  if (source.length > MAX_SOURCE_BYTES) {
    throw new IconCompileError(
      label,
      `exceeds maximum source size (${MAX_SOURCE_BYTES} bytes)`,
    );
  }
  if (UNSAFE_RE.test(source)) {
    throw new IconCompileError(label, 'unsafe SVG content detected');
  }
  const withoutComments = source.replace(COMMENT_RE, '');
  const svgMatch = RegExp(/<svg([^<>]*)>([\s\S]*)<\/\s*svg\s*>/i).exec(
    withoutComments,
  );
  if (!svgMatch) {
    throw new IconCompileError(label, 'root <svg> element not found');
  }
  // xmlns is a serialization artifact, not part of the icon model.
  const rootAttrs = (svgMatch[1] ?? '').replace(
    /\s+xmlns(?::[a-zA-Z]+)?="[^"]*"/g,
    '',
  );
  const inner = (svgMatch[2] ?? '').trim();

  // Re-test after comment stripping: UNSAFE_RE classes split across a comment
  // rejoin here (e.g. java<!-- -->script:). Values stay verbatim otherwise.
  if (UNSAFE_RE.test(withoutComments)) {
    throw new IconCompileError(label, 'unsafe SVG content detected');
  }
  const { attrs } = parseAttributes(rootAttrs, label, false, true);
  if (!('viewBox' in attrs)) {
    throw new IconCompileError(label, 'root <svg> requires a viewBox');
  }
  const viewBox = String(attrs['viewBox']);
  for (const key of Object.keys(attrs)) {
    if (key === 'viewBox') continue;
    if (!ROOT_PRESENTATION_KEYS.has(key)) {
      throw new IconCompileError(label, `disallowed root attribute ${key}`);
    }
  }
  /** @type {Record<string, string | number>} */
  const presentation = {};
  for (const key of ROOT_PRESENTATION_KEYS) {
    if (key in attrs) {
      const value = attrs[key];
      if (value === undefined) continue;
      if (key === 'strokeWidth') {
        if (!STRICT_NUMERIC_RE.test(String(value))) {
          throw new IconCompileError(
            label,
            `non-numeric root stroke-width: ${value}`,
          );
        }
        presentation['strokeWidth'] = Number(value);
      } else {
        presentation[key] = String(value);
      }
    }
  }
  /** @type {IconRootPresentation} */
  const rootPresentation = /** @type {IconRootPresentation} */ (
    /** @type {unknown} */ (presentation)
  );

  return { viewBox, rootPresentation, nodes: parseNodes(inner, label) };
}

/**
 * Availability with no synthetic derivation: a variant exists only with
 * authored art. Former transitional `fillable` synthesis (bookmark solid /
 * duotone, contrast solid) was removed in D.2; missing variants are
 * `absent` and resolve to Outline at consumption time.
 *
 * @param {boolean} hasFile
 * @returns {import('../../packages/icons/src/model/index.js').SolarisIconArtworkAvailability}
 */
function availabilityForVariant(hasFile) {
  if (hasFile) return 'dedicated';
  return 'absent';
}

/**
 * Validates internal references of one artwork: every id is unique, every
 * local `url(#...)` reference resolves, and `mask` references resolve to a
 * `<mask>` element. External references have no legitimate use in the
 * collection and are rejected. Resolution is source integrity only;
 * per-instance isolation stays a renderer responsibility.
 *
 * @param {IconNode[]} nodes
 * @param {string} label
 */
function validateInternalRefs(nodes, label) {
  /** @type {Map<string, string>} */
  const ids = new Map();
  /** @type {Array<{ target: string, kind: string }>} */
  const refs = [];
  /** @type {IconNode[]} */
  const stack = [...nodes];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    const id = node.attrs['id'];
    if (id !== undefined) {
      const key = String(id);
      if (ids.has(key)) {
        throw new IconCompileError(label, `duplicate id "${key}"`);
      }
      ids.set(key, node.tag);
    }
    for (const [key, value] of Object.entries(node.attrs)) {
      if (typeof value !== 'string') continue;
      // The url() function name is ASCII case-insensitive; fragment targets
      // stay case-sensitive. Anything that is not exactly url(#...) fails
      // closed here.
      if (!value.toLowerCase().includes('url(')) continue;
      const local = /^url\(#([^)]+)\)$/i.exec(value);
      if (!local) {
        throw new IconCompileError(
          label,
          `external reference is not allowed: ${key}="${value}"`,
        );
      }
      refs.push({ target: local[1] ?? '', kind: key });
    }
    for (const child of node.children) stack.push(child);
  }
  for (const ref of refs) {
    const tag = ids.get(ref.target);
    if (tag === undefined) {
      throw new IconCompileError(
        label,
        `unresolved reference "#${ref.target}"`,
      );
    }
    if (ref.kind === 'mask' && tag !== 'mask') {
      throw new IconCompileError(
        label,
        `mask reference "#${ref.target}" does not resolve to a <mask> element`,
      );
    }
  }
}

/**
 * An artwork carries authored semantics only when at least one node declares
 * it explicitly. Anything else is legacy-unconfirmed: absence of markup must
 * never authorize unproven customization.
 *
 * @param {IconNode[]} nodes
 * @returns {import('../../packages/icons/src/model/index.js').SolarisIconSemanticsProvenance}
 */
function semanticsProvenance(nodes) {
  /** @type {IconNode[]} */
  const stack = [...nodes];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    if (node.semantics !== undefined) return 'authored';
    for (const child of node.children) stack.push(child);
  }
  return 'legacy-unconfirmed';
}

/**
 * @param {unknown} value
 */
function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return;
  }
  if (Array.isArray(value)) {
    for (const entry of value) deepFreeze(entry);
  } else {
    for (const entry of Object.values(value)) deepFreeze(entry);
  }
  Object.freeze(value);
}

/**
 * @param {IconNode} node
 * @returns {string}
 */
function canonicalKey(node) {
  const record = /** @type {Record<string, string | number>} */ (
    /** @type {unknown} */ (node.attrs)
  );
  const entries = Object.keys(record)
    .sort((a, b) => a.localeCompare(b))
    .map((key) => `${key}=${String(record[key])}`);
  const semantics =
    node.semantics === undefined
      ? ''
      : node.semantics.role === 'secondary'
        ? `secondary:${node.semantics.treatment}`
        : 'primary';
  const children = node.children
    .map(
      /**
       * @param {IconNode} child
       * @returns {string}
       */
      (child) => canonicalKey(child),
    )
    .join(',');
  return `${node.tag}|${entries.join(';')}|${semantics}|[${children}]`;
}

/**
 * Structural interning pool. Nodes that are deeply identical (tag,
 * attributes, semantics, children) share a frozen reference. Identity is a
 * memory optimization only: trees stay logically independent and immutable,
 * so sharing never merges presentation, grouping, or reference contexts.
 *
 * @returns {{ intern: (node: IconNode) => IconNode, size: () => number, hits: () => number }}
 */
export function createInternPool() {
  /** @type {Map<string, IconNode>} */
  const entries = new Map();
  let hits = 0;
  return {
    intern(node) {
      const key = canonicalKey(node);
      const existing = entries.get(key);
      if (existing) {
        hits += 1;
        return existing;
      }
      deepFreeze(node);
      entries.set(key, node);
      return node;
    },
    size() {
      return entries.size;
    },
    hits() {
      return hits;
    },
  };
}

/**
 * @typedef {object} InternPool
 * @property {(node: IconNode) => IconNode} intern
 * @property {() => number} size
 * @property {() => number} hits
 */

/**
 * @param {InternPool} pool
 * @param {IconNode[]} nodes
 * @returns {IconNode[]}
 */
function internAll(pool, nodes) {
  return nodes.map((node) =>
    pool.intern({
      ...node,
      children: internAll(pool, [...node.children]),
    }),
  );
}

/**
 * @param {string} name
 * @param {IconMetadata} metadata
 * @param {{ outline: string, solid?: string, duotone?: string }} sources
 * @param {{ conceptNames?: Set<string>, aliasOwners?: Map<string, string>, pool?: InternPool }} [options]
 * @returns {IconConcept}
 */
export function compileConcept(name, metadata, sources, options) {
  /** @type {string[]} */
  const problems = [];
  validateIconJson(
    name,
    metadata,
    options?.conceptNames ?? new Set([name]),
    options?.aliasOwners ?? new Map(),
    /**
     * @param {string} message
     */
    (message) => {
      problems.push(message);
    },
  );
  if (problems.length > 0) {
    throw new IconCompileError(name, problems.join('; '));
  }

  if (sources.outline === undefined) {
    throw new IconCompileError(name, 'missing outline.svg', 'outline');
  }

  const innerPool = options?.pool ?? createInternPool();
  /** @type {Partial<Record<IconVariant, IconArtwork>>} */
  const artworks = {};

  const outline = parseVariantSvg(sources.outline, `${name}/outline.svg`);
  if (outline.viewBox !== metadata.legacy.viewBox) {
    throw new IconCompileError(
      name,
      `viewBox mismatch (svg=${outline.viewBox} meta=${metadata.legacy.viewBox})`,
      'outline',
    );
  }
  validateInternalRefs(outline.nodes, `${name}/outline.svg`);
  artworks['outline'] = {
    variant: 'outline',
    viewBox: outline.viewBox,
    rootPresentation: outline.rootPresentation,
    semanticsProvenance: semanticsProvenance(outline.nodes),
    nodes: internAll(innerPool, outline.nodes),
  };

  for (const variant of /** @type {IconVariant[]} */ (['solid', 'duotone'])) {
    const source = sources[variant];
    if (source === undefined) continue;
    const parsed = parseVariantSvg(source, `${name}/${variant}.svg`);
    validateInternalRefs(parsed.nodes, `${name}/${variant}.svg`);
    artworks[variant] = {
      variant,
      viewBox: parsed.viewBox,
      rootPresentation: parsed.rootPresentation,
      semanticsProvenance: semanticsProvenance(parsed.nodes),
      nodes: internAll(innerPool, parsed.nodes),
    };
  }

  /** @type {IconAvailability} */
  const availability = {
    outline: 'dedicated',
    solid: availabilityForVariant(sources.solid !== undefined),
    duotone: availabilityForVariant(sources.duotone !== undefined),
  };

  /** @type {IconConcept} */
  const concept = { name, metadata, availability, artworks };
  deepFreeze(concept);
  return concept;
}

/**
 * Reads a collection source file only after verifying access, kind, size,
 * and confinement. `lstatSync` (never following links) rejects symbolic
 * links outright; size is checked before `readFileSync`; and the resolved
 * real path must stay inside the resolved collection root, so sources
 * cannot escape the authorized directory through nested links. Failures
 * report the offending concept, variant, and file instead of reaching the
 * parser or throwing a raw system error. The parser keeps its own
 * post-read size check as defense in depth (string length after decoding
 * can differ from byte size).
 *
 * @param {string} conceptDir
 * @param {string} fileName
 * @param {string} name
 * @param {string} variant
 * @param {string} rootReal
 * @returns {string}
 */
function readSourceBytes(conceptDir, fileName, name, variant, rootReal) {
  const fullPath = path.join(conceptDir, fileName);
  /** @type {import('node:fs').Stats} */
  let entry;
  try {
    entry = fs.lstatSync(fullPath);
  } catch {
    throw new IconCompileError(
      name,
      `cannot access source "${fileName}"`,
      variant,
    );
  }
  if (entry.isSymbolicLink()) {
    throw new IconCompileError(
      name,
      `symbolic links are not allowed: "${fileName}"`,
      variant,
    );
  }
  if (!entry.isFile()) {
    throw new IconCompileError(
      name,
      `unexpected source "${fileName}"`,
      variant,
    );
  }
  if (entry.size > MAX_SOURCE_BYTES) {
    throw new IconCompileError(
      name,
      `exceeds maximum source size (${MAX_SOURCE_BYTES} bytes)`,
      variant,
    );
  }
  let realPath;
  try {
    realPath = fs.realpathSync(fullPath);
  } catch {
    throw new IconCompileError(
      name,
      `cannot access source "${fileName}"`,
      variant,
    );
  }
  const relative = path.relative(rootReal, realPath);
  if (
    relative === '' ||
    relative.startsWith('..') ||
    path.isAbsolute(relative)
  ) {
    throw new IconCompileError(
      name,
      `source "${fileName}" escapes the collection directory`,
      variant,
    );
  }
  try {
    return fs.readFileSync(fullPath, 'utf-8');
  } catch {
    throw new IconCompileError(
      name,
      `cannot read source "${fileName}"`,
      variant,
    );
  }
}

/**
 * @param {string} collectionDir
 * @returns {{ concepts: IconConcept[], stats: { concepts: number, dedicatedArtworks: number, syntheticSolid: number, syntheticDuotone: number, internEntries: number, internHits: number } }}
 */
export function compileCollection(collectionDir) {
  return compileCollectionWithSources(collectionDir).result;
}

/**
 * Compiles the collection and retains the verified raw sources so the
 * Angular projection can reuse the exact dedicated inner markup without a
 * second parse. Sources are read once, size-checked before reading, and
 * parsed once by the compiler. Symbolic links are rejected at every level
 * and resolved paths must stay inside the collection root.
 *
 * @param {string} collectionDir
 * @returns {{ result: { concepts: IconConcept[], stats: { concepts: number, dedicatedArtworks: number, syntheticSolid: number, syntheticDuotone: number, internEntries: number, internHits: number } }, sources: Record<string, { outline: string, solid?: string, duotone?: string }> }}
 */
export function compileCollectionWithSources(collectionDir) {
  /** @type {import('node:fs').Dirent[]} */
  let topEntries;
  /** @type {string} */
  let rootReal;
  try {
    topEntries = fs.readdirSync(collectionDir, { withFileTypes: true });
    rootReal = fs.realpathSync(collectionDir);
  } catch {
    throw new IconCompileError(
      'collection',
      'cannot access collection directory',
    );
  }
  for (const entry of topEntries) {
    if (entry.isSymbolicLink()) {
      throw new IconCompileError(
        entry.name,
        `symbolic links are not allowed: "${entry.name}" (only real concept directories allowed)`,
      );
    }
    if (!entry.isDirectory()) {
      throw new IconCompileError(
        entry.name,
        `unexpected entry "${entry.name}": only concept directories allowed`,
      );
    }
  }
  const conceptNames = topEntries
    .map((entry) => entry.name)
    .sort((a, b) =>
      `${a}.svg` < `${b}.svg` ? -1 : `${a}.svg` > `${b}.svg` ? 1 : 0,
    );
  const conceptNameSet = new Set(conceptNames);
  /** @type {Map<string, string>} */
  const aliasOwners = new Map();
  const pool = createInternPool();
  /** @type {IconConcept[]} */
  const concepts = [];

  /** @type {Record<string, { outline: string, solid?: string, duotone?: string }>} */
  const sourcesByName = {};
  for (const name of conceptNames) {
    if (!NAME_RE.test(name)) {
      throw new IconCompileError(name, 'invalid icon name');
    }
    const conceptDir = path.join(collectionDir, name);
    /** @type {import('node:fs').Dirent[]} */
    let conceptEntries;
    try {
      conceptEntries = fs.readdirSync(conceptDir, { withFileTypes: true });
    } catch {
      throw new IconCompileError(name, 'cannot access concept directory');
    }
    for (const entry of conceptEntries) {
      if (entry.isSymbolicLink()) {
        throw new IconCompileError(
          name,
          `symbolic links are not allowed: "${entry.name}"`,
        );
      }
      if (entry.isDirectory() || !CONCEPT_FILES.has(entry.name)) {
        throw new IconCompileError(
          name,
          `unexpected entry "${entry.name}": only icon.json and outline/solid/duotone.svg allowed`,
        );
      }
    }
    const metaPath = path.join(conceptDir, 'icon.json');
    if (!fs.existsSync(metaPath)) {
      throw new IconCompileError(name, 'missing icon.json');
    }
    const metaRaw = readSourceBytes(
      conceptDir,
      'icon.json',
      name,
      'icon.json',
      rootReal,
    );
    if (metaRaw.length > MAX_SOURCE_BYTES) {
      throw new IconCompileError(
        name,
        `exceeds maximum source size (${MAX_SOURCE_BYTES} bytes)`,
        'icon.json',
      );
    }
    let metadata;
    try {
      metadata = /** @type {IconMetadata} */ (JSON.parse(metaRaw));
    } catch {
      throw new IconCompileError(name, 'meta JSON is invalid');
    }
    const outlinePath = path.join(conceptDir, 'outline.svg');
    if (!fs.existsSync(outlinePath)) {
      throw new IconCompileError(name, 'missing outline.svg');
    }
    /** @type {{ outline: string, solid?: string, duotone?: string }} */
    const sources = {
      outline: readSourceBytes(
        conceptDir,
        'outline.svg',
        name,
        'outline',
        rootReal,
      ),
    };
    const solidPath = path.join(conceptDir, 'solid.svg');
    if (fs.existsSync(solidPath)) {
      sources.solid = readSourceBytes(
        conceptDir,
        'solid.svg',
        name,
        'solid',
        rootReal,
      );
    }
    const duotonePath = path.join(conceptDir, 'duotone.svg');
    if (fs.existsSync(duotonePath)) {
      sources.duotone = readSourceBytes(
        conceptDir,
        'duotone.svg',
        name,
        'duotone',
        rootReal,
      );
    }
    concepts.push(
      compileConcept(name, metadata, sources, {
        conceptNames: conceptNameSet,
        aliasOwners,
        pool,
      }),
    );
    sourcesByName[name] = { ...sources };
  }

  let dedicatedArtworks = 0;
  let syntheticSolid = 0;
  let syntheticDuotone = 0;
  for (const concept of concepts) {
    dedicatedArtworks += Object.keys(concept.artworks).length;
    if (concept.availability.solid === 'synthetic') syntheticSolid += 1;
    if (concept.availability.duotone === 'synthetic') syntheticDuotone += 1;
  }

  return {
    result: {
      concepts,
      stats: {
        concepts: concepts.length,
        dedicatedArtworks,
        syntheticSolid,
        syntheticDuotone,
        internEntries: pool.size(),
        internHits: pool.hits(),
      },
    },
    sources: sourcesByName,
  };
}
