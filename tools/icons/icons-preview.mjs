import {
  CliUsageError,
  EXIT_ERROR,
  EXIT_OK,
  EXIT_USAGE,
  IconValidationError,
  assertAllowedFlags,
  parseArgs,
  runMain,
} from './icon-cli-shared.mjs';
import { previewIconConcept } from './icon-preview.mjs';

const HELP = `icons:preview — render a self-contained visual preview page

Usage:
  pnpm icons:preview <name>                  render to a fresh temporary directory
  pnpm icons:preview <name> --output <path>  render to an explicit file
  pnpm icons:preview <name> --json            machine-readable result

Flags:
  --output <path>      Explicit HTML file (must end in .html; parents are
                       created). Refuses paths inside the collection, its
                       review registry, or its generated artifacts, symlink
                       targets, and existing files without --force.
  --force              Overwrite an existing --output file.
  --json               Machine-readable output for AI agents.
  --collection <dir>   Advanced/testing override for the collection root.
  --help, -h           Show this help.

Behavior:
  - Renders validated compiler art only: per-variant presentation,
    geometry, hierarchy, compensations, and paint order are preserved.
    Dedicated, synthetic, and absent variants are labeled as such;
    fallbacks are never presented as art.
  - The page works offline with no dependencies: simultaneous variant
    comparison at 12–64px, light/dark/contrast themes, optional optical
    grid, primary color, secondary color and 0–100% opacity over authored
    secondary layers only (Fill vs Dim preserved; legacy-unconfirmed art
    disables those controls), original-presentation restore, trilingual
    metadata, technical diagnostics, and the derived review state with
    copyable icons:review commands.
  - The page cannot approve, run commands, or modify files. Canonical
    sources, the review registry, and generated artifacts are never
    modified.

Exit codes:
  0  page written
  1  concept exists but cannot be compiled, or the file cannot be written
  2  usage error (unknown concept, bad flags, refusing to overwrite)
`;

/**
 * @param {string[]} argv
 * @param {string} collectionDir
 * @returns {{ exitCode: number }}
 */
export function runPreview(argv, collectionDir) {
  /** @type {string[]} */
  let positional;
  /** @type {Record<string, string | boolean>} */
  let flags;
  try {
    ({ positional, flags } = parseArgs(argv));
    assertAllowedFlags(
      flags,
      new Set(['help', 'output', 'force', 'json', 'collection']),
    );
  } catch (error) {
    process.stderr.write(
      `icons:preview: ${error instanceof Error ? error.message : String(error)}\n`,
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
      'icons:preview: missing <name> argument. See --help.\n',
    );
    return { exitCode: EXIT_USAGE };
  }
  if (positional.length > 1) {
    process.stderr.write(
      'icons:preview: one concept per invocation. See --help.\n',
    );
    return { exitCode: EXIT_USAGE };
  }
  const output = flags['output'];
  if (output !== undefined && typeof output !== 'string') {
    process.stderr.write('icons:preview: flag --output requires a value.\n');
    return { exitCode: EXIT_USAGE };
  }
  try {
    const result = previewIconConcept(collectionDir, name, {
      output: typeof output === 'string' ? output : undefined,
      force: flags['force'] === true,
    });
    if (flags['json'] === true) {
      process.stdout.write(
        `${JSON.stringify({ ...result, ok: true, exitCode: EXIT_OK }, null, 2)}\n`,
      );
    } else {
      process.stdout.write(
        `icons:preview: wrote ${result.path} (${result.bytes} bytes)\n`,
      );
    }
    return { exitCode: EXIT_OK };
  } catch (error) {
    if (error instanceof CliUsageError) {
      process.stderr.write(`icons:preview: ${error.message}\n`);
      return { exitCode: EXIT_USAGE };
    }
    if (error instanceof IconValidationError) {
      process.stderr.write(`icons:preview: ${error.message}\n`);
      return { exitCode: error.exitCode };
    }
    process.stderr.write(
      `icons:preview: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_ERROR };
  }
}

const isMain =
  process.argv[1] !== undefined &&
  process.argv[1].endsWith('icons-preview.mjs');
if (isMain) {
  runMain('icons:preview', process.argv.slice(2), runPreview);
}
