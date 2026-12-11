import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import { compileCollection, compileConcept } from '../icon-compiler.mjs';
import {
  ART_STANDARD_REF,
  IDENTITY_ALGORITHM,
  artworkIdentity,
  conceptFingerprint,
  variantFingerprint,
} from '../icon-identity.mjs';
import {
  buildReviewSnapshot,
  conceptIdentities,
  deriveReviewState,
  loadReviewRegistry,
  registryPathForCollection,
  saveReviewRegistry,
  tryLoadRegistry,
} from '../icon-review.mjs';
import { checkIconConcept } from '../icons-check.mjs';
import { inspectIconConcept } from '../icons-inspect.mjs';
import { queryReview } from '../icons-review.mjs';

const TOOLS_DIR = path.join(process.cwd(), 'tools', 'icons');
const REAL_COLLECTION = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'collection',
);
const REAL_REVIEW = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'review',
  'solaris-icons.review.json',
);
const REAL_GENERATED = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'generated',
);

const PILOT_18 = [
  'calendar',
  'check',
  'chevron-down',
  'download',
  'file-text',
  'folder',
  'heart',
  'home',
  'lock',
  'notification',
  'plus',
  'right-arrow',
  'search',
  'security',
  'settings',
  'trash',
  'user',
  'x',
];

const OUTLINE_ROOT =
  'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';

/**
 * @param {string} inner
 * @param {string} [rootAttrs]
 * @returns {string}
 */
function svg(inner, rootAttrs) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"${rootAttrs ? ` ${rootAttrs}` : ''}>${inner}</svg>`;
}

/**
 * @param {unknown} [overrides]
 * @returns {any}
 */
function validMetadata(overrides) {
  return {
    categories: ['test'],
    description: {
      'en-US': 'Test icon',
      'pt-BR': 'Icone de teste',
      'es-419': 'Icono de prueba',
    },
    keywords: { 'en-US': ['test'], 'pt-BR': ['teste'], 'es-419': ['prueba'] },
    provenance: 'review-fixture',
    legacy: {
      class: 'stroke-only',
      viewBox: '0 0 24 24',
      availableVariants: ['outline'],
      keywords: ['test'],
    },
    ...(overrides ?? {}),
  };
}

/**
 * @returns {{ root: string, collection: string, registry: string }}
 */
function makeEnv() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-review-'));
  const collection = path.join(root, 'collection');
  fs.mkdirSync(collection, { recursive: true });
  const registry = path.join(root, 'review', 'solaris-icons.review.json');
  fs.mkdirSync(path.dirname(registry), { recursive: true });
  fs.writeFileSync(
    registry,
    `${JSON.stringify(
      {
        version: 1,
        algorithm: IDENTITY_ALGORITHM,
        standard: ART_STANDARD_REF,
        standardRevision: '7a4d8b02',
        baselineCheckpoint: '7a4d8b02',
        pilotCommit: '9935c655',
        baseline: [],
        approvals: {},
      },
      null,
      2,
    )}\n`,
    'utf-8',
  );
  return { root, collection, registry };
}

/**
 * @param {string} collection
 * @param {string} name
 * @param {any} metadata
 * @param {Record<string, string>} sources
 */
function seedConcept(collection, name, metadata, sources) {
  fs.mkdirSync(path.join(collection, name), { recursive: true });
  for (const [variant, content] of Object.entries(sources)) {
    fs.writeFileSync(
      path.join(collection, name, `${variant}.svg`),
      content,
      'utf-8',
    );
  }
  fs.writeFileSync(
    path.join(collection, name, 'icon.json'),
    `${JSON.stringify(metadata, null, 2)}\n`,
    'utf-8',
  );
}

/**
 * @param {string} script
 * @param {string[]} args
 * @returns {{ status: number | null, stdout: string, stderr: string }}
 */
function runCli(script, args) {
  const result = spawnSync(
    process.execPath,
    [path.join(TOOLS_DIR, script), ...args],
    {
      encoding: 'utf-8',
    },
  );
  return {
    status: result.status,
    stdout: String(result.stdout ?? ''),
    stderr: String(result.stderr ?? ''),
  };
}

describe('versioned artwork review', () => {
  it('computes deterministic identities per dedicated variant', () => {
    const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
    const first = compileConcept('candidate', validMetadata(), { outline });
    const second = compileConcept('candidate', validMetadata(), { outline });
    const left = artworkIdentity(
      /** @type {any} */ (first.artworks['outline']),
    );
    const right = artworkIdentity(
      /** @type {any} */ (second.artworks['outline']),
    );
    expect(left).toMatch(/^[0-9a-f]{64}$/);
    expect(right).toBe(left);
    expect(conceptFingerprint('candidate', { outline: left })).toMatch(
      /^[0-9a-f]{64}$/,
    );
  });

  it('ignores formatting and descriptive metadata', () => {
    const inner = '<circle cx="12" cy="12" r="8"/>';
    const canonical = svg(inner, OUTLINE_ROOT);
    const reformatted = `<svg stroke-linejoin="round" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round">\n  <!-- author note -->\n  <circle r="8"  cx="12" cy="12" />\n</svg>`;
    const singleQuotes = `<svg xmlns="http://www.w3.org/2000/svg" viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='8'/></svg>`;
    const left = compileConcept('candidate', validMetadata(), {
      outline: canonical,
    });
    const middle = compileConcept('candidate', validMetadata(), {
      outline: reformatted,
    });
    const quoted = compileConcept('candidate', validMetadata(), {
      outline: singleQuotes,
    });
    const expected = artworkIdentity(
      /** @type {any} */ (left.artworks['outline']),
    );
    expect(
      artworkIdentity(/** @type {any} */ (middle.artworks['outline'])),
    ).toBe(expected);
    expect(
      artworkIdentity(/** @type {any} */ (quoted.artworks['outline'])),
    ).toBe(expected);
    const renamed = compileConcept(
      'candidate',
      validMetadata({
        categories: ['other'],
        description: {
          'en-US': 'Other',
          'pt-BR': 'Outro',
          'es-419': 'Otro',
        },
      }),
      { outline: canonical },
    );
    expect(
      artworkIdentity(/** @type {any} */ (renamed.artworks['outline'])),
    ).toBe(expected);
    const spacedMeta = validMetadata({
      legacy: {
        class: 'stroke-only',
        viewBox: '0  0  24  24',
        availableVariants: ['outline'],
        keywords: ['test'],
      },
    });
    const spaced = compileConcept('candidate', spacedMeta, {
      outline: canonical.replace(
        'viewBox="0 0 24 24"',
        'viewBox="0  0  24  24"',
      ),
    });
    expect(
      artworkIdentity(/** @type {any} */ (spaced.artworks['outline'])),
    ).toBe(expected);
  });

  it('invalidates identities on geometry, presentation, and semantics changes', () => {
    const base = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
    const reference = artworkIdentity(
      /** @type {any} */ (
        compileConcept('candidate', validMetadata(), { outline: base })
          .artworks['outline']
      ),
    );
    const geometry = svg('<circle cx="12" cy="12" r="7"/>', OUTLINE_ROOT);
    const presentation = svg(
      '<circle cx="12" cy="12" r="8"/>',
      OUTLINE_ROOT.replace('stroke-width="1.75"', 'stroke-width="2"'),
    );
    const wideMeta = validMetadata({
      legacy: {
        class: 'stroke-only',
        viewBox: '0 0 32 32',
        availableVariants: ['outline'],
        keywords: ['test'],
      },
    });
    const viewBox = svg(
      '<circle cx="12" cy="12" r="8"/>',
      OUTLINE_ROOT,
    ).replace('viewBox="0 0 24 24"', 'viewBox="0 0 32 32"');
    const semantics = svg(
      '<circle cx="12" cy="12" r="8" fill="currentColor" data-layer="secondary" data-treatment="fill"/>' +
        '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/>',
    );
    for (const [source, meta] of [
      [geometry, validMetadata()],
      [presentation, validMetadata()],
      [viewBox, wideMeta],
      [semantics, validMetadata()],
    ]) {
      const changed = artworkIdentity(
        /** @type {any} */ (
          compileConcept('candidate', meta, { outline: source }).artworks[
            'outline'
          ]
        ),
      );
      expect(changed).not.toBe(reference);
    }
  });

  it('derives legacy, unreviewed, reviewed, and review-required states', () => {
    const identities = { outline: 'a'.repeat(64) };
    expect(
      deriveReviewState({ identities, record: undefined, baselineHas: true }),
    ).toBe('legacy');
    expect(
      deriveReviewState({ identities, record: undefined, baselineHas: false }),
    ).toBe('unreviewed');
    const record = {
      variants: { outline: { identity: 'a'.repeat(64) } },
      approvedVariants: /** @type {const} */ (['outline']),
    };
    expect(deriveReviewState({ identities, record, baselineHas: false })).toBe(
      'reviewed',
    );
    expect(
      deriveReviewState({
        identities: { outline: 'b'.repeat(64) },
        record,
        baselineHas: false,
      }),
    ).toBe('review-required');
    expect(
      deriveReviewState({
        identities: { outline: 'a'.repeat(64), solid: 'c'.repeat(64) },
        record,
        baselineHas: false,
      }),
    ).toBe('review-required');
    expect(
      deriveReviewState({ identities: {}, record, baselineHas: false }),
    ).toBe('review-required');
  });

  it('approves the inspected version and preserves individual variants', () => {
    const { root, collection, registry } = makeEnv();
    try {
      const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
      const duotone = svg(
        '<circle cx="12" cy="12" r="8" fill="currentColor" opacity="0.2" data-layer="secondary" data-treatment="fill"/>' +
          '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/>',
      );
      seedConcept(collection, 'candidate', validMetadata(), {
        outline,
        duotone,
      });
      const before = queryReview(collection, 'candidate', registry);
      expect(before.state).toBe('unreviewed');
      const approved = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (before.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(approved.status).toBe(0);
      const reviewed = queryReview(collection, 'candidate', registry);
      expect(reviewed.state).toBe('reviewed');
      expect(reviewed.approvedVariants).toEqual(['duotone', 'outline']);

      const changed = svg('<circle cx="12" cy="12" r="7"/>', OUTLINE_ROOT);
      fs.writeFileSync(
        path.join(collection, 'candidate', 'outline.svg'),
        changed,
        'utf-8',
      );
      const required = queryReview(collection, 'candidate', registry);
      expect(required.state).toBe('review-required');
      expect(required.variants['outline']?.approved).toBe(false);
      expect(required.variants['duotone']?.approved).toBe(true);

      const stale = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (before.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(stale.status).toBe(1);
      expect(stale.stderr).toContain('fingerprint mismatch');
      expect(queryReview(collection, 'candidate', registry).state).toBe(
        'review-required',
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('supports per-variant approval and rejects invalid approvals', () => {
    const { root, collection, registry } = makeEnv();
    try {
      const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
      const duotone = svg(
        '<circle cx="12" cy="12" r="8" fill="currentColor" opacity="0.2" data-layer="secondary" data-treatment="fill"/>' +
          '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/>',
      );
      seedConcept(collection, 'candidate', validMetadata(), {
        outline,
        duotone,
      });
      const query = queryReview(collection, 'candidate', registry);
      const duoFingerprint = /** @type {string} */ (
        query.variants['duotone']?.fingerprint
      );
      const single = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--variant',
        'duotone',
        '--identity',
        duoFingerprint,
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(single.status).toBe(0);
      const partial = queryReview(collection, 'candidate', registry);
      expect(partial.state).toBe('review-required');
      expect(partial.variants['duotone']?.approved).toBe(true);
      expect(partial.variants['outline']?.approved).toBe(false);

      const missingIdentity = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(missingIdentity.status).toBe(2);

      const nonDedicated = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--variant',
        'solid',
        '--identity',
        'f'.repeat(64),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(nonDedicated.status).toBe(1);
      expect(nonDedicated.stderr).toContain('not dedicated');

      const batch = runCli('icons-review.mjs', [
        'candidate',
        'other',
        '--approve',
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(batch.status).toBe(2);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('requires an explicit decision for warnings but never for human review', () => {
    const { root, collection, registry } = makeEnv();
    try {
      const outline = svg(
        '<circle cx="12" cy="12" r="8"/>',
        OUTLINE_ROOT.replace('stroke-linecap="round"', 'stroke-linecap="butt"'),
      );
      seedConcept(collection, 'candidate', validMetadata(), { outline });
      const query = queryReview(collection, 'candidate', registry);
      expect(query.ok).toBe(true);
      const strict = checkIconConcept(collection, 'candidate', {
        strict: true,
      });
      expect(
        strict.findings.filter((item) => item.severity === 'warning').length,
      ).toBeGreaterThan(0);
      const refused = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (query.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(refused.status).toBe(1);
      expect(refused.stderr).toContain('--accept-warnings');
      const accepted = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (query.fingerprint),
        '--accept-warnings',
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(accepted.status).toBe(0);
      expect(queryReview(collection, 'candidate', registry).state).toBe(
        'reviewed',
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('refuses strict errors even with accepted warnings', () => {
    const { root, collection, registry } = makeEnv();
    try {
      const outline = svg(
        '<circle cx="12" cy="12" r="8"/>',
        OUTLINE_ROOT.replace('stroke-width="1.75"', 'stroke-width="2"'),
      );
      seedConcept(collection, 'candidate', validMetadata(), { outline });
      const query = queryReview(collection, 'candidate', registry);
      const refused = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (query.fingerprint),
        '--accept-warnings',
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(refused.status).toBe(1);
      expect(refused.stderr).toContain('strict conformance reports');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('records the 18 pilot approvals against a 209-concept baseline', () => {
    const registry = loadReviewRegistry(REAL_REVIEW);
    expect(registry.version).toBe(1);
    expect(registry.algorithm).toBe(IDENTITY_ALGORITHM);
    expect(registry.standard).toBe(ART_STANDARD_REF);
    // Real evidence: Iconography Pilot 9935c655 (18 concepts, 42 SVGs)
    // integrated by Checkpoint C 55721ca7; 7a4d8b02 touched no SVG.
    expect(Object.keys(registry.approvals).sort()).toEqual(
      [...PILOT_18].sort(),
    );
    expect([...registry.baseline].sort()).toHaveLength(209);
    for (const name of PILOT_18) {
      expect(registry.baseline).not.toContain(name);
    }
    let artworks = 0;
    for (const approval of Object.values(registry.approvals)) {
      artworks += Object.keys(approval.variants).length;
      for (const entry of Object.values(approval.variants)) {
        expect(entry.identity).toMatch(/^[0-9a-f]{64}$/);
      }
    }
    expect(artworks).toBe(42);
  });

  it('reports 18 reviewed and 209 legacy concepts in the collection', () => {
    const registry = loadReviewRegistry(REAL_REVIEW);
    const { concepts } = compileCollection(REAL_COLLECTION);
    expect(concepts).toHaveLength(227);
    const snapshot = buildReviewSnapshot(concepts, registry);
    const states = {
      reviewed: 0,
      legacy: 0,
      unreviewed: 0,
      'review-required': 0,
    };
    for (const entry of snapshot) {
      states[/** @type {keyof typeof states} */ (entry.state)] += 1;
    }
    expect(states).toEqual({
      reviewed: 18,
      legacy: 209,
      unreviewed: 0,
      'review-required': 0,
    });
    for (const name of PILOT_18) {
      expect(snapshot.find((entry) => entry.name === name)?.state).toBe(
        'reviewed',
      );
    }
  });

  it('keeps the review artifact synchronized with the registry', () => {
    const artifact =
      /** @type {{ algorithm: string, icons: Array<{ name: string, state: string, approvedVariants: string[] }> }} */ (
        JSON.parse(
          fs.readFileSync(
            path.join(REAL_GENERATED, 'solaris-icons.review.json'),
            'utf-8',
          ),
        )
      );
    expect(artifact.algorithm).toBe(IDENTITY_ALGORITHM);
    expect(artifact.icons).toHaveLength(227);
    const byName = new Map(artifact.icons.map((entry) => [entry.name, entry]));
    const home = /** @type {{ state: string, approvedVariants: string[] }} */ (
      byName.get('home')
    );
    const analytics =
      /** @type {{ state: string, approvedVariants: string[] }} */ (
        byName.get('analytics')
      );
    expect(home.state).toBe('reviewed');
    expect(home.approvedVariants).toEqual(['duotone', 'outline', 'solid']);
    expect(analytics.state).toBe('legacy');
    expect(analytics.approvedVariants).toEqual([]);
    const manifest = /** @type {{ files: Array<{ path: string }> }} */ (
      JSON.parse(
        fs.readFileSync(
          path.join(REAL_GENERATED, 'solaris-icons.manifest.json'),
          'utf-8',
        ),
      )
    );
    expect(manifest.files.map((file) => file.path)).toContain(
      'packages/icons/src/generated/solaris-icons.review.json',
    );
  });

  it('exposes review state in inspect and check without touching exit codes', () => {
    const inspection = inspectIconConcept(REAL_COLLECTION, 'home');
    expect(inspection.compiled).toBe(true);
    expect(inspection.review?.state).toBe('reviewed');
    expect(inspection.review?.approvedVariants).toContain('solid');
    expect(inspection.review?.variants['outline']?.approved).toBe(true);

    const legacyInspection = inspectIconConcept(REAL_COLLECTION, 'analytics');
    expect(legacyInspection.review?.state).toBe('legacy');

    const integrity = checkIconConcept(REAL_COLLECTION, 'home');
    expect(integrity.ok).toBe(true);
    expect(integrity.exitCode).toBe(0);
    expect(integrity.review?.state).toBe('reviewed');

    const strict = checkIconConcept(REAL_COLLECTION, 'analytics', {
      strict: true,
    });
    expect(strict.exitCode).toBe(1);
    expect(strict.review?.state).toBe('legacy');
  });

  it('retires removed variants only through integral re-approval', () => {
    const { root, collection, registry } = makeEnv();
    try {
      const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
      seedConcept(collection, 'candidate', validMetadata(), {
        outline,
        solid: svg('<rect x="4" y="4" width="16" height="16"/>'),
      });
      const before = queryReview(collection, 'candidate', registry);
      const approved = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (before.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(approved.status).toBe(0);
      expect(queryReview(collection, 'candidate', registry).state).toBe(
        'reviewed',
      );

      fs.rmSync(path.join(collection, 'candidate', 'solid.svg'));
      const required = queryReview(collection, 'candidate', registry);
      expect(required.state).toBe('review-required');
      expect(required.variants['solid']?.artwork).toBe('absent');

      const renewed = queryReview(collection, 'candidate', registry);
      const reintegrated = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (renewed.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(reintegrated.status).toBe(0);
      const record = loadReviewRegistry(registry).approvals['candidate'];
      expect(record?.approvedVariants).toEqual(['outline']);
      expect(record?.variants['solid']).toBe(undefined);
      expect(queryReview(collection, 'candidate', registry).state).toBe(
        'reviewed',
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('preserves sibling decisions on individual approval without approving set changes', () => {
    const { root, collection, registry } = makeEnv();
    try {
      const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
      seedConcept(collection, 'candidate', validMetadata(), {
        outline,
        solid: svg('<rect x="4" y="4" width="16" height="16"/>'),
      });
      const before = queryReview(collection, 'candidate', registry);
      const approved = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (before.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(approved.status).toBe(0);

      fs.rmSync(path.join(collection, 'candidate', 'solid.svg'));
      const changed = svg('<circle cx="12" cy="12" r="7"/>', OUTLINE_ROOT);
      fs.writeFileSync(
        path.join(collection, 'candidate', 'outline.svg'),
        changed,
        'utf-8',
      );
      const current = queryReview(collection, 'candidate', registry);
      expect(current.state).toBe('review-required');
      const single = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--variant',
        'outline',
        '--identity',
        /** @type {string} */ (current.variants['outline']?.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(single.status).toBe(1);
      expect(single.stderr).toContain('integral approval');
      const record = loadReviewRegistry(registry).approvals['candidate'];
      expect(record?.variants['outline']?.identity).not.toBe(
        current.variants['outline']?.identity,
      );
      expect(record?.variants['solid']).not.toBe(undefined);
      const after = queryReview(collection, 'candidate', registry);
      expect(after.state).toBe('review-required');
      expect(after.variants['outline']?.approved).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('never indicates current approval when art cannot be verified', () => {
    const { root, collection, registry } = makeEnv();
    try {
      const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
      seedConcept(collection, 'candidate', validMetadata(), { outline });
      const before = queryReview(collection, 'candidate', registry);
      const approved = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (before.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(approved.status).toBe(0);

      fs.writeFileSync(
        path.join(collection, 'candidate', 'outline.svg'),
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><script>alert(1)</script></svg>',
        'utf-8',
      );
      const query = queryReview(collection, 'candidate', registry);
      expect(query.ok).toBe(false);
      expect(query.state).toBe('review-required');
      expect(query.approvedVariants).toEqual(['outline']);
      for (const info of Object.values(query.variants)) {
        expect(info.approved).toBe(false);
        expect(info.identity).toBe(null);
      }
      const inspection = inspectIconConcept(collection, 'candidate');
      expect(inspection.compiled).toBe(false);
      expect(inspection.review?.state).toBe('review-required');
      expect(inspection.review?.approvedVariants).toEqual(['outline']);
      for (const info of Object.values(inspection.review?.variants ?? {})) {
        expect(info.approved).toBe(false);
      }
      const check = checkIconConcept(collection, 'candidate');
      expect(check.ok).toBe(false);
      expect(check.review?.state).toBe('review-required');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  /**
   * @returns {string}
   */
  function makeTempCollection() {
    return fs.mkdtempSync(path.join(os.tmpdir(), 'icons-review-invalid-'));
  }

  it('rejects unknown versions, algorithms, and incomplete registry headers', () => {
    const root = makeTempCollection();
    try {
      const valid = {
        version: 1,
        algorithm: IDENTITY_ALGORITHM,
        standard: ART_STANDARD_REF,
        standardRevision: '7a4d8b02',
        baselineCheckpoint: '7a4d8b02',
        pilotCommit: '9935c655',
        baseline: [],
        approvals: {},
      };
      const cases = [
        { ...valid, version: 2 },
        { ...valid, algorithm: 'solaris-art-identity/0' },
        { ...valid, standardRevision: undefined },
        { ...valid, baselineCheckpoint: '' },
        { ...valid, pilotCommit: undefined },
      ];
      for (const [index, body] of cases.entries()) {
        const file = path.join(root, `registry-${index}.json`);
        fs.writeFileSync(file, `${JSON.stringify(body)}\n`, 'utf-8');
        expect(() => loadReviewRegistry(file)).toThrow(/unsupported|misses/);
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('binds fingerprints to the single compiled representation', () => {
    const { root, collection, registry } = makeEnv();
    try {
      const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
      seedConcept(collection, 'candidate', validMetadata(), { outline });
      const query = queryReview(collection, 'candidate', registry);
      const { concepts } = compileCollection(collection);
      const concept = concepts.find((item) => item.name === 'candidate');
      expect(concept).toBeDefined();
      const identities = conceptIdentities(/** @type {any} */ (concept));
      expect(query.fingerprint).toBe(
        conceptFingerprint('candidate', identities),
      );
      const outlineIdentity = /** @type {string} */ (identities['outline']);
      expect(query.variants['outline']?.fingerprint).toBe(
        variantFingerprint('candidate', 'outline', outlineIdentity),
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('preserves the registry and leaves no residue on persistence failures', () => {
    const { root, collection, registry } = makeEnv();
    try {
      const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
      seedConcept(collection, 'candidate', validMetadata(), { outline });
      const query = queryReview(collection, 'candidate', registry);
      const approved = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (query.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(approved.status).toBe(0);
      const reviewDir = path.dirname(registry);
      expect(
        fs.readdirSync(reviewDir).filter((file) => file.includes('.tmp-')),
      ).toEqual([]);
      const stored = fs.readFileSync(registry, 'utf-8');

      const blocker = path.join(root, 'blocker');
      fs.writeFileSync(blocker, 'not a directory', 'utf-8');
      expect(() =>
        saveReviewRegistry(path.join(blocker, 'registry.json'), {
          version: 1,
          algorithm: IDENTITY_ALGORITHM,
          standard: ART_STANDARD_REF,
          standardRevision: '7a4d8b02',
          baselineCheckpoint: '7a4d8b02',
          pilotCommit: '9935c655',
          baseline: [],
          approvals: {},
        }),
      ).toThrow();
      expect(fs.readFileSync(registry, 'utf-8')).toBe(stored);
      expect(
        fs.readdirSync(reviewDir).filter((file) => file.includes('.tmp-')),
      ).toEqual([]);

      const stale = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        '0'.repeat(64),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(stale.status).toBe(1);
      expect(fs.readFileSync(registry, 'utf-8')).toBe(stored);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('preserves the registry and leaves no residue when replacement fails', () => {
    const { root, collection, registry } = makeEnv();
    try {
      const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
      seedConcept(collection, 'candidate', validMetadata(), { outline });
      const query = queryReview(collection, 'candidate', registry);
      const approved = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (query.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(approved.status).toBe(0);
      const stored = fs.readFileSync(registry, 'utf-8');
      const reviewDir = path.dirname(registry);

      const rename = vi.spyOn(fs, 'renameSync').mockImplementationOnce(() => {
        throw new Error('simulated replacement failure');
      });
      try {
        expect(() =>
          saveReviewRegistry(registry, {
            version: 1,
            algorithm: IDENTITY_ALGORITHM,
            standard: ART_STANDARD_REF,
            standardRevision: 'replacement',
            baselineCheckpoint: 'replacement',
            pilotCommit: 'replacement',
            baseline: [],
            approvals: {},
          }),
        ).toThrow(/simulated replacement failure/);
      } finally {
        rename.mockRestore();
      }
      expect(fs.readFileSync(registry, 'utf-8')).toBe(stored);
      expect(
        fs.readdirSync(reviewDir).filter((file) => file.includes('.tmp-')),
      ).toEqual([]);
    } finally {
      vi.restoreAllMocks();
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('distinguishes missing registries from unreadable or oversized ones', () => {
    const root = makeTempCollection();
    try {
      const collection = path.join(root, 'collection');
      fs.mkdirSync(collection, { recursive: true });
      expect(tryLoadRegistry(collection)).toBe(null);
      expect(() =>
        loadReviewRegistry(registryPathForCollection(collection)),
      ).toThrow(/cannot access review registry/);

      const registry = registryPathForCollection(collection);
      fs.mkdirSync(path.dirname(registry), { recursive: true });
      fs.writeFileSync(registry, '{invalid', 'utf-8');
      expect(() => loadReviewRegistry(registry)).toThrow(/not valid JSON/);
      expect(() => tryLoadRegistry(collection)).toThrow(/not valid JSON/);

      fs.writeFileSync(
        registry,
        `{"padding": "${'y'.repeat(70000)}"}`,
        'utf-8',
      );
      expect(() => loadReviewRegistry(registry)).not.toThrow(
        /maximum source size/,
      );
      expect(() => loadReviewRegistry(registry)).toThrow(
        /unsupported review registry version/,
      );

      fs.writeFileSync(
        registry,
        `{"padding": "${'y'.repeat(1100000)}"}`,
        'utf-8',
      );
      expect(() => loadReviewRegistry(registry)).toThrow(
        /maximum source size \(1048576 bytes\)/,
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('recovers stale temp files on save', () => {
    const { root, registry } = makeEnv();
    try {
      const stale = `${registry}.tmp-${process.pid}`;
      fs.writeFileSync(stale, 'stale', 'utf-8');
      saveReviewRegistry(registry, {
        version: 1,
        algorithm: IDENTITY_ALGORITHM,
        standard: ART_STANDARD_REF,
        standardRevision: 'test',
        baselineCheckpoint: 'test',
        pilotCommit: 'test',
        baseline: [],
        approvals: {},
      });
      expect(
        fs
          .readdirSync(path.dirname(registry))
          .filter((file) => file.includes('.tmp-')),
      ).toEqual([]);
      expect(
        /** @type {any} */ (JSON.parse(fs.readFileSync(registry, 'utf-8')))
          .version,
      ).toBe(1);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('refuses individual approval when the variant set changed', () => {
    const { root, collection, registry } = makeEnv();
    try {
      seedConcept(collection, 'candidate', validMetadata(), {
        outline: svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT),
        solid:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16"/></svg>',
      });
      const before = queryReview(collection, 'candidate', registry);
      const approved = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--identity',
        /** @type {string} */ (before.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(approved.status).toBe(0);
      fs.rmSync(path.join(collection, 'candidate', 'solid.svg'));
      const current = queryReview(collection, 'candidate', registry);
      expect(current.state).toBe('review-required');
      const single = runCli('icons-review.mjs', [
        'candidate',
        '--approve',
        '--variant',
        'outline',
        '--identity',
        /** @type {string} */ (current.variants['outline']?.fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(single.status).toBe(1);
      expect(single.stderr).toContain('integral approval');
      const record = loadReviewRegistry(registry).approvals['candidate'];
      expect(record?.approvedVariants).toEqual(['outline', 'solid']);
      expect(queryReview(collection, 'candidate', registry).state).toBe(
        'review-required',
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
