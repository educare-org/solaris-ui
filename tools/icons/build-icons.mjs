import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(__dirname, '..', '..');
const collectionDir = path.join(
  workspaceRoot,
  'packages',
  'icons',
  'src',
  'collection',
);
const outDir = path.join(
  workspaceRoot,
  'packages',
  'angular',
  'src',
  'lib',
  'services',
  'icon',
  'icons',
  'generated',
);

const NAME_RE = /^[a-z0-9-]+$/;
const CLASSES = new Set(['fillable', 'redrawable', 'stroke-only']);
const ALLOWED_TAGS = new Set([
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
const ALLOWED_ATTRS = new Set([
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
const UNSAFE_RE =
  /<\s*script|foreignObject|<use[\s>]|javascript:|data:text\/html|expression\s*\(|\son\w+\s*=/i;

const errors = [];

function fail(msg) {
  errors.push(msg);
}

const LOCALES = ['en-US', 'pt-BR', 'es-419'];
const TOP_LEVEL_KEYS = new Set([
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
const LEGACY_KEYS = new Set([
  'class',
  'viewBox',
  'availableVariants',
  'keywords',
]);
const VARIANT_VALUES = new Set(['outline', 'solid', 'duotone']);
const aliasOwners = new Map();

function isNonEmptyString(value) {
  return typeof value === 'string' && value.length > 0;
}

function validateIconJson(name, icon, conceptNames) {
  let valid = true;
  const invalid = (msg) => {
    fail(`${name}: ${msg}`);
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
    icon.categories.some((c) => !isNonEmptyString(c))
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
      icon.aliases.some((a) => !isNonEmptyString(a))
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
    legacy.availableVariants.some((v) => !VARIANT_VALUES.has(v))
  ) {
    invalid(
      'legacy.availableVariants must be an array of outline|solid|duotone',
    );
  }
  if (
    !Array.isArray(legacy.keywords) ||
    legacy.keywords.some((k) => typeof k !== 'string')
  ) {
    invalid('legacy.keywords must be a string array');
  }
  return valid;
}

function readInner(label, filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  if (UNSAFE_RE.test(raw)) {
    fail(`${label}: unsafe SVG content detected`);
    return null;
  }
  const svgMatch = raw.match(/<svg([^<>]*)>([\s\S]*)<\/\s*svg\s*>/i);
  if (!svgMatch) {
    fail(`${label}: root <svg> element not found`);
    return null;
  }
  const inner = svgMatch[2].trim();
  const tagRe = /<\s*\/?\s*([a-zA-Z][a-zA-Z0-9-]*)([^<>]*)/g;
  let tm;
  while ((tm = tagRe.exec(inner)) !== null) {
    if (!ALLOWED_TAGS.has(tm[1].toLowerCase())) {
      fail(`${label}: disallowed tag <${tm[1]}>`);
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
        fail(`${label}: disallowed attribute ${am[1]}`);
        return null;
      }
      if (!ALLOWED_ATTRS.has(attrName)) {
        fail(`${label}: disallowed attribute ${am[1]}`);
        return null;
      }
    }
  }
  return inner;
}

function nameTokens(name) {
  return name.split('-').filter((t) => t.length > 0 && !/^\d+$/.test(t));
}

const NUMERIC_ATTRS = new Set([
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

const ATTR_TO_PROP = {
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
};

function innerToElements(inner) {
  const elements = [];
  const tagRe = /<([a-zA-Z][a-zA-Z0-9-]*)([^<>]*)\/?>/g;
  let tm;
  while ((tm = tagRe.exec(inner)) !== null) {
    const tag = tm[1];
    if (tag.startsWith('/')) continue;
    if (tag === 'g' || tag === 'mask' || tag === 'svg') continue;
    const el = { type: tag };
    const attrRe =
      /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let am;
    while ((am = attrRe.exec(tm[2])) !== null) {
      const rawName = am[1];
      if (rawName.startsWith('on')) continue;
      const value = am[2] ?? am[3] ?? am[4] ?? '';
      const prop = ATTR_TO_PROP[rawName] ?? rawName;
      el[prop] = NUMERIC_ATTRS.has(rawName) ? Number(value) : value;
    }
    elements.push(el);
  }
  return elements;
}

function rootAttr(raw, name) {
  const m = raw.match(new RegExp(`${name}="([^"]+)"`));
  return m ? m[1] : undefined;
}

// Legacy filename ordering ('<name>.svg') preserved so generated output order is unchanged.
const conceptNames = fs
  .readdirSync(collectionDir)
  .filter((entry) => fs.statSync(path.join(collectionDir, entry)).isDirectory())
  .sort((a, b) =>
    `${a}.svg` < `${b}.svg` ? -1 : `${a}.svg` > `${b}.svg` ? 1 : 0,
  );
const metadata = {};
const solids = {};
const duotones = {};
const definitions = [];
const conceptNameSet = new Set(conceptNames);

for (const name of conceptNames) {
  const conceptDir = path.join(collectionDir, name);
  if (!fs.statSync(conceptDir).isDirectory()) {
    fail(
      `${name}: expected a concept directory in packages/icons/src/collection`,
    );
    continue;
  }
  if (!NAME_RE.test(name)) {
    fail(`${name}: invalid icon name (must match ^[a-z0-9-]+$)`);
    continue;
  }
  const metaPath = path.join(conceptDir, 'icon.json');
  if (!fs.existsSync(metaPath)) {
    fail(`${name}: missing icon.json`);
    continue;
  }
  let icon;
  try {
    icon = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
  } catch {
    fail(`${name}: meta JSON is invalid`);
    continue;
  }
  if (!validateIconJson(name, icon, conceptNameSet)) continue;
  // Legacy compatibility projection: the current pipeline and public
  // contracts consume the pre-A.3 metadata shape.
  const meta = {
    categories: icon.categories,
    keywords: icon.legacy.keywords,
    aliases: icon.aliases ?? [],
    class: icon.legacy.class,
    viewBox: icon.legacy.viewBox,
  };
  const outlinePath = path.join(conceptDir, 'outline.svg');
  if (!fs.existsSync(outlinePath)) {
    fail(`${name}: missing outline.svg`);
    continue;
  }
  const inner = readInner(`${name}/outline.svg`, outlinePath);
  if (inner === null) continue;
  if (meta.viewBox) {
    const raw = fs.readFileSync(outlinePath, 'utf-8');
    const vb = raw.match(/viewBox="([^"]+)"/);
    if (vb && vb[1] !== meta.viewBox) {
      fail(`${name}: viewBox mismatch (svg=${vb[1]} meta=${meta.viewBox})`);
      continue;
    }
  }

  const outlineRaw = fs.readFileSync(outlinePath, 'utf-8');
  const layerStrokeWidth =
    (outlineRaw.match(/stroke-width="([^"]+)"/) || [])[1] ?? '2';
  const layerLinecap =
    (outlineRaw.match(/stroke-linecap="([^"]+)"/) || [])[1] ?? 'round';
  const layerLinejoin =
    (outlineRaw.match(/stroke-linejoin="([^"]+)"/) || [])[1] ?? 'round';

  const availableVariants = ['outline'];
  const solidPath = path.join(conceptDir, 'solid.svg');
  const duotonePath = path.join(conceptDir, 'duotone.svg');
  if (fs.existsSync(solidPath)) {
    const solidInner = readInner(`${name}/solid.svg`, solidPath);
    if (solidInner === null) continue;
    solids[name] = solidInner;
    availableVariants.push('solid');
  } else if (meta.class === 'fillable') {
    solids[name] = inner;
    availableVariants.push('solid');
  }
  if (fs.existsSync(duotonePath)) {
    const duotoneInner = readInner(`${name}/duotone.svg`, duotonePath);
    if (duotoneInner === null) continue;
    duotones[name] = duotoneInner;
    availableVariants.push('duotone');
  } else if (meta.class === 'fillable') {
    duotones[name] =
      `<g fill="currentColor" opacity="0.25">${inner}</g>` +
      `<g fill="none" stroke="currentColor" stroke-width="${layerStrokeWidth}" ` +
      `stroke-linecap="${layerLinecap}" stroke-linejoin="${layerLinejoin}">${inner}</g>`;
    availableVariants.push('duotone');
  }

  const keywords = [
    ...new Set([...(meta.keywords ?? []), ...nameTokens(name)]),
  ];
  const definition = { name, viewBox: meta.viewBox };
  const rootFill = rootAttr(outlineRaw, 'fill');
  const rootStroke = rootAttr(outlineRaw, 'stroke');
  const rootStrokeWidth = rootAttr(outlineRaw, 'stroke-width');
  const rootLinecap = rootAttr(outlineRaw, 'stroke-linecap');
  const rootLinejoin = rootAttr(outlineRaw, 'stroke-linejoin');
  if (rootFill !== undefined) definition.fill = rootFill;
  if (rootStroke !== undefined) definition.stroke = rootStroke;
  if (rootStrokeWidth !== undefined)
    definition.strokeWidth = Number(rootStrokeWidth);
  if (rootLinecap !== undefined) definition.strokeLinecap = rootLinecap;
  if (rootLinejoin !== undefined) definition.strokeLinejoin = rootLinejoin;
  definition.elements = innerToElements(inner);
  definitions.push(definition);
  metadata[name] = {
    categories: meta.categories,
    keywords,
    aliases: meta.aliases ?? [],
    class: meta.class,
    availableVariants,
  };
}

if (errors.length > 0) {
  console.error('\n=== icons:build ===');
  for (const e of errors) console.error(`  [ERROR] ${e}`);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
const header =
  '// Generated by tools/icons/build-icons.mjs. Do not edit manually.\n';
function writeMap(fileName, exportName, map, typeImport) {
  fs.writeFileSync(
    path.join(outDir, fileName),
    header +
      (typeImport ? `${typeImport}\n\n` : '') +
      `export const ${exportName}: Record<string, string> = ` +
      JSON.stringify(map, null, 2) +
      ';\n',
  );
}
fs.writeFileSync(
  path.join(outDir, 'solaris-icons-metadata.ts'),
  header +
    "import type { SolarisIconMetadata } from '../../model/solaris-icon-variant.types';\n\n" +
    'export const SOLARIS_ICONS_METADATA: Record<string, SolarisIconMetadata> = ' +
    JSON.stringify(metadata, null, 2) +
    ';\n',
);
writeMap('solaris-icons-solid-svg.ts', 'SOLARIS_SOLID_SVG', solids);
writeMap('solaris-icons-duotone-svg.ts', 'SOLARIS_DUOTONE_SVG', duotones);
fs.writeFileSync(
  path.join(outDir, 'solaris-icons-generated.ts'),
  header +
    "import type { SolarisIconDefinition } from '../../model/solaris-icon-definition.interface';\n\n" +
    'export const SOLARIS_GENERATED_ICONS: SolarisIconDefinition[] = ' +
    JSON.stringify(definitions, null, 2) +
    ';\n',
);
const withSolid = Object.keys(solids).length;
const withDuotone = Object.keys(duotones).length;
console.log(
  `icons:build ok — ${Object.keys(metadata).length} icons validated (${withSolid} solid, ${withDuotone} duotone).`,
);
