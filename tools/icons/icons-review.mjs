import { checkNewContribution } from './icon-conformance.mjs';
import {
  CliUsageError,
  EXIT_ERROR,
  EXIT_OK,
  EXIT_USAGE,
  assertAllowedFlags,
  parseArgs,
  runMain,
} from './icon-cli-shared.mjs';
import { checkEmptyArtworks } from './icons-check.mjs';
import { conceptFingerprint, variantFingerprint } from './icon-identity.mjs';
import {
  compileReviewTarget,
  conceptIdentities,
  loadReviewRegistry,
  registryPathForCollection,
  reviewViewForConcept,
  saveReviewRegistry,
} from './icon-review.mjs';

/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconReviewRegistry} ReviewRegistry
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconReviewState} ReviewState
 */

const HELP = `icons:review — versioned artwork review (read-only query, explicit approval)

Usage:
  pnpm icons:review <name>                                   query (immutable)
  pnpm icons:review <name> --json                            query as JSON
  pnpm icons:review <name> --approve --identity <hash>       approve reviewed version
  pnpm icons:review <name> --approve --variant duotone --identity <hash>
  pnpm icons:review <name> --approve --identity <hash> --accept-warnings

Flags:
  --approve            Record approval for the inspected version (single concept only).
  --variant <variant>  Approve one dedicated variant instead of the whole concept.
  --identity <hash>    Required with --approve: the fingerprint shown by the
                       query. Refuses when current art differs (changed after
                       inspection).
  --accept-warnings    Explicit human decision accepting strict conformance
                       warnings. Errors always block; human-review items are
                       the artistic evaluation itself and never block.
  --json               Machine-readable output for AI agents.
  --collection <dir>   Advanced/testing override for the collection root.
  --registry <path>    Advanced/testing override for the review registry file.
  --help, -h           Show this help.

Behavior:
  - States derive from approved art identities, never from metadata:
    reviewed (every dedicated variant matches its approval), review-required
    (added, removed, or modified art, or partial coverage), legacy (baseline
    collection without approval), unreviewed (new concept without approval).
    Individual approvals preserve untouched variants; an integral approval
    replaces the record with the current dedicated set, retiring removed
    variants. Individual approval is refused while the recorded set differs
    from the current one: additions and removals require integral approval.
  - Approval requires strict conformance without errors, the inspected
    fingerprint via --identity, and --accept-warnings when warnings exist.
    The CLI records a decision; it never authenticates the approver.
  - No batch approval: one concept per invocation. The 18 pilot concepts
    were initialized once from the recorded Iconography Pilot decisions.

Exit codes:
  0  query ok, or approval recorded
  1  concept exists but is invalid, or approval refused (mismatch, strict
     errors, unacknowledged warnings, non-dedicated variant)
  2  usage error (unknown concept, missing --identity, bad flags, no registry)
`;

/**
 * @typedef {object} ReviewQuery
 * @property {string} concept
 * @property {ReviewState} state
 * @property {boolean} ok
 * @property {number} exitCode
 * @property {string[]} approvedVariants
 * @property {string | null} fingerprint
 * @property {Record<string, { artwork: 'dedicated' | 'synthetic' | 'absent', identity: string | null, approved: boolean, fingerprint: string | null }>} variants
 * @property {Array<{ rule: string, detail: string, variant?: string, file?: string }>} findings
 */

/**
 * @param {unknown} flags
 * @param {string} collectionDir
 * @returns {string}
 */
function registryPathFromFlags(flags, collectionDir) {
  const record = /** @type {Record<string, unknown>} */ (flags ?? {});
  const explicit = record['registry'];
  if (explicit === undefined) return registryPathForCollection(collectionDir);
  if (typeof explicit !== 'string' || explicit.length === 0) {
    throw new CliUsageError('flag --registry requires a value');
  }
  return explicit;
}

/**
 * @param {string} collectionDir
 * @param {string} name
 * @param {string} registryPath
 * @returns {ReviewQuery}
 */
export function queryReview(collectionDir, name, registryPath) {
  const registry = loadReviewRegistry(registryPath);
  const target = compileReviewTarget(collectionDir, name);
  const view = reviewViewForConcept(target.concept, name, registry, null);
  /** @type {ReviewQuery['variants']} */
  const absent = {
    outline: {
      artwork: 'absent',
      identity: null,
      approved: false,
      fingerprint: null,
    },
    solid: {
      artwork: 'absent',
      identity: null,
      approved: false,
      fingerprint: null,
    },
    duotone: {
      artwork: 'absent',
      identity: null,
      approved: false,
      fingerprint: null,
    },
  };
  if (!target.ok || target.concept === null) {
    return {
      concept: name,
      state: view.state,
      ok: false,
      exitCode: EXIT_ERROR,
      approvedVariants: view.approvedVariants,
      fingerprint: null,
      variants: absent,
      findings: [
        {
          rule: 'compile',
          detail: target.detail ?? 'unknown compile failure',
          ...(target.variant !== undefined ? { variant: target.variant } : {}),
          ...(target.file !== undefined ? { file: target.file } : {}),
        },
      ],
    };
  }
  const concept = target.concept;
  const identities = conceptIdentities(concept);
  const fingerprint = conceptFingerprint(name, identities);
  /** @type {ReviewQuery['variants']} */
  const variants = {
    outline: {
      artwork: 'absent',
      identity: null,
      approved: false,
      fingerprint: null,
    },
    solid: {
      artwork: 'absent',
      identity: null,
      approved: false,
      fingerprint: null,
    },
    duotone: {
      artwork: 'absent',
      identity: null,
      approved: false,
      fingerprint: null,
    },
  };
  for (const variant of /** @type {const} */ ([
    'outline',
    'solid',
    'duotone',
  ])) {
    const status = concept.availability[variant];
    if (status === 'absent') continue;
    if (status === 'synthetic' || concept.artworks[variant] === undefined) {
      variants[variant] = {
        artwork: 'synthetic',
        identity: null,
        approved: false,
        fingerprint: null,
      };
      continue;
    }
    const identity = /** @type {string} */ (identities[variant]);
    variants[variant] = {
      artwork: 'dedicated',
      identity,
      approved: view.variants[variant]?.approved ?? false,
      fingerprint: variantFingerprint(name, variant, identity),
    };
  }
  return {
    concept: name,
    state: view.state,
    ok: true,
    exitCode: EXIT_OK,
    approvedVariants: view.approvedVariants,
    fingerprint,
    variants,
    findings: [],
  };
}

/**
 * @param {ReviewQuery} query
 * @returns {string}
 */
export function formatHumanReview(query) {
  const lines = [`icons:review ${query.concept}`, ''];
  lines.push(`State: ${query.state}`);
  if (query.fingerprint !== null) {
    lines.push(`Fingerprint: ${query.fingerprint}`);
  }
  lines.push(
    `Approved variants: ${query.approvedVariants.length > 0 ? query.approvedVariants.join(', ') : '(none)'}`,
  );
  for (const variant of ['outline', 'solid', 'duotone']) {
    const info = query.variants[variant];
    if (!info) continue;
    const parts = [
      `artwork=${info.artwork}`,
      `approved=${info.approved ? 'yes' : 'no'}`,
    ];
    if (info.identity !== null)
      parts.push(`identity=${info.identity.slice(0, 12)}…`);
    if (info.fingerprint !== null)
      parts.push(`fingerprint=${info.fingerprint}`);
    lines.push(`  ${variant}: ${parts.join(', ')}`);
  }
  if (!query.ok) {
    for (const finding of query.findings) {
      lines.push(`  [ERROR] ${finding.rule}: ${finding.detail}`);
    }
  }
  return `${lines.join('\n')}\n`;
}

/**
 * @typedef {object} ApproveOptions
 * @property {string} [variant]
 * @property {string} [identity]
 * @property {boolean} [acceptWarnings]
 */

/**
 * Records approval for the inspected version from a single compilation:
 * identity, fingerprint, conformance, and record input all derive from the
 * same representation, so approval always binds the version effectively
 * inspected. Refuses when the reviewed content cannot be confirmed:
 * uncompilable sources, strict errors, unacknowledged warnings,
 * non-dedicated targets, or a fingerprint that no longer matches.
 *
 * Integral approval (no --variant) replaces the record with the current
 * dedicated set, retiring approvals of removed variants. Individual
 * approval (--variant) preserves every other decision without implicitly
 * approving set alterations: the concept stays review-required until an
 * integral approval covers the current set.
 *
 * @param {string} collectionDir
 * @param {string} name
 * @param {string} registryPath
 * @param {ApproveOptions} options
 * @returns {{ exitCode: number, message: string }}
 */
export function approveReview(collectionDir, name, registryPath, options) {
  const registry = loadReviewRegistry(registryPath);
  const { variant } = options;
  if (
    variant !== undefined &&
    variant !== 'outline' &&
    variant !== 'solid' &&
    variant !== 'duotone'
  ) {
    throw new CliUsageError(
      `unsupported variant "${variant}" (expected outline|solid|duotone)`,
    );
  }
  const target = compileReviewTarget(collectionDir, name);
  if (!target.ok || target.concept === null) {
    return {
      exitCode: EXIT_ERROR,
      message: `refusing approval: "${name}" does not compile, inspect its diagnostics first`,
    };
  }
  const concept = target.concept;
  const identities = conceptIdentities(concept);
  const dedicated = Object.keys(identities).sort();
  const record = registry.approvals[name];
  const targets =
    variant === undefined
      ? dedicated
      : concept.availability[
            /** @type {import('../../packages/icons/src/model/index.js').SolarisIconVariant} */ (
              variant
            )
          ] === 'dedicated' &&
          concept.artworks[
            /** @type {'outline' | 'solid' | 'duotone'} */ (variant)
          ] !== undefined
        ? [variant]
        : [];
  if (targets.length === 0) {
    return {
      exitCode: EXIT_ERROR,
      message:
        variant === undefined
          ? `refusing approval: "${name}" has no dedicated artwork`
          : `refusing approval: "${name}/${variant}" is not dedicated artwork (synthetic variants are never approved)`,
    };
  }
  if (
    variant !== undefined &&
    record !== undefined &&
    (record.approvedVariants.length !== dedicated.length ||
      [...record.approvedVariants]
        .sort()
        .some((approved, index) => approved !== dedicated[index]))
  ) {
    return {
      exitCode: EXIT_ERROR,
      message: `refusing individual approval: the dedicated variant set of "${name}" changed, record an integral approval first`,
    };
  }
  const strictFindings = [
    ...checkEmptyArtworks(concept),
    ...checkNewContribution(concept),
  ];
  const errors = strictFindings.filter((item) => item.severity === 'error');
  if (errors.length > 0) {
    return {
      exitCode: EXIT_ERROR,
      message: `refusing approval: strict conformance reports ${errors.length} error(s), run "pnpm icons:check ${name} --strict"`,
    };
  }
  const warnings = strictFindings.filter((item) => item.severity === 'warning');
  if (warnings.length > 0 && options.acceptWarnings !== true) {
    return {
      exitCode: EXIT_ERROR,
      message: `refusing approval: strict conformance reports ${warnings.length} warning(s), re-run with --accept-warnings as an explicit human decision`,
    };
  }
  const { identity } = options;
  if (identity === undefined) {
    throw new CliUsageError(
      'approval requires --identity <hash> from the query output',
    );
  }
  const expected =
    variant === undefined
      ? conceptFingerprint(name, identities)
      : variantFingerprint(
          name,
          variant,
          /** @type {string} */ (identities[variant]),
        );
  if (identity !== expected) {
    return {
      exitCode: EXIT_ERROR,
      message:
        'refusing approval: fingerprint mismatch, the artwork changed after inspection — re-inspect and approve the current version',
    };
  }
  /** @type {Record<string, { identity: string }>} */
  const merged = {};
  if (variant !== undefined) {
    for (const [key, approval] of Object.entries(
      registry.approvals[name]?.variants ?? {},
    )) {
      merged[key] = { identity: approval.identity };
    }
  }
  for (const approved of targets) {
    merged[approved] = {
      identity: /** @type {string} */ (identities[approved]),
    };
  }
  const approvedVariants =
    /** @type {import('../../packages/icons/src/model/index.js').SolarisIconVariant[]} */ (
      Object.keys(merged).sort()
    );
  /** @type {ReviewRegistry} */
  const next = {
    ...registry,
    approvals: {
      ...registry.approvals,
      [name]: { variants: merged, approvedVariants },
    },
  };
  saveReviewRegistry(registryPath, next);
  return {
    exitCode: EXIT_OK,
    message:
      variant === undefined
        ? `approved ${name} (${approvedVariants.join(', ')})`
        : `approved ${name}/${variant}`,
  };
}

/**
 * @param {string[]} argv
 * @param {string} collectionDir
 * @returns {{ exitCode: number }}
 */
export function runReview(argv, collectionDir) {
  /** @type {string[]} */
  let positional;
  /** @type {Record<string, string | boolean>} */
  let flags;
  try {
    ({ positional, flags } = parseArgs(argv));
    assertAllowedFlags(
      flags,
      new Set([
        'help',
        'approve',
        'variant',
        'identity',
        'accept-warnings',
        'json',
        'collection',
        'registry',
      ]),
    );
  } catch (error) {
    process.stderr.write(
      `icons:review: ${error instanceof Error ? error.message : String(error)}\n`,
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
      'icons:review: missing <name> argument. See --help.\n',
    );
    return { exitCode: EXIT_USAGE };
  }
  if (positional.length > 1) {
    process.stderr.write(
      'icons:review: one concept per invocation, batch approval is not offered. See --help.\n',
    );
    return { exitCode: EXIT_USAGE };
  }
  const rawVariant = flags['variant'];
  if (
    flags['approve'] !== true &&
    (rawVariant !== undefined || flags['identity'] !== undefined)
  ) {
    process.stderr.write(
      'icons:review: --variant and --identity only apply with --approve. See --help.\n',
    );
    return { exitCode: EXIT_USAGE };
  }
  let registryPath;
  try {
    registryPath = registryPathFromFlags(flags, collectionDir);
  } catch (error) {
    process.stderr.write(
      `icons:review: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_USAGE };
  }
  try {
    if (flags['approve'] !== true) {
      const query = queryReview(collectionDir, name, registryPath);
      if (flags['json'] === true) {
        process.stdout.write(`${JSON.stringify(query, null, 2)}\n`);
      } else {
        process.stdout.write(formatHumanReview(query));
      }
      return { exitCode: query.exitCode };
    }
    const variant = typeof rawVariant === 'string' ? rawVariant : undefined;
    const identity =
      typeof flags['identity'] === 'string' ? flags['identity'] : undefined;
    const result = approveReview(collectionDir, name, registryPath, {
      variant,
      identity,
      acceptWarnings: flags['accept-warnings'] === true,
    });
    if (result.exitCode === EXIT_OK) {
      process.stdout.write(`icons:review: ${result.message}\n`);
    } else {
      process.stderr.write(`icons:review: ${result.message}\n`);
    }
    return { exitCode: result.exitCode };
  } catch (error) {
    if (error instanceof CliUsageError) {
      process.stderr.write(`icons:review: ${error.message}\n`);
      return { exitCode: EXIT_USAGE };
    }
    process.stderr.write(
      `icons:review: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_ERROR };
  }
}

const isMain =
  process.argv[1] !== undefined && process.argv[1].endsWith('icons-review.mjs');
if (isMain) {
  runMain('icons:review', process.argv.slice(2), runReview);
}
