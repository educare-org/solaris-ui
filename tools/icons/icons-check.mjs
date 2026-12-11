import fs from 'node:fs';

import { compileConcept, IconCompileError } from './icon-compiler.mjs';
import {
  checkNewContribution,
  requiresHumanDecision,
} from './icon-conformance.mjs';
import {
  CliUsageError,
  EXIT_ERROR,
  EXIT_OK,
  EXIT_USAGE,
  assertAllowedFlags,
  conceptDirFor,
  loadCollectionIndex,
  parseArgs,
  readConceptFiles,
  runMain,
} from './icon-cli-shared.mjs';
import { formatReviewLine } from './icons-inspect.mjs';
import { reviewViewForConcept, tryLoadRegistry } from './icon-review.mjs';

const HELP = `icons:check — validate a single icon concept

Usage:
  pnpm icons:check <name>            integrity mode (default)
  pnpm icons:check <name> --strict   integrity + new-contribution conformance
  pnpm icons:check <name> --json     machine-readable output (either mode)

Flags:
  --strict             Also run new-contribution conformance (checkNewContribution).
  --json               Machine-readable output for AI agents.
  --collection <dir>   Advanced/testing override for the collection root.
  --help, -h           Show this help.

Modes:
  integrity (default)  Compiles the concept (structure, allow-list, metadata,
    references) and rejects empty artwork scaffolds. Conformance findings
    from legacy concepts never appear here, so legacy results cannot be
    confused with integrity failures. No files are modified and no artifacts
    are regenerated.
  strict (--strict)    Integrity plus the fixed new-contribution conformance
    checks and the Icon Design Standard §10.2 human-review checklist.
    New contributions must clear every error-severity finding here before
    integration, and every finding still requires a human decision:
    technical validation never means artistic approval. Conformance
    findings on shipped legacy artwork are informational: legacy art is
    grandfathered by compiler fidelity plus pipeline-output agreement.

Both modes also report the derived review state (legacy | unreviewed |
reviewed | review-required) when a review registry governs the
collection. The review state never affects the exit code: exit 0 is not
human approval. The mandatory contribution gate arrives in T.4.

Exit codes:
  integrity  0  compiles, no empty artwork (warnings/human-review never occur)
             1  blocking integrity error (compile failure or empty scaffold)
             2  usage error (unknown concept, invalid name, bad flags)
  strict     0  no error-severity findings (warnings/human-review may remain)
             1  blocking error (integrity failure or conformance error)
             2  usage error (unknown concept, invalid name, bad flags)

JSON fields (both modes):
  concept, mode ("integrity" | "strict"), ok, exitCode,
  requiresHumanDecision, counts { errors, warnings, humanReview },
  review { state, approvedVariants, variants } | null,
  findings[] { severity, rule, concept, variant?, file?, detail }.
  Integrity mode only emits rule "compile" and "scaffold-empty-artwork"
  findings; warnings and human-review counts are always 0 there.
`;

/**
 * @typedef {object} CheckResult
 * @property {string} concept
 * @property {'integrity' | 'strict'} mode
 * @property {boolean} ok
 * @property {number} exitCode
 * @property {boolean} requiresHumanDecision
 * @property {{ errors: number, warnings: number, humanReview: number }} counts
 * @property {import('../../packages/icons/src/model/index.js').SolarisIconDiagnostic[]} findings
 * @property {{ state: string, approvedVariants: string[], variants: Record<string, { approved: boolean, identity: string | null }> } | null} review
 */

/**
 * @typedef {object} CheckOptions
 * @property {boolean} [strict]
 */

/**
 * Reports every shipped artwork without geometry as a blocking scaffold
 * finding. Empty SVGs compile cleanly, so without this an authored-but-
 * hollow concept (even with valid metadata) would pass integrity.
 *
 * @param {import('../../packages/icons/src/model/index.js').SolarisIconConcept} concept
 * @returns {import('../../packages/icons/src/model/index.js').SolarisIconDiagnostic[]}
 */
export function checkEmptyArtworks(concept) {
  /** @type {import('../../packages/icons/src/model/index.js').SolarisIconDiagnostic[]} */
  const findings = [];
  for (const [variant, artwork] of Object.entries(concept.artworks)) {
    if (artwork !== undefined && artwork.nodes.length === 0) {
      findings.push({
        severity: 'error',
        rule: 'scaffold-empty-artwork',
        concept: concept.name,
        variant:
          /** @type {import('../../packages/icons/src/model/index.js').SolarisIconVariant} */ (
            variant
          ),
        file: `${concept.name}/${variant}.svg`,
        detail: `${concept.name}/${variant}.svg has no artwork: empty scaffolds cannot be integrated, author or import geometry first`,
      });
    }
  }
  return findings;
}

/**
 * @param {import('../../packages/icons/src/model/index.js').SolarisIconDiagnostic[]} findings
 * @returns {{ errors: number, warnings: number, humanReview: number }}
 */
function countFindings(findings) {
  return {
    errors: findings.filter((item) => item.severity === 'error').length,
    warnings: findings.filter((item) => item.severity === 'warning').length,
    humanReview: findings.filter((item) => item.severity === 'human-review')
      .length,
  };
}

/**
 * Validates one concept without touching the filesystem beyond reads.
 *
 * @param {string} collectionDir
 * @param {string} name
 * @param {CheckOptions} [options]
 * @returns {CheckResult}
 */
export function checkIconConcept(collectionDir, name, options) {
  const strict = options?.strict === true;
  const mode = strict ? 'strict' : 'integrity';
  const conceptDir = conceptDirFor(collectionDir, name);
  if (!fs.existsSync(conceptDir)) {
    throw new CliUsageError(`unknown concept "${name}"`);
  }
  const { names, aliasOwners } = loadCollectionIndex(collectionDir);
  const conceptNames = new Set(names);
  conceptNames.add(name);
  const { metadataRaw, sources, filesPresent } = readConceptFiles(
    collectionDir,
    name,
  );
  const registry = tryLoadRegistry(collectionDir);
  /**
   * @param {import('../../packages/icons/src/model/index.js').SolarisIconConcept | null} compiled
   */
  const reviewFor = (compiled) =>
    registry === null
      ? null
      : reviewViewForConcept(compiled, name, registry, filesPresent);

  /**
   * @param {import('../../packages/icons/src/model/index.js').SolarisIconDiagnostic[]} findings
   * @param {import('../../packages/icons/src/model/index.js').SolarisIconConcept | null} compiled
   * @returns {CheckResult}
   */
  const finish = (findings, compiled) => {
    const counts = countFindings(findings);
    return {
      concept: name,
      mode,
      ok: counts.errors === 0,
      exitCode: counts.errors === 0 ? EXIT_OK : EXIT_ERROR,
      requiresHumanDecision: requiresHumanDecision(findings),
      counts,
      findings,
      review: reviewFor(compiled),
    };
  };

  if (metadataRaw === undefined) {
    return finish(
      [
        {
          severity: 'error',
          rule: 'compile',
          concept: name,
          detail: 'missing icon.json',
        },
      ],
      null,
    );
  }
  /** @type {unknown} */
  let metadata;
  try {
    metadata = JSON.parse(metadataRaw);
  } catch {
    return finish(
      [
        {
          severity: 'error',
          rule: 'compile',
          concept: name,
          file: `${name}/icon.json`,
          detail: 'meta JSON is invalid',
        },
      ],
      null,
    );
  }
  /** @type {import('../../packages/icons/src/model/index.js').SolarisIconConcept} */
  let concept;
  try {
    concept = compileConcept(
      name,
      /** @type {import('../../packages/icons/src/model/index.js').SolarisIconCollectionMetadata} */ (
        metadata
      ),
      /** @type {{ outline: string, solid?: string, duotone?: string }} */ (
        sources
      ),
      { conceptNames, aliasOwners },
    );
  } catch (error) {
    if (error instanceof IconCompileError) {
      const failedVariant =
        error.variant === undefined
          ? undefined
          : /** @type {import('../../packages/icons/src/model/index.js').SolarisIconVariant} */ (
              /** @type {unknown} */ (error.variant)
            );
      return finish(
        [
          {
            severity: 'error',
            rule: 'compile',
            concept: name,
            ...(failedVariant !== undefined ? { variant: failedVariant } : {}),
            ...(failedVariant !== undefined
              ? { file: `${name}/${failedVariant}.svg` }
              : {}),
            detail: error.detail,
          },
        ],
        null,
      );
    }
    throw error;
  }

  const integrityFindings = checkEmptyArtworks(concept);
  if (!strict) return finish(integrityFindings, concept);
  return finish(
    [...integrityFindings, ...checkNewContribution(concept)],
    concept,
  );
}

/**
 * @param {import('../../packages/icons/src/model/index.js').SolarisIconDiagnostic} finding
 * @returns {string}
 */
function formatFinding(finding) {
  const level =
    finding.severity === 'error'
      ? 'ERROR'
      : finding.severity === 'warning'
        ? 'WARNING'
        : 'HUMAN';
  const where =
    finding.file !== undefined
      ? `${finding.concept}/${finding.variant ?? ''} ${finding.file}`
      : finding.variant !== undefined
        ? `${finding.concept}/${finding.variant}`
        : finding.concept;
  return `  [${level}] ${finding.rule} (${where}): ${finding.detail}`;
}

/**
 * @param {CheckResult} result
 * @returns {string}
 */
export function formatHumanReport(result) {
  const lines = [`icons:check ${result.concept} (mode: ${result.mode})`];
  if (result.findings.length === 0) {
    lines.push('  No findings.');
  } else {
    for (const finding of result.findings) lines.push(formatFinding(finding));
  }
  const { errors, warnings, humanReview } = result.counts;
  if (result.mode === 'strict') {
    lines.push(
      `Summary: ${errors} error(s), ${warnings} warning(s), ${humanReview} human-review item(s).`,
    );
  } else {
    lines.push(`Integrity: ${errors} error(s).`);
  }
  if (result.ok) {
    if (result.mode === 'strict') {
      lines.push(
        'Strict conformance passed — artistic approval still required (Icon Design Standard §10.2).',
      );
    } else {
      lines.push(
        'Integrity passed — new contributions still require strict conformance (pnpm icons:check <name> --strict) and artistic approval.',
      );
    }
  } else {
    lines.push('Blocking errors — contribution cannot be integrated.');
  }
  lines.push(formatReviewLine(result.review));
  if (result.requiresHumanDecision) {
    lines.push('A human decision is required before merge.');
  }
  if (result.mode === 'strict') {
    lines.push(
      'Note: shipped legacy artwork is grandfathered by compiler fidelity plus pipeline-output agreement; only new contributions must clear error findings.',
    );
  }
  return `${lines.join('\n')}\n`;
}

/**
 * @param {string[]} argv
 * @param {string} collectionDir
 * @returns {{ exitCode: number }}
 */
export function runCheck(argv, collectionDir) {
  /** @type {string[]} */
  let positional;
  /** @type {Record<string, string | boolean>} */
  let flags;
  try {
    ({ positional, flags } = parseArgs(argv));
    assertAllowedFlags(
      flags,
      new Set(['help', 'strict', 'json', 'collection']),
    );
  } catch (error) {
    process.stderr.write(
      `icons:check: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_USAGE };
  }
  if (flags['help'] === true) {
    process.stdout.write(`${HELP}\n`);
    return { exitCode: EXIT_OK };
  }
  const name = positional[0];
  if (name === undefined) {
    process.stderr.write('icons:check: missing <name> argument. See --help.\n');
    return { exitCode: EXIT_USAGE };
  }
  if (positional.length > 1) {
    process.stderr.write('icons:check: too many arguments. See --help.\n');
    return { exitCode: EXIT_USAGE };
  }
  try {
    const result = checkIconConcept(collectionDir, name, {
      strict: flags['strict'] === true,
    });
    if (flags['json'] === true) {
      process.stdout.write(
        `${JSON.stringify(
          {
            concept: result.concept,
            mode: result.mode,
            ok: result.ok,
            exitCode: result.exitCode,
            requiresHumanDecision: result.requiresHumanDecision,
            counts: result.counts,
            review: result.review,
            findings: result.findings,
          },
          null,
          2,
        )}\n`,
      );
    } else {
      process.stdout.write(formatHumanReport(result));
    }
    return { exitCode: result.exitCode };
  } catch (error) {
    if (error instanceof CliUsageError) {
      process.stderr.write(`icons:check: ${error.message}\n`);
      return { exitCode: EXIT_USAGE };
    }
    process.stderr.write(
      `icons:check: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_ERROR };
  }
}

const isMain =
  process.argv[1] !== undefined && process.argv[1].endsWith('icons-check.mjs');
if (isMain) {
  runMain('icons:check', process.argv.slice(2), runCheck);
}
