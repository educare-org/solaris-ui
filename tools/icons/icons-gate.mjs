import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import {
  compileConcept,
  compileCollectionWithSources,
  IconCompileError,
} from './icon-compiler.mjs';
import { checkEmptyArtworks } from './icons-check.mjs';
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
import {
  baselineSet,
  conceptIdentities,
  deriveReviewState,
  loadReviewRegistry,
  registryPathForCollection,
} from './icon-review.mjs';

/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconConcept} IconConcept
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconReviewRegistry} ReviewRegistry
 */

const HELP = `icons:gate — contribution gate for iconography (read-only)

Usage:
  pnpm icons:gate
  pnpm icons:gate --base origin/develop
  pnpm icons:gate --json

Flags:
  --base <ref>         Git reference to compare against (default: CI event
                       base when running under GitHub Actions, otherwise
                       origin/develop, then develop). Missing or unreadable
                       bases fail the gate.
  --collection <dir>   Advanced/testing override for the collection root.
  --json               Machine-readable output for AI agents.
  --help, -h           Show this help.

Behavior:
  - Never modifies files. Reads the worktree collection, the versioned
    review registry, and the base revision through read-only git commands.
  - Compares compiled art identities and variant availability between base
    and worktree (never raw bytes or metadata text):
      new concept        strict conformance without errors + reviewed state
      modified concept   same as new (including modified legacy concepts)
      descriptive-only   identical art, availability, and legacy class pass
                         with integrity alone; no new approval needed
      removed concept    always blocked: removals need an explicit Product
                         Owner decision recorded out of band, never silence
      unchanged legacy   grandfathered, no approval required
    Synthetic variants are never approved and never required. Concept
    removals are reported, never hidden.
  - Requires integrity for the whole worktree collection first. A missing,
    inaccessible, invalid, or incompatible registry fails the gate, as does
    an unavailable base reference: nothing missing ever counts as success.
    In CI the event base (pull-request base SHA, push before SHA) wins over
    origin/develop, so the worktree is never compared with itself;
    --skip check-icons-gate is ignored under GITHUB_ACTIONS.
  - The mandatory gate runs in CI through check-icons-gate (check:push with
    --base origin/develop). Reviewer responsibility: the gate checks
    evidence, it never authenticates approvers; every approval stays
    subject to human PR review.

Exit codes:
  0  contribution is clear (or nothing changed)
  1  blocking finding (integrity, nonconformance, unreviewed art, removed
     concept, bad registry, unavailable base)
  2  usage error (bad flags)
`;

/**
 * @typedef {object} GateFinding
 * @property {'error'} severity
 * @property {string} rule
 * @property {string} concept
 * @property {string} [variant]
 * @property {string} [file]
 * @property {string} detail
 */

/**
 * @typedef {object} GateResult
 * @property {string} base
 * @property {boolean} ok
 * @property {number} exitCode
 * @property {{ errors: number }} counts
 * @property {GateFinding[]} findings
 */

/**
 * @param {string} repoRoot
 * @param {string[]} args
 * @returns {string}
 */
function git(repoRoot, args) {
  try {
    return execFileSync('git', ['-C', repoRoot, ...args], {
      encoding: 'utf-8',
      maxBuffer: 32 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    throw new CliUsageError(
      `git ${args[0] ?? ''} failed: ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`,
    );
  }
}

class GateFailure extends Error {
  /** @type {string} */
  rule;
  /** @type {string} */
  concept;
  /**
   * @param {string} rule
   * @param {string} concept
   * @param {string} detail
   */
  constructor(rule, concept, detail) {
    super(detail);
    this.name = 'GateFailure';
    this.rule = rule;
    this.concept = concept;
  }
}

/**
 * @param {string} repoRoot
 * @param {string} ref
 */
function assertRef(repoRoot, ref) {
  try {
    execFileSync(
      'git',
      ['-C', repoRoot, 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`],
      {
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
  } catch {
    throw new GateFailure(
      'gate-base-unavailable',
      'base',
      `base reference "${ref}" is unavailable (fetch it first); nothing missing counts as success`,
    );
  }
}

/**
 * Whether a value is a usable commit SHA (40 hex digits, not the empty tree).
 *
 * @param {unknown} value
 * @returns {value is string}
 */
function isUsableSha(value) {
  return (
    typeof value === 'string' &&
    /^[0-9a-fA-F]{40}$/.test(value) &&
    value !== '0000000000000000000000000000000000000000'
  );
}

/**
 * @param {string} repoRoot
 * @param {string} ref
 * @returns {boolean}
 */
function refExists(repoRoot, ref) {
  try {
    execFileSync(
      'git',
      ['-C', repoRoot, 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`],
      { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * CI event base: pull-request base SHA, else push before SHA. Explicit
 * --base always wins; this only feeds the default chain under
 * GITHUB_ACTIONS so CI never compares the worktree with itself. A usable
 * event SHA that cannot be resolved fails closed; an unreadable event
 * payload falls through to the branch defaults (which also fail closed
 * when unavailable).
 *
 * @param {string} repoRoot
 * @returns {string | null}
 */
export function resolveCiBase(repoRoot) {
  if (process.env['GITHUB_ACTIONS'] !== 'true') return null;
  const eventPath = process.env['GITHUB_EVENT_PATH'];
  if (typeof eventPath !== 'string' || eventPath.length === 0) return null;
  /** @type {unknown} */
  let event;
  try {
    event = JSON.parse(fs.readFileSync(eventPath, 'utf-8'));
  } catch {
    return null;
  }
  const record = /** @type {Record<string, unknown>} */ (
    typeof event === 'object' && event !== null ? event : {}
  );
  const pullRequest = /** @type {Record<string, unknown>} */ (
    typeof record['pull_request'] === 'object' &&
    record['pull_request'] !== null
      ? /** @type {Record<string, unknown>} */ (record['pull_request'])
      : {}
  );
  const base = /** @type {Record<string, unknown>} */ (
    typeof pullRequest['base'] === 'object' && pullRequest['base'] !== null
      ? /** @type {Record<string, unknown>} */ (pullRequest['base'])
      : {}
  );
  const prSha = base['sha'];
  if (isUsableSha(prSha)) {
    if (!refExists(repoRoot, prSha)) {
      throw new GateFailure(
        'gate-base-unavailable',
        'base',
        `CI pull-request base "${prSha}" is unavailable (fetch-depth must be 0); nothing missing counts as success`,
      );
    }
    return prSha;
  }
  if (process.env['GITHUB_EVENT_NAME'] === 'push') {
    const before = record['before'];
    if (isUsableSha(before)) {
      if (!refExists(repoRoot, before)) {
        throw new GateFailure(
          'gate-base-unavailable',
          'base',
          `CI push base "${before}" is unavailable (fetch-depth must be 0); nothing missing counts as success`,
        );
      }
      return before;
    }
  }
  return null;
}

/**
 * Default base: explicit flag wins, then the CI event base under
 * GITHUB_ACTIONS, then origin/develop, then develop.
 * An unresolvable default is a blocking failure, never a silent pass.
 *
 * @param {string | undefined} explicit
 * @param {string} repoRoot
 * @returns {string}
 */
function resolveBase(explicit, repoRoot) {
  if (explicit !== undefined) {
    assertRef(repoRoot, explicit);
    return explicit;
  }
  const ciBase = resolveCiBase(repoRoot);
  if (ciBase !== null) return ciBase;
  for (const candidate of ['origin/develop', 'develop']) {
    if (refExists(repoRoot, candidate)) return candidate;
  }
  throw new GateFailure(
    'gate-base-unavailable',
    'base',
    'no base reference: pass --base <ref> or fetch origin/develop; nothing missing counts as success',
  );
}

/**
 * @param {string} repoRoot
 * @param {string} base
 * @param {string} collectionPosix
 * @returns {Map<string, Map<string, string>>}
 */
function readBaseTree(repoRoot, base, collectionPosix) {
  const out = git(repoRoot, [
    'ls-tree',
    '-r',
    '--name-only',
    base,
    '--',
    collectionPosix,
  ]);
  /** @type {Map<string, Map<string, string>>} */
  const tree = new Map();
  for (const line of out.split('\n')) {
    const trimmed = line.trim();
    if (trimmed === '') continue;
    const relative = trimmed.startsWith(collectionPosix + '/')
      ? trimmed.slice(collectionPosix.length + 1)
      : trimmed;
    const slash = relative.indexOf('/');
    if (slash === -1) continue;
    const concept = relative.slice(0, slash);
    const file = relative.slice(slash + 1);
    if (concept === '' || file === '' || file.includes('/')) continue;
    let files = tree.get(concept);
    if (!files) {
      files = new Map();
      tree.set(concept, files);
    }
    files.set(file, trimmed);
  }
  return tree;
}

/**
 * @param {string} repoRoot
 * @param {string} base
 * @param {string} repoPath
 * @returns {string}
 */
function readBaseFile(repoRoot, base, repoPath) {
  try {
    return execFileSync(
      'git',
      ['-C', repoRoot, 'show', `${base}:${repoPath}`],
      {
        encoding: 'utf-8',
        maxBuffer: 32 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
  } catch {
    throw new GateFailure(
      'gate-base-unavailable',
      'base',
      `cannot read base file "${repoPath}" from ${base}`,
    );
  }
}

/**
 * @param {GateFinding[]} findings
 * @param {string} rule
 * @param {string} concept
 * @param {string} detail
 */
function block(findings, rule, concept, detail) {
  findings.push({ severity: 'error', rule, concept, detail });
}

/**
 * @typedef {object} GateOptions
 * @property {string} [base]
 */

/**
 * Runs the contribution gate. Read-only: worktree sources, the versioned
 * registry, and the base revision are read, never written.
 *
 * @param {string} collectionDir
 * @param {GateOptions} [options]
 * @returns {GateResult}
 */
export function runContributionGate(collectionDir, options) {
  /** @type {GateFinding[]} */
  const findings = [];
  let base = '';
  /**
   * @param {string} rule
   * @param {string} concept
   * @param {string} detail
   * @returns {GateResult}
   */
  const finish = (rule, concept, detail) => {
    /** @type {GateFinding} */
    const entry = { severity: 'error', rule, concept, detail };
    return {
      base,
      ok: false,
      exitCode: EXIT_ERROR,
      counts: { errors: findings.length + 1 },
      findings: [...findings, entry],
    };
  };

  let repoRoot;
  try {
    repoRoot = execFileSync(
      'git',
      ['-C', path.resolve(collectionDir), 'rev-parse', '--show-toplevel'],
      { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] },
    ).trim();
  } catch {
    return finish(
      'gate-base-unavailable',
      'base',
      'collection is not inside a git repository; the gate cannot compare without a base',
    );
  }
  try {
    base = resolveBase(options?.base, repoRoot);
  } catch (error) {
    if (error instanceof GateFailure) {
      return finish(error.rule, error.concept, error.message);
    }
    throw error;
  }

  let registry;
  try {
    registry = loadReviewRegistry(registryPathForCollection(collectionDir));
  } catch (error) {
    return finish(
      'gate-registry',
      'registry',
      error instanceof Error ? error.message : String(error),
    );
  }
  const baseline = baselineSet(registry);

  /** @type {IconConcept[]} */
  let concepts;
  try {
    concepts = compileCollectionWithSources(collectionDir).result.concepts;
  } catch (error) {
    return finish(
      'gate-integrity',
      error instanceof IconCompileError ? error.concept : 'collection',
      error instanceof Error ? error.message : String(error),
    );
  }
  const byName = new Map(concepts.map((concept) => [concept.name, concept]));

  let baseTree;
  try {
    const rel = path
      .relative(repoRoot, path.resolve(collectionDir))
      .split(path.sep)
      .join('/');
    baseTree = readBaseTree(repoRoot, base, rel === '' ? '.' : rel);
  } catch (error) {
    if (error instanceof GateFailure) {
      return finish(error.rule, error.concept, error.message);
    }
    return finish(
      'gate-base-unavailable',
      'base',
      error instanceof Error ? error.message : String(error),
    );
  }
  const baseNames = new Set(baseTree.keys());

  for (const concept of concepts) {
    const baseFiles = baseTree.get(concept.name);
    if (baseFiles === undefined) {
      requireReviewed(
        findings,
        concept,
        registry,
        baseline,
        `new concept "${concept.name}" needs strict conformance and recorded approval`,
        'gate-new',
      );
      continue;
    }
    const compared = compareWithBase(
      repoRoot,
      base,
      baseFiles,
      concept,
      baseNames,
    );
    if (compared === 'unreadable') {
      block(
        findings,
        'gate-base-unavailable',
        concept.name,
        `cannot read base sources for "${concept.name}" from ${base}`,
      );
      continue;
    }
    if (compared === 'descriptive') continue;
    requireReviewed(
      findings,
      concept,
      registry,
      baseline,
      `modified concept "${concept.name}" needs strict conformance and recorded approval`,
      'gate-modified',
    );
  }
  for (const baseName of baseTree.keys()) {
    if (!byName.has(baseName)) {
      const files = baseTree.get(baseName);
      if (files !== undefined && files.has('icon.json')) {
        block(
          findings,
          'gate-concept-removed',
          baseName,
          `concept "${baseName}" was removed; removals need an explicit Product Owner decision recorded out of band`,
        );
      }
    }
  }

  return {
    base,
    ok: findings.length === 0,
    exitCode: findings.length === 0 ? EXIT_OK : EXIT_ERROR,
    counts: { errors: findings.length },
    findings,
  };
}

/**
 * @param {GateFinding[]} findings
 * @param {IconConcept} concept
 * @param {ReviewRegistry} registry
 * @param {Set<string>} baseline
 * @param {string} label
 * @param {string} prefix
 */
function requireReviewed(findings, concept, registry, baseline, label, prefix) {
  const strictFindings = [
    ...checkEmptyArtworks(concept),
    ...checkNewContribution(concept),
  ];
  if (strictFindings.some((item) => item.severity === 'error')) {
    block(
      findings,
      `${prefix}-nonconformant`,
      concept.name,
      `${label} (strict errors)`,
    );
    return;
  }
  const state = deriveReviewState({
    identities: conceptIdentities(concept),
    record: registry.approvals[concept.name],
    baselineHas: baseline.has(concept.name),
  });
  if (state !== 'reviewed') {
    block(
      findings,
      `${prefix}-unreviewed`,
      concept.name,
      `${label} (state: ${state})`,
    );
  }
}

/**
 * Compares base sources with the compiled worktree concept: identical
 * dedicated identities, identical availability, and identical legacy class
 * mean descriptive-only; anything else is a modification.
 *
 * @param {string} repoRoot
 * @param {string} base
 * @param {Map<string, string>} baseFiles
 * @param {IconConcept} concept
 * @param {Set<string>} baseNames
 * @returns {'descriptive' | 'modified' | 'unreadable'}
 */
function compareWithBase(repoRoot, base, baseFiles, concept, baseNames) {
  const metaRaw = baseFiles.has('icon.json')
    ? readBase(repoRoot, base, baseFiles)
    : undefined;
  if (metaRaw === undefined) return 'unreadable';
  /** @type {unknown} */
  let meta;
  try {
    meta = JSON.parse(metaRaw);
  } catch {
    return 'unreadable';
  }
  /** @type {{ outline?: string, solid?: string, duotone?: string }} */
  const sources = {};
  for (const variant of ['outline', 'solid', 'duotone']) {
    const repoPath = baseFiles.get(`${variant}.svg`);
    if (repoPath === undefined) continue;
    try {
      sources[/** @type {'outline' | 'solid' | 'duotone'} */ (variant)] =
        readBase(repoRoot, base, baseFiles, repoPath);
    } catch {
      return 'unreadable';
    }
  }
  if (sources.outline === undefined) return 'unreadable';
  /** @type {Map<string, string>} */
  const aliasOwners = new Map();
  let compiled;
  try {
    compiled = compileConcept(
      concept.name,
      /** @type {import('../../packages/icons/src/model/index.js').SolarisIconCollectionMetadata} */ (
        meta
      ),
      /** @type {{ outline: string, solid?: string, duotone?: string }} */ (
        sources
      ),
      { conceptNames: baseNames, aliasOwners },
    );
  } catch {
    return 'unreadable';
  }
  const before = conceptIdentities(compiled);
  const after = conceptIdentities(concept);
  const beforeKeys = Object.keys(before).sort();
  const afterKeys = Object.keys(after).sort();
  if (
    beforeKeys.length !== afterKeys.length ||
    beforeKeys.some((key, index) => key !== afterKeys[index])
  ) {
    return 'modified';
  }
  for (const key of beforeKeys) {
    if (before[key] !== after[key]) return 'modified';
  }
  for (const variant of /** @type {const} */ ([
    'outline',
    'solid',
    'duotone',
  ])) {
    if (compiled.availability[variant] !== concept.availability[variant]) {
      return 'modified';
    }
  }
  const beforeClass = /** @type {any} */ (meta)?.legacy?.class;
  if (beforeClass !== concept.metadata.legacy.class) return 'modified';
  return 'descriptive';
}

/**
 * @param {string} repoRoot
 * @param {string} base
 * @param {Map<string, string>} baseFiles
 * @param {string} [repoPath]
 * @returns {string | undefined}
 */
function readBase(repoRoot, base, baseFiles, repoPath) {
  if (repoPath !== undefined) return readBaseFile(repoRoot, base, repoPath);
  const metaPath = baseFiles.get('icon.json');
  if (metaPath === undefined) return undefined;
  return readBaseFile(repoRoot, base, metaPath);
}

/**
 * @param {string[]} argv
 * @param {string} collectionDir
 * @returns {{ exitCode: number }}
 */
export function runGate(argv, collectionDir) {
  /** @type {string[]} */
  let positional;
  /** @type {Record<string, string | boolean>} */
  let flags;
  try {
    ({ positional, flags } = parseArgs(argv));
    assertAllowedFlags(flags, new Set(['help', 'base', 'json', 'collection']));
  } catch (error) {
    process.stderr.write(
      `icons:gate: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_USAGE };
  }
  if (flags['help'] === true) {
    process.stdout.write(`${HELP}\n`);
    return { exitCode: EXIT_OK };
  }
  if (positional.length > 0) {
    process.stderr.write(
      'icons:gate: this command takes no positional arguments. See --help.\n',
    );
    return { exitCode: EXIT_USAGE };
  }
  const rawBase = flags['base'];
  if (rawBase !== undefined && typeof rawBase !== 'string') {
    process.stderr.write('icons:gate: flag --base requires a value.\n');
    return { exitCode: EXIT_USAGE };
  }
  if (typeof rawBase === 'string' && rawBase.startsWith('-')) {
    process.stderr.write(
      'icons:gate: flag --base requires a git reference, not a flag.\n',
    );
    return { exitCode: EXIT_USAGE };
  }
  try {
    const result = runContributionGate(collectionDir, {
      base: typeof rawBase === 'string' ? rawBase : undefined,
    });
    if (flags['json'] === true) {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    } else {
      process.stdout.write(formatGateReport(result));
    }
    return { exitCode: result.exitCode };
  } catch (error) {
    if (error instanceof CliUsageError) {
      process.stderr.write(`icons:gate: ${error.message}\n`);
      return { exitCode: EXIT_USAGE };
    }
    process.stderr.write(
      `icons:gate: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    return { exitCode: EXIT_ERROR };
  }
}

/**
 * @param {GateResult} result
 * @returns {string}
 */
export function formatGateReport(result) {
  const lines = [`icons:gate (base: ${result.base || 'unresolved'})`];
  if (result.findings.length === 0) {
    lines.push('  No findings: contribution is clear.');
  } else {
    for (const finding of result.findings) {
      lines.push(
        `  [ERROR] ${finding.rule} (${finding.concept}): ${finding.detail}`,
      );
    }
  }
  lines.push(
    `Summary: ${result.counts.errors} error(s). ${result.ok ? 'Contribution is clear.' : 'Contribution is blocked — resolve every finding before merge.'}`,
  );
  lines.push(
    'Note: the gate checks evidence and never authenticates approvers; every approval stays subject to human PR review.',
  );
  return `${lines.join('\n')}\n`;
}

const isMain =
  process.argv[1] !== undefined && process.argv[1].endsWith('icons-gate.mjs');
if (isMain) {
  runMain('icons:gate', process.argv.slice(2), runGate);
}
