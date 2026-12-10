export const NAME_RE = /^[a-z0-9-]+$/;

export const CLASSES = new Set(['fillable', 'redrawable', 'stroke-only']);

export const ALLOWED_TAGS = new Set([
  'g',
  'mask',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
]);

export const ALLOWED_ATTRS = new Set([
  'id',
  'mask',
  'd',
  'points',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'width',
  'height',
  'fill',
  'fill-rule',
  'fill-opacity',
  'clip-rule',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-opacity',
  'opacity',
  'transform',
  'viewBox',
]);

export const UNSAFE_RE =
  /<\s*script|foreignObject|<use[\s>]|javascript:|data:text\/html|expression\s*\(|\son\w+\s*=/i;

export const LOCALES = ['en-US', 'pt-BR', 'es-419'];

export const TOP_LEVEL_KEYS = new Set([
  'categories',
  'description',
  'keywords',
  'provenance',
  'aliases',
  'artworkNotes',
  'deprecated',
  'replacement',
  'legacy',
]);

export const LEGACY_KEYS = new Set([
  'class',
  'viewBox',
  'availableVariants',
  'keywords',
]);

export const VARIANT_VALUES = new Set(['outline', 'solid', 'duotone']);

export const NUMERIC_ATTRS = new Set([
  'cx',
  'cy',
  'r',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'width',
  'height',
  'rx',
  'ry',
  'stroke-width',
]);

export const ATTR_TO_PROP = /** @type {Record<string, string>} */ ({
  'fill-rule': 'fillRule',
  'fill-opacity': 'fillOpacity',
  'clip-rule': 'clipRule',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-opacity': 'strokeOpacity',
  viewbox: 'viewBox',
});

/**
 * @param {unknown} value
 * @returns {value is string}
 */
function isNonEmptyString(value) {
  return typeof value === 'string' && value.length > 0;
}

/**
 * Validates an untrusted icon.json payload. The `any` input type is
 * deliberate: runtime shape checking below is the contract enforcement.
 *
 * @param {string} name
 * @param {any} icon
 * @param {Set<string>} conceptNames
 * @param {Map<string, string>} aliasOwners
 * @param {(message: string) => void} onError
 * @returns {boolean}
 */

export function validateIconJson(
  name,
  icon,
  conceptNames,
  aliasOwners,
  onError,
) {
  let valid = true;
  /**
   * @param {string} msg
   */
  const invalid = (msg) => {
    onError(`${name}: ${msg}`);
    valid = false;
  };
  if (!icon || typeof icon !== 'object' || Array.isArray(icon)) {
    invalid('icon.json must be an object');
    return false;
  }
  for (const key of Object.keys(icon)) {
    if (!TOP_LEVEL_KEYS.has(key)) invalid(`unexpected field ${key}`);
  }
  if (
    !Array.isArray(icon.categories) ||
    icon.categories.length === 0 ||
    /** @type {any[]} */ (icon.categories).some((c) => !isNonEmptyString(c))
  ) {
    invalid('categories must be a non-empty string array');
  }
  for (const locale of LOCALES) {
    if (!isNonEmptyString(icon.description?.[locale])) {
      invalid(`description.${locale} must be a non-empty string`);
    }
  }
  for (const locale of LOCALES) {
    const list = icon.keywords?.[locale];
    if (
      !Array.isArray(list) ||
      list.length === 0 ||
      list.some((k) => !isNonEmptyString(k)) ||
      new Set(list).size !== list.length
    ) {
      invalid(`keywords.${locale} must be a non-empty unique string array`);
    }
  }
  if (!isNonEmptyString(icon.provenance)) {
    invalid('provenance must be a non-empty string');
  }
  if (icon.aliases !== undefined) {
    if (
      !Array.isArray(icon.aliases) ||
      /** @type {any[]} */ (icon.aliases).some((a) => !isNonEmptyString(a))
    ) {
      invalid('aliases must be a string array');
    } else {
      for (const alias of icon.aliases) {
        if (conceptNames.has(alias)) {
          invalid(`alias collides with concept name: ${alias}`);
        } else if (aliasOwners.has(alias)) {
          invalid(`alias collides with ${aliasOwners.get(alias)}: ${alias}`);
        } else {
          aliasOwners.set(alias, name);
        }
      }
    }
  }
  if (icon.artworkNotes !== undefined && !isNonEmptyString(icon.artworkNotes)) {
    invalid('artworkNotes must be a non-empty string');
  }
  if (icon.deprecated !== undefined && typeof icon.deprecated !== 'boolean') {
    invalid('deprecated must be a boolean');
  }
  if (icon.replacement !== undefined) {
    if (!isNonEmptyString(icon.replacement)) {
      invalid('replacement must be a non-empty string');
    } else if (icon.replacement === name) {
      invalid('replacement must not reference the concept itself');
    } else if (!conceptNames.has(icon.replacement)) {
      invalid(`replacement references unknown concept: ${icon.replacement}`);
    }
  }
  const legacy = icon.legacy;
  if (!legacy || typeof legacy !== 'object' || Array.isArray(legacy)) {
    invalid('legacy must be an object');
    return false;
  }
  for (const key of Object.keys(legacy)) {
    if (!LEGACY_KEYS.has(key)) invalid(`unexpected legacy field ${key}`);
  }
  if (!CLASSES.has(legacy.class)) {
    invalid('legacy.class must be fillable|redrawable|stroke-only');
  }
  if (!isNonEmptyString(legacy.viewBox)) {
    invalid('legacy.viewBox must be a non-empty string');
  }
  if (
    !Array.isArray(legacy.availableVariants) ||
    /** @type {any[]} */ (legacy.availableVariants).some(
      (v) => !VARIANT_VALUES.has(v),
    )
  ) {
    invalid(
      'legacy.availableVariants must be an array of outline|solid|duotone',
    );
  }
  if (
    !Array.isArray(legacy.keywords) ||
    /** @type {any[]} */ (legacy.keywords).some((k) => typeof k !== 'string')
  ) {
    invalid('legacy.keywords must be a string array');
  }
  return valid;
}

/**
 * @param {string} label
 * @param {string} filePath
 * @param {(message: string) => void} onError
 * @param {(filePath: string) => string} readFile
 * @returns {string | null}
 */
export function readInner(label, filePath, onError, readFile) {
  const raw = readFile(filePath);
  if (UNSAFE_RE.test(raw)) {
    onError(`${label}: unsafe SVG content detected`);
    return null;
  }
  // Re-test after comment stripping: UNSAFE_RE classes split across a comment
  // rejoin here and must not reach the pipeline. The returned markup is
  // untouched; this only closes the smuggling vector.
  const stripped = raw.replace(/<!--[\s\S]*?-->/g, '');
  if (stripped !== raw && UNSAFE_RE.test(stripped)) {
    onError(`${label}: unsafe SVG content detected`);
    return null;
  }
  const svgMatch = raw.match(/<svg([^<>]*)>([\s\S]*)<\/\s*svg\s*>/i);
  if (!svgMatch) {
    onError(`${label}: root <svg> element not found`);
    return null;
  }
  const inner = svgMatch[2].trim();
  const tagRe = /<\s*\/?\s*([a-zA-Z][a-zA-Z0-9-]*)([^<>]*)/g;
  let tm;
  while ((tm = tagRe.exec(inner)) !== null) {
    if (!ALLOWED_TAGS.has(tm[1].toLowerCase())) {
      onError(`${label}: disallowed tag <${tm[1]}>`);
      return null;
    }
    const attrRe =
      /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g;
    let am;
    while ((am = attrRe.exec(tm[2])) !== null) {
      const attrName = am[1].toLowerCase();
      if (
        attrName.startsWith('on') ||
        attrName === 'href' ||
        attrName === 'xlink:href' ||
        attrName === 'style'
      ) {
        onError(`${label}: disallowed attribute ${am[1]}`);
        return null;
      }
      if (!ALLOWED_ATTRS.has(attrName)) {
        onError(`${label}: disallowed attribute ${am[1]}`);
        return null;
      }
    }
  }
  return inner;
}

/**
 * @param {string} name
 * @returns {string[]}
 */
export function nameTokens(name) {
  return name.split('-').filter((t) => t.length > 0 && !/^\d+$/.test(t));
}

/**
 * @param {string} raw
 * @param {string} name
 * @returns {string | undefined}
 */
export function rootAttr(raw, name) {
  const m = raw.match(new RegExp(`${name}="([^"]+)"`));
  return m ? m[1] : undefined;
}
