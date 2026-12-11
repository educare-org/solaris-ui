import fs from 'node:fs';
import path from 'node:path';

import { compileConcept, IconCompileError } from './icon-compiler.mjs';
import {
  CliUsageError,
  EXIT_ERROR,
  EXIT_OK,
  EXIT_USAGE,
  IconValidationError,
  assertAllowedFlags,
  conceptDirFor,
  isVariant,
  loadCollectionIndex,
  parseArgs,
  readTextFile,
  runMain,
} from './icon-cli-shared.mjs';

export const EMPTY_OUTLINE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"></svg>\n';

export const EMPTY_DUOTONE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"></svg>\n';

export const EMPTY_SOLID_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"></svg>\n';

/**
 * @param {'outline' | 'solid' | 'duotone'} variant
 * @returns {string}
 */
export function emptyScaffoldForVariant(variant) {
  if (variant === 'solid') return EMPTY_SOLID_SVG;
  if (variant === 'duotone') return EMPTY_DUOTONE_SVG;
  return EMPTY_OUTLINE_SVG;
}

const HELP = `icons:new — author a new icon concept or add a variant

Usage:
  pnpm icons:new <name>
  pnpm icons:new <name> --from ./rocket.svg
  pnpm icons:new <name> --variant solid
  pnpm icons:new <name> --variant solid --from ./rocket-solid.svg
  pnpm icons:new <name> --variant duotone --from ./rocket-duotone.svg

Arguments:
  <name>                 Concept identifier matching ^[a-z0-9-]+$.

Flags:
  --from <path>          Import an existing SVG file verbatim (no geometry changes).
  --variant <variant>    outline (default) | solid | duotone.
  --collection <dir>     Advanced/testing override for the collection root.
  --help, -h             Show this help.

Behavior:
  - Outline is the default initial variant. Empty scaffolds use the
    per-variant canonical root: Outline and Duotone start from the primary
    contour convention (viewBox 0 0 24 24, fill none, stroke currentColor,
    width 1.75, round caps/joins); Solid starts from a currentColor mass.
    Duotone Fill/Dim layers must still be authored explicitly with
    data-layer/data-treatment: no geometry, layers, or approval are invented.
  - New concepts ship an incomplete icon.json scaffold (empty categories,
    descriptions, keywords, provenance). The scaffold intentionally fails
    validation: fill every locale before integration. Scaffolds cannot be integrated.
  - Empty variant scaffolds stay recognizable as incomplete: icons:check
    reports artwork without geometry as a blocking scaffold finding even
    when metadata is valid.
  - Adding a variant preserves metadata and existing files; only the new SVG is written.
  - Imported SVGs are validated with the shared compiler before incorporation
    and written byte-identically (never normalized silently).
  - Never overwrites existing concepts or variant files.

Exit codes:
  0  created successfully (scaffold still requires authoring + human approval)
  1  SVG validation failed (no partial concept left behind)
  2  usage error (invalid name, overwrite, unreadable source, inapplicable flag)
`;

/**
 * Scaffold metadata: complete structure, intentionally incomplete values.
 * Empty strings and arrays fail the shared metadata validation, which is
 * exactly what keeps scaffolds out of the build until an author fills them.
 */
export function buildScaffoldMetadata() {
  return {
    categories: [],
    description: { 'en-US': '', 'pt-BR': '', 'es-419': '' },
    keywords: { 'en-US': [], 'pt-BR': [], 'es-419': [] },
    provenance: '',
    legacy: {
      class: 'stroke-only',
      viewBox: '0 0 24 24',
      availableVariants: ['outline'],
      keywords: [],
    },
  };
}

/**
 * In-memory stub metadata used only to validate SVG geometry through the
 * shared compiler. Never written to disk; the on-disk scaffold stays
 * intentionally incomplete.
 *
 * @returns {import('../../packages/icons/src/model/index.js').SolarisIconCollectionMetadata}
 */
function stubMetadataForValidation() {
  return {
    categories: ['scaffold-validation-only'],
    description: {
      'en-US': 'Validation stub, never persisted.',
      'pt-BR': 'Stub de validacao, nunca persistido.',
      'es-419': 'Stub de validacion, nunca persistido.',
    },
    keywords: {
      'en-US': ['stub'],
      'pt-BR': ['stub'],
      'es-419': ['stub'],
    },
    provenance: 'validation-stub',
    legacy: {
      class: 'stroke-only',
      viewBox: '0 0 24 24',
      availableVariants: ['outline'],
      keywords: ['stub'],
    },
  };
}

/**
 * @param {string} name
 * @param {{ outline: string, solid?: string, duotone?: string }} sources
 * @param {Set<string>} conceptNames
 * @param {Map<string, string>} aliasOwners
 */
function validateSourcesWithCompiler(name, sources, conceptNames, aliasOwners) {
  try {
    compileConcept(name, stubMetadataForValidation(), sources, {
      conceptNames,
      aliasOwners,
    });
  } catch (error) {
    if (error instanceof IconCompileError) {
      throw new IconValidationError(
        `imported SVG failed validation: ${error.message}`,
      );
    }
    throw error;
  }
}

/**
 * Reads an import source through the shared confined reader: symlinks,
 * directories, oversized files, and unreadable paths are rejected before
 * anything is written.
 *
 * @param {string} fromPath
 * @returns {string}
 */
function readImportSource(fromPath) {
  return readTextFile(path.resolve(fromPath), '--from file');
}

/**
 * @typedef {object} CreateOptions
 * @property {string} collectionDir
 * @property {string} name
 * @property {string} [fromPath]
 * @property {'outline' | 'solid' | 'duotone'} [variant]
 */

/**
 * @param {CreateOptions} options
 * @returns {{ conceptDir: string, files: string[], addedVariant: boolean }}
 */
export function createIconConcept(options) {
  const collectionDir = path.resolve(options.collectionDir);
  const { name } = options;
  const variant = options.variant ?? 'outline';
  if (!isVariant(variant)) {
    throw new CliUsageError(`unsupported variant "${String(options.variant)}"`);
  }
  const conceptDir = conceptDirFor(collectionDir, name);
  const exists = fs.existsSync(conceptDir);

  if (!exists) {
    return createNewConcept(
      collectionDir,
      conceptDir,
      name,
      variant,
      options.fromPath,
    );
  }
  return addVariantToConcept(
    collectionDir,
    conceptDir,
    name,
    variant,
    options.fromPath,
  );
}

/**
 * Exclusive creation write: fails closed when the target already exists
 * instead of following it, closing the check-then-write window between the
 * overwrite guard and the write.
 *
 * @param {string} filePath
 * @param {string} content
 * @param {string} existsMessage
 */
function writeNewFile(filePath, content, existsMessage) {
  try {
    fs.writeFileSync(filePath, content, { encoding: 'utf-8', flag: 'wx' });
  } catch (error) {
    const code =
      error instanceof Error
        ? /** @type {NodeJS.ErrnoException} */ (error).code
        : undefined;
    if (code === 'EEXIST') {
      throw new CliUsageError(existsMessage);
    }
    throw error;
  }
}

/**
 * @param {string} collectionDir
 * @param {string} conceptDir
 * @param {string} name
 * @param {'outline' | 'solid' | 'duotone'} variant
 * @param {string | undefined} fromPath
 * @returns {{ conceptDir: string, files: string[], addedVariant: boolean }}
 */
function createNewConcept(collectionDir, conceptDir, name, variant, fromPath) {
  const imported =
    fromPath === undefined ? undefined : readImportSource(fromPath);
  const outlineSource =
    variant === 'outline'
      ? (imported ?? emptyScaffoldForVariant('outline'))
      : emptyScaffoldForVariant('outline');
  /** @type {{ outline: string, solid?: string, duotone?: string }} */
  const sources = { outline: outlineSource };
  if (variant === 'solid' || variant === 'duotone') {
    sources[variant] = imported ?? emptyScaffoldForVariant(variant);
  }

  const { names, aliasOwners } = loadCollectionIndex(collectionDir);
  const conceptNames = new Set(names);
  conceptNames.add(name);
  validateSourcesWithCompiler(name, sources, conceptNames, aliasOwners);

  let createdDir = false;
  try {
    fs.mkdirSync(conceptDir, { recursive: false });
    createdDir = true;
    const written = [];
    const outlinePath = path.join(conceptDir, 'outline.svg');
    writeNewFile(
      outlinePath,
      outlineSource,
      `refusing to overwrite existing ${name}/outline.svg`,
    );
    written.push(outlinePath);
    if (variant === 'solid' || variant === 'duotone') {
      const variantPath = path.join(conceptDir, `${variant}.svg`);
      writeNewFile(
        variantPath,
        /** @type {string} */ (sources[variant]),
        `refusing to overwrite existing ${name}/${variant}.svg`,
      );
      written.push(variantPath);
    }
    const metaPath = path.join(conceptDir, 'icon.json');
    writeNewFile(
      metaPath,
      `${JSON.stringify(buildScaffoldMetadata(), null, 2)}\n`,
      `refusing to overwrite existing ${name}/icon.json`,
    );
    written.push(metaPath);
    return { conceptDir, files: written, addedVariant: false };
  } catch (error) {
    if (createdDir) {
      try {
        fs.rmSync(conceptDir, { recursive: true });
      } catch {
        process.stderr.write(
          `icons:new: warning: could not remove partial concept "${conceptDir}"\n`,
        );
      }
    }
    throw error;
  }
}

/**
 * @param {string} collectionDir
 * @param {string} conceptDir
 * @param {string} name
 * @param {'outline' | 'solid' | 'duotone'} variant
 * @param {string | undefined} fromPath
 * @returns {{ conceptDir: string, files: string[], addedVariant: boolean }}
 */
function addVariantToConcept(
  collectionDir,
  conceptDir,
  name,
  variant,
  fromPath,
) {
  const targetPath = path.join(conceptDir, `${variant}.svg`);
  if (fs.existsSync(targetPath)) {
    throw new CliUsageError(
      `refusing to overwrite existing ${name}/${variant}.svg`,
    );
  }
  const imported =
    fromPath === undefined
      ? emptyScaffoldForVariant(variant)
      : readImportSource(fromPath);
  const { names, aliasOwners } = loadCollectionIndex(collectionDir);
  const conceptNames = new Set(names);
  conceptNames.add(name);
  /** @type {{ outline: string, solid?: string, duotone?: string }} */
  const sources = { outline: emptyScaffoldForVariant('outline') };
  sources[variant] = imported;
  validateSourcesWithCompiler(name, sources, conceptNames, aliasOwners);
  writeNewFile(
    targetPath,
    imported,
    `refusing to overwrite existing ${name}/${variant}.svg`,
  );
  return { conceptDir, files: [targetPath], addedVariant: true };
}

/**
 * @param {string[]} argv
 * @param {string} collectionDir
 * @returns {{ exitCode: number }}
 */
export function runNew(argv, collectionDir) {
  /** @type {string[]} */
  let positional;
  /** @type {Record<string, string | boolean>} */
  let flags;
  try {
    ({ positional, flags } = parseArgs(argv));
    assertAllowedFlags(
      flags,
      new Set(['help', 'from', 'variant', 'collection']),
    );
  } catch (error) {
    process.stderr.write(
      `icons:new: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_USAGE };
  }
  if (flags['help'] === true) {
    process.stdout.write(`${HELP}\n`);
    return { exitCode: EXIT_OK };
  }
  const name = positional[0];
  if (name === undefined) {
    process.stderr.write('icons:new: missing <name> argument. See --help.\n');
    return { exitCode: EXIT_USAGE };
  }
  if (positional.length > 1) {
    process.stderr.write('icons:new: too many arguments. See --help.\n');
    return { exitCode: EXIT_USAGE };
  }
  const rawVariant = flags['variant'];
  /** @type {'outline' | 'solid' | 'duotone'} */
  let variant = 'outline';
  if (rawVariant !== undefined) {
    if (typeof rawVariant !== 'string' || !isVariant(rawVariant)) {
      process.stderr.write(
        `icons:new: unsupported variant "${String(rawVariant)}" (expected outline|solid|duotone).\n`,
      );
      return { exitCode: EXIT_USAGE };
    }
    variant = rawVariant;
  }
  const fromPath = flags['from'];
  if (fromPath !== undefined && typeof fromPath !== 'string') {
    process.stderr.write('icons:new: flag --from requires a value.\n');
    return { exitCode: EXIT_USAGE };
  }
  try {
    const result = createIconConcept({
      collectionDir,
      name,
      fromPath: typeof fromPath === 'string' ? fromPath : undefined,
      variant,
    });
    if (result.addedVariant) {
      process.stdout.write(
        `icons:new: added ${name}/${variant}.svg (metadata and existing files preserved).\n`,
      );
    } else {
      const created = result.files
        .map((file) => path.basename(file))
        .join(', ');
      process.stdout.write(
        `icons:new: created ${name}/ (${created}).\n` +
          'Fill categories, trilingual description/keywords, and provenance before integration: scaffolds cannot be integrated.\n' +
          `Next: pnpm icons:check ${name}\n`,
      );
    }
    return { exitCode: EXIT_OK };
  } catch (error) {
    if (error instanceof CliUsageError) {
      process.stderr.write(`icons:new: ${error.message}\n`);
      return { exitCode: EXIT_USAGE };
    }
    if (error instanceof IconValidationError) {
      process.stderr.write(`icons:new: ${error.message}\n`);
      return { exitCode: error.exitCode };
    }
    process.stderr.write(
      `icons:new: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_ERROR };
  }
}

const isMain =
  process.argv[1] !== undefined && process.argv[1].endsWith('icons-new.mjs');
if (isMain) {
  runMain('icons:new', process.argv.slice(2), runNew);
}
