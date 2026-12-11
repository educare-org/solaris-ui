import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { NAME_RE } from './icon-source.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(here, '..', '..');

export const DEFAULT_COLLECTION_DIR = path.join(
  workspaceRoot,
  'packages',
  'icons',
  'src',
  'collection',
);

export const EXIT_OK = 0;
export const EXIT_ERROR = 1;
export const EXIT_USAGE = 2;

export const VARIANTS = ['outline', 'solid', 'duotone'];

/** Build-time hygiene limit mirrored from the compiler (not a new policy). */
export const MAX_SOURCE_BYTES = 65536;

/** Review registry limit: 1 MiB. SVG and metadata sources stay at 64 KiB. */
export const MAX_REGISTRY_BYTES = 1048576;

export class CliUsageError extends Error {
  /**
   * @param {string} message
   */
  constructor(message) {
    super(message);
    this.name = 'CliUsageError';
  }
}

export class IconValidationError extends Error {
  /**
   * @param {string} message
   */
  constructor(message) {
    super(message);
    this.name = 'IconValidationError';
    this.exitCode = EXIT_ERROR;
  }
  exitCode;
}

/**
 * @param {unknown} value
 * @returns {value is 'outline' | 'solid' | 'duotone'}
 */
export function isVariant(value) {
  return value === 'outline' || value === 'solid' || value === 'duotone';
}

/**
 * @param {string[]} argv
 * @returns {{ positional: string[], flags: Record<string, string | boolean> }}
 */
export function parseArgs(argv) {
  /** @type {string[]} */
  const positional = [];
  /** @type {Record<string, string | boolean>} */
  const flags = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === undefined) continue;
    if (token === '--help' || token === '-h') {
      flags['help'] = true;
      continue;
    }
    if (
      token === '--json' ||
      token === '--strict' ||
      token === '--approve' ||
      token === '--accept-warnings' ||
      token === '--force'
    ) {
      flags[token.slice(2)] = true;
      continue;
    }
    if (
      token === '--from' ||
      token === '--variant' ||
      token === '--collection' ||
      token === '--identity' ||
      token === '--registry' ||
      token === '--output' ||
      token === '--base'
    ) {
      const key = token.slice(2);
      const value = argv[index + 1];
      if (value === undefined || value.startsWith('--') || value.length === 0) {
        throw new CliUsageError(`flag ${token} requires a value`);
      }
      flags[key] = value;
      index += 1;
      continue;
    }
    if (token.startsWith('--')) {
      throw new CliUsageError(`unknown flag ${token}`);
    }
    positional.push(token);
  }
  return { positional, flags };
}

/**
 * Rejects flags that do not apply to the current command. Shared parsing
 * accepts every known flag so `--help` keeps working everywhere; each
 * command declares its own applicable set here. Callers prefix the tool
 * name when reporting, so the message stays unprefixed.
 *
 * @param {Record<string, string | boolean>} flags
 * @param {Set<string>} allowed
 */
export function assertAllowedFlags(flags, allowed) {
  for (const key of Object.keys(flags)) {
    if (!allowed.has(key)) {
      throw new CliUsageError(
        `flag --${key} is not applicable here. See --help.`,
      );
    }
  }
}

/**
 * Shared process entry: resolves the collection directory, delegates to the
 * command handler, and exits with its code. Handlers stay exported and
 * directly testable; this only removes the identical bootstrap triplicated
 * across commands.
 *
 * @param {string} toolName
 * @param {string[]} argv
 * @param {(argv: string[], collectionDir: string) => { exitCode: number }} handler
 */
export function runMain(toolName, argv, handler) {
  let collectionDir = '';
  try {
    collectionDir = collectionDirFromFlags(parseArgs(argv).flags);
  } catch (error) {
    process.stderr.write(
      `${toolName}: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exit(EXIT_USAGE);
  }
  const { exitCode } = handler(argv, collectionDir);
  process.exit(exitCode);
}

/**
 * @param {string} collectionDir
 * @param {string} name
 * @returns {string}
 */
export function conceptDirFor(collectionDir, name) {
  if (!NAME_RE.test(name)) {
    throw new CliUsageError(
      `invalid icon name "${name}": must match ^[a-z0-9-]+$`,
    );
  }
  let rootReal;
  try {
    rootReal = fs.realpathSync(collectionDir);
  } catch {
    throw new CliUsageError(
      `cannot access collection directory "${collectionDir}"`,
    );
  }
  const candidate = path.resolve(rootReal, name);
  const relative = path.relative(rootReal, candidate);
  if (
    relative === '' ||
    relative === '..' ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative)
  ) {
    throw new CliUsageError(
      `concept "${name}" escapes the collection directory`,
    );
  }
  if (relative.includes(path.sep)) {
    throw new CliUsageError(
      `invalid icon name "${name}": path separators are not allowed`,
    );
  }
  // Mirror the compiler: a symlinked concept directory escapes confinement
  // through the link, so reject it before any read or write follows it.
  /** @type {import('node:fs').Stats | undefined} */
  let entry;
  try {
    entry = fs.lstatSync(candidate);
  } catch {
    entry = undefined;
  }
  if (entry?.isSymbolicLink()) {
    throw new CliUsageError(`symbolic links are not allowed: "${name}"`);
  }
  if (entry !== undefined) {
    let real;
    try {
      real = fs.realpathSync(candidate);
    } catch {
      throw new CliUsageError(`cannot access concept "${name}"`);
    }
    const realRelative = path.relative(rootReal, real);
    if (
      realRelative === '' ||
      realRelative.startsWith('..') ||
      path.isAbsolute(realRelative)
    ) {
      throw new CliUsageError(
        `concept "${name}" escapes the collection directory`,
      );
    }
  }
  return candidate;
}

/**
 * Reads the collection index without fully validating every concept: names
 * plus best-effort aliases. Invalid scaffolds are skipped here; the target
 * concept itself is always validated strictly by the compiler afterwards.
 *
 * @param {string} collectionDir
 * @returns {{ names: Set<string>, aliasOwners: Map<string, string> }}
 */
export function loadCollectionIndex(collectionDir) {
  let entries;
  try {
    entries = fs.readdirSync(collectionDir, { withFileTypes: true });
  } catch {
    throw new CliUsageError(
      `cannot access collection directory "${collectionDir}"`,
    );
  }
  /** @type {Set<string>} */
  const names = new Set();
  /** @type {Map<string, string>} */
  const aliasOwners = new Map();
  for (const entry of entries) {
    // Fail closed like the compiler: a symlinked entry is never silently
    // skipped, since reads through it would escape the collection root.
    if (entry.isSymbolicLink()) {
      throw new CliUsageError(
        `symbolic links are not allowed: "${entry.name}"`,
      );
    }
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    if (!NAME_RE.test(entry.name)) continue;
    names.add(entry.name);
    const metaPath = path.join(collectionDir, entry.name, 'icon.json');
    // Best-effort per concept, but through the confined reader: symlinks,
    // directories, and oversized payloads are rejected before any byte is
    // trusted, mirroring the compiler's readSourceBytes.
    /** @type {string} */
    let raw;
    try {
      raw = readTextFile(metaPath, 'icon.json');
    } catch {
      continue;
    }
    let metadata;
    try {
      metadata = JSON.parse(raw);
    } catch {
      continue;
    }
    const aliases = metadata?.aliases;
    if (!Array.isArray(aliases)) continue;
    for (const alias of aliases) {
      if (typeof alias !== 'string' || alias.length === 0) continue;
      if (!aliasOwners.has(alias)) aliasOwners.set(alias, entry.name);
    }
  }
  return { names, aliasOwners };
}

/**
 * @param {string} filePath
 * @param {string} label
 * @param {number} [maxBytes]
 * @returns {string}
 */
export function readTextFile(filePath, label, maxBytes = MAX_SOURCE_BYTES) {
  /** @type {import('node:fs').Stats} */
  let entry;
  try {
    entry = fs.lstatSync(filePath);
  } catch {
    throw new CliUsageError(`cannot access ${label} "${filePath}"`);
  }
  if (entry.isSymbolicLink()) {
    throw new CliUsageError(`symbolic links are not allowed: "${filePath}"`);
  }
  if (!entry.isFile()) {
    throw new CliUsageError(`not a file: "${filePath}"`);
  }
  if (entry.size > maxBytes) {
    throw new CliUsageError(
      `${label} exceeds maximum source size (${maxBytes} bytes)`,
    );
  }
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch {
    throw new CliUsageError(`cannot read ${label} "${filePath}"`);
  }
}

/**
 * @param {string} collectionDir
 * @param {string} name
 * @returns {{ metadataRaw: string | undefined, sources: { outline?: string, solid?: string, duotone?: string }, filesPresent: { iconJson: boolean, outline: boolean, solid: boolean, duotone: boolean } }}
 */
export function readConceptFiles(collectionDir, name) {
  const conceptDir = conceptDirFor(collectionDir, name);
  /** @type {{ outline?: string, solid?: string, duotone?: string }} */
  const sources = {};
  /** @type {string | undefined} */
  let metadataRaw;
  let iconJson = false;
  let outline = false;
  let solid = false;
  let duotone = false;
  const metaPath = path.join(conceptDir, 'icon.json');
  if (fs.existsSync(metaPath)) {
    iconJson = true;
    metadataRaw = readTextFile(metaPath, 'icon.json');
  }
  const outlinePath = path.join(conceptDir, 'outline.svg');
  if (fs.existsSync(outlinePath)) {
    outline = true;
    sources.outline = readTextFile(outlinePath, 'outline.svg');
  }
  const solidPath = path.join(conceptDir, 'solid.svg');
  if (fs.existsSync(solidPath)) {
    solid = true;
    sources.solid = readTextFile(solidPath, 'solid.svg');
  }
  const duotonePath = path.join(conceptDir, 'duotone.svg');
  if (fs.existsSync(duotonePath)) {
    duotone = true;
    sources.duotone = readTextFile(duotonePath, 'duotone.svg');
  }
  return {
    metadataRaw,
    sources,
    filesPresent: { iconJson, outline, solid, duotone },
  };
}

/**
 * @param {string} collectionDir
 * @returns {string}
 */
export function resolveCollectionDir(collectionDir) {
  const resolved = path.resolve(collectionDir);
  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch {
    throw new CliUsageError(
      `collection directory not found: "${collectionDir}"`,
    );
  }
  if (!stat.isDirectory()) {
    throw new CliUsageError(`not a directory: "${collectionDir}"`);
  }
  return resolved;
}

/**
 * @param {unknown} flags
 * @returns {string}
 */
export function collectionDirFromFlags(flags) {
  const record = /** @type {Record<string, unknown>} */ (flags ?? {});
  const explicit = record['collection'];
  if (explicit === undefined) return DEFAULT_COLLECTION_DIR;
  if (typeof explicit !== 'string' || explicit.length === 0) {
    throw new CliUsageError('flag --collection requires a value');
  }
  return resolveCollectionDir(explicit);
}
