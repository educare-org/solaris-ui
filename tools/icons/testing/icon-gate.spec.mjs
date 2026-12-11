import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { resolveCiBase, runContributionGate } from '../icons-gate.mjs';

const TOOLS_DIR = path.join(process.cwd(), 'tools', 'icons');

const OUTLINE_ROOT =
  'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';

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
    provenance: 'gate-fixture',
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
 * @param {string} inner
 * @returns {string}
 */
function outlineSvg(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${OUTLINE_ROOT}>${inner}</svg>`;
}

/**
 * @returns {{ root: string, collection: string, registry: string }}
 */
function makeGitEnv() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-gate-'));
  const collection = path.join(root, 'collection');
  fs.mkdirSync(collection, { recursive: true });
  const registry = path.join(root, 'review', 'solaris-icons.review.json');
  writeRegistry(registry, { baseline: [], approvals: {} });
  git(root, 'init', '-q');
  return { root, collection, registry };
}

/**
 * @param {string} registryPath
 * @param {any} body
 */
function writeRegistry(registryPath, body) {
  fs.mkdirSync(path.dirname(registryPath), { recursive: true });
  fs.writeFileSync(
    registryPath,
    `${JSON.stringify(
      {
        version: 1,
        algorithm: 'solaris-art-identity/1',
        standard: 'docs/standards/icon-design-standard.md',
        standardRevision: 'test',
        baselineCheckpoint: 'test',
        pilotCommit: 'test',
        ...body,
      },
      null,
      2,
    )}\n`,
    'utf-8',
  );
}

/**
 * @param {string} root
 * @param {...string} args
 */
function git(root, ...args) {
  // Neutralize the machine-global commit-msg hook so fixture repositories
  // stay hermetic: hook behavior is unrelated to what the gate verifies.
  execFileSync('git', ['-c', 'core.hooksPath=', ...args], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

/**
 * @param {string} root
 */
function commitAll(root) {
  git(root, 'add', '-A');
  git(
    root,
    '-c',
    'user.email=gate@test',
    '-c',
    'user.name=gate',
    'commit',
    '-qm',
    'fixture',
  );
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

describe('contribution gate', () => {
  it('passes an unchanged legacy collection', () => {
    const { root, collection, registry } = makeGitEnv();
    try {
      writeRegistry(registry, { baseline: ['keep'], approvals: {} });
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      const result = runContributionGate(collection, { base: 'HEAD' });
      expect(result.ok).toBe(true);
      expect(result.exitCode).toBe(0);
      expect(result.findings).toEqual([]);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('rejects modified legacy art without a new approval', () => {
    const { root, collection, registry } = makeGitEnv();
    try {
      writeRegistry(registry, { baseline: ['keep'], approvals: {} });
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      fs.writeFileSync(
        path.join(collection, 'keep', 'outline.svg'),
        outlineSvg('<circle cx="12" cy="12" r="7"/>'),
        'utf-8',
      );
      const result = runContributionGate(collection, { base: 'HEAD' });
      expect(result.ok).toBe(false);
      expect(result.exitCode).toBe(1);
      expect(result.findings.map((finding) => finding.rule)).toContain(
        'gate-modified-unreviewed',
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('rejects unreviewed new concepts and accepts reviewed ones', () => {
    const { root, collection, registry } = makeGitEnv();
    try {
      writeRegistry(registry, { baseline: [], approvals: {} });
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      seedConcept(collection, 'fresh', validMetadata(), {
        outline: outlineSvg('<rect x="4" y="4" width="16" height="16"/>'),
      });
      const blocked = runContributionGate(collection, { base: 'HEAD' });
      expect(blocked.ok).toBe(false);
      expect(blocked.findings.map((finding) => finding.rule)).toContain(
        'gate-new-unreviewed',
      );

      const query = runCli('icons-review.mjs', [
        'fresh',
        '--json',
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(query.status).toBe(0);
      const fingerprint = /** @type {string} */ (
        JSON.parse(query.stdout).fingerprint
      );
      const approved = runCli('icons-review.mjs', [
        'fresh',
        '--approve',
        '--identity',
        fingerprint,
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(approved.status).toBe(0);
      const cleared = runContributionGate(collection, { base: 'HEAD' });
      expect(cleared.ok).toBe(true);
      expect(cleared.findings).toEqual([]);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('rejects strict errors on new concepts', () => {
    const { root, collection, registry } = makeGitEnv();
    try {
      writeRegistry(registry, { baseline: [], approvals: {} });
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      seedConcept(collection, 'heavy', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>').replace(
          'stroke-width="1.75"',
          'stroke-width="2"',
        ),
      });
      const result = runContributionGate(collection, { base: 'HEAD' });
      expect(result.ok).toBe(false);
      expect(result.findings.map((finding) => finding.rule)).toContain(
        'gate-new-nonconformant',
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('accepts descriptive and formatting-only changes without new approval', () => {
    const { root, collection, registry } = makeGitEnv();
    try {
      writeRegistry(registry, { baseline: ['keep'], approvals: {} });
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      fs.writeFileSync(
        path.join(collection, 'keep', 'icon.json'),
        `${JSON.stringify(
          validMetadata({
            description: {
              'en-US': 'Reworded depiction',
              'pt-BR': 'Outra descricao',
              'es-419': 'Otra descripcion',
            },
          }),
          null,
          2,
        )}\n`,
        'utf-8',
      );
      fs.writeFileSync(
        path.join(collection, 'keep', 'outline.svg'),
        `<svg viewBox="0 0 24 24"  xmlns="http://www.w3.org/2000/svg" ${OUTLINE_ROOT}>\n  <!-- author -->\n  <circle r="8"  cx="12" cy="12"/>\n</svg>`,
        'utf-8',
      );
      const result = runContributionGate(collection, { base: 'HEAD' });
      expect(result.ok).toBe(true);
      expect(result.findings).toEqual([]);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('requires integral re-approval after variant removal', () => {
    const { root, collection, registry } = makeGitEnv();
    try {
      writeRegistry(registry, { baseline: [], approvals: {} });
      commitAll(root);
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
        solid:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16"/></svg>',
      });
      const before = runContributionGate(collection, { base: 'HEAD' });
      expect(before.findings.map((finding) => finding.rule)).toContain(
        'gate-new-unreviewed',
      );
      const query = runCli('icons-review.mjs', [
        'keep',
        '--json',
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      const approved = runCli('icons-review.mjs', [
        'keep',
        '--approve',
        '--identity',
        /** @type {string} */ (JSON.parse(query.stdout).fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(approved.status).toBe(0);
      const accepted = runContributionGate(collection, { base: 'HEAD' });
      expect(accepted.ok).toBe(true);
      expect(accepted.findings).toEqual([]);
      commitAll(root);
      fs.rmSync(path.join(collection, 'keep', 'solid.svg'));
      const removed = runContributionGate(collection, { base: 'HEAD' });
      expect(removed.ok).toBe(false);
      expect(removed.findings.map((finding) => finding.rule)).toContain(
        'gate-modified-unreviewed',
      );
      const single = runCli('icons-review.mjs', [
        'keep',
        '--approve',
        '--variant',
        'outline',
        '--identity',
        /** @type {string} */ (
          JSON.parse(
            runCli('icons-review.mjs', [
              'keep',
              '--json',
              '--collection',
              collection,
              '--registry',
              registry,
            ]).stdout,
          ).variants['outline'].fingerprint
        ),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(single.status).toBe(1);
      expect(single.stderr).toContain('integral approval');
      const renewed = runCli('icons-review.mjs', [
        'keep',
        '--json',
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      const reintegrated = runCli('icons-review.mjs', [
        'keep',
        '--approve',
        '--identity',
        /** @type {string} */ (JSON.parse(renewed.stdout).fingerprint),
        '--collection',
        collection,
        '--registry',
        registry,
      ]);
      expect(reintegrated.status).toBe(0);
      const cleared = runContributionGate(collection, { base: 'HEAD' });
      expect(cleared.ok).toBe(true);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('reports removed concepts explicitly instead of hiding them', () => {
    const { root, collection, registry } = makeGitEnv();
    try {
      writeRegistry(registry, { baseline: ['gone'], approvals: {} });
      seedConcept(collection, 'gone', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      fs.rmSync(path.join(collection, 'gone'), { recursive: true });
      const result = runContributionGate(collection, { base: 'HEAD' });
      expect(result.ok).toBe(false);
      expect(result.findings.map((finding) => finding.rule)).toContain(
        'gate-concept-removed',
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('fails closed on missing, corrupt, or incompatible registries and bases', () => {
    const { root, collection, registry } = makeGitEnv();
    try {
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      writeRegistry(registry, { baseline: ['keep'], approvals: {} });

      const missing = runContributionGate(collection, {
        base: 'does-not-exist',
      });
      expect(missing.ok).toBe(false);
      expect(missing.findings[0]?.rule).toBe('gate-base-unavailable');

      fs.rmSync(registry);
      const gone = runContributionGate(collection, { base: 'HEAD' });
      expect(gone.ok).toBe(false);
      expect(gone.findings[0]?.rule).toBe('gate-registry');

      fs.writeFileSync(registry, '{invalid', 'utf-8');
      const corrupt = runContributionGate(collection, { base: 'HEAD' });
      expect(corrupt.ok).toBe(false);
      expect(corrupt.findings[0]?.rule).toBe('gate-registry');

      const outside = fs.mkdtempSync(
        path.join(os.tmpdir(), 'icons-gate-outside-'),
      );
      try {
        const homeless = runContributionGate(outside, { base: 'HEAD' });
        expect(homeless.ok).toBe(false);
        expect(homeless.findings[0]?.rule).toBe('gate-base-unavailable');
      } finally {
        fs.rmSync(outside, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('exposes predictable CLI behavior with JSON output', () => {
    const { root, collection } = makeGitEnv();
    try {
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      const json = runCli('icons-gate.mjs', [
        '--json',
        '--base',
        'HEAD',
        '--collection',
        collection,
      ]);
      expect(json.status).toBe(0);
      const payload = JSON.parse(json.stdout);
      expect(payload.base).toBe('HEAD');
      expect(payload.ok).toBe(true);
      expect(payload.findings).toEqual([]);

      const help = runCli('icons-gate.mjs', ['--help']);
      expect(help.status).toBe(0);
      expect(help.stdout).toContain('read-only');

      const extra = runCli('icons-gate.mjs', ['unexpected']);
      expect(extra.status).toBe(2);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('resolves no CI base outside GitHub Actions', () => {
    const { root, collection } = makeGitEnv();
    const previousActions = process.env['GITHUB_ACTIONS'];
    const previousEventPath = process.env['GITHUB_EVENT_PATH'];
    try {
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      delete process.env['GITHUB_ACTIONS'];
      delete process.env['GITHUB_EVENT_PATH'];
      expect(resolveCiBase(root)).toBe(null);
    } finally {
      if (previousActions === undefined) delete process.env['GITHUB_ACTIONS'];
      else process.env['GITHUB_ACTIONS'] = previousActions;
      if (previousEventPath === undefined) {
        delete process.env['GITHUB_EVENT_PATH'];
      } else {
        process.env['GITHUB_EVENT_PATH'] = previousEventPath;
      }
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('uses the CI pull-request base instead of comparing the worktree with itself', () => {
    const { root, collection, registry } = makeGitEnv();
    const previousActions = process.env['GITHUB_ACTIONS'];
    const previousEventPath = process.env['GITHUB_EVENT_PATH'];
    const previousEventName = process.env['GITHUB_EVENT_NAME'];
    try {
      writeRegistry(registry, { baseline: [], approvals: {} });
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      const baseSha = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], {
        encoding: 'utf-8',
      }).trim();
      // Fixture repositories carry no origin/develop or develop, so without
      // the CI event base the gate would fail on a missing base reference.
      const withoutCi = runContributionGate(collection, {});
      expect(withoutCi.ok).toBe(false);
      expect(withoutCi.findings[0]?.rule).toBe('gate-base-unavailable');

      const eventPath = path.join(root, 'event.json');
      fs.writeFileSync(
        eventPath,
        `${JSON.stringify({ pull_request: { base: { sha: baseSha } } })}\n`,
        'utf-8',
      );
      process.env['GITHUB_ACTIONS'] = 'true';
      process.env['GITHUB_EVENT_PATH'] = eventPath;
      process.env['GITHUB_EVENT_NAME'] = 'pull_request';
      expect(resolveCiBase(root)).toBe(baseSha);

      seedConcept(collection, 'fresh', validMetadata(), {
        outline: outlineSvg('<rect x="4" y="4" width="16" height="16"/>'),
      });
      const blocked = runContributionGate(collection, {});
      expect(blocked.ok).toBe(false);
      expect(blocked.findings.map((finding) => finding.rule)).toContain(
        'gate-new-unreviewed',
      );
    } finally {
      if (previousActions === undefined) delete process.env['GITHUB_ACTIONS'];
      else process.env['GITHUB_ACTIONS'] = previousActions;
      if (previousEventPath === undefined) {
        delete process.env['GITHUB_EVENT_PATH'];
      } else {
        process.env['GITHUB_EVENT_PATH'] = previousEventPath;
      }
      if (previousEventName === undefined) {
        delete process.env['GITHUB_EVENT_NAME'];
      } else {
        process.env['GITHUB_EVENT_NAME'] = previousEventName;
      }
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('fails closed when the CI event base is unavailable', () => {
    const { root, collection, registry } = makeGitEnv();
    const previousActions = process.env['GITHUB_ACTIONS'];
    const previousEventPath = process.env['GITHUB_EVENT_PATH'];
    const previousEventName = process.env['GITHUB_EVENT_NAME'];
    try {
      writeRegistry(registry, { baseline: [], approvals: {} });
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      const eventPath = path.join(root, 'event.json');
      fs.writeFileSync(
        eventPath,
        `${JSON.stringify({
          pull_request: { base: { sha: 'a'.repeat(40) } },
        })}\n`,
        'utf-8',
      );
      process.env['GITHUB_ACTIONS'] = 'true';
      process.env['GITHUB_EVENT_PATH'] = eventPath;
      process.env['GITHUB_EVENT_NAME'] = 'pull_request';
      expect(() => resolveCiBase(root)).toThrow(/unavailable/);
      const result = runContributionGate(collection, {});
      expect(result.ok).toBe(false);
      expect(result.findings[0]?.rule).toBe('gate-base-unavailable');
    } finally {
      if (previousActions === undefined) delete process.env['GITHUB_ACTIONS'];
      else process.env['GITHUB_ACTIONS'] = previousActions;
      if (previousEventPath === undefined) {
        delete process.env['GITHUB_EVENT_PATH'];
      } else {
        process.env['GITHUB_EVENT_PATH'] = previousEventPath;
      }
      if (previousEventName === undefined) {
        delete process.env['GITHUB_EVENT_NAME'];
      } else {
        process.env['GITHUB_EVENT_NAME'] = previousEventName;
      }
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('uses the CI push before SHA and rejects all-zero SHAs', () => {
    const { root, collection, registry } = makeGitEnv();
    const previousActions = process.env['GITHUB_ACTIONS'];
    const previousEventPath = process.env['GITHUB_EVENT_PATH'];
    const previousEventName = process.env['GITHUB_EVENT_NAME'];
    try {
      writeRegistry(registry, { baseline: [], approvals: {} });
      seedConcept(collection, 'keep', validMetadata(), {
        outline: outlineSvg('<circle cx="12" cy="12" r="8"/>'),
      });
      commitAll(root);
      const baseSha = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], {
        encoding: 'utf-8',
      }).trim();
      const eventPath = path.join(root, 'event.json');
      fs.writeFileSync(
        eventPath,
        `${JSON.stringify({ before: baseSha })}\n`,
        'utf-8',
      );
      process.env['GITHUB_ACTIONS'] = 'true';
      process.env['GITHUB_EVENT_PATH'] = eventPath;
      process.env['GITHUB_EVENT_NAME'] = 'push';
      expect(resolveCiBase(root)).toBe(baseSha);

      fs.writeFileSync(
        eventPath,
        `${JSON.stringify({ before: '0'.repeat(40) })}\n`,
        'utf-8',
      );
      expect(resolveCiBase(root)).toBe(null);

      fs.writeFileSync(
        eventPath,
        `${JSON.stringify({
          pull_request: { base: { sha: '0'.repeat(40) } },
          before: baseSha,
        })}\n`,
        'utf-8',
      );
      process.env['GITHUB_EVENT_NAME'] = 'pull_request';
      expect(resolveCiBase(root)).toBe(null);
    } finally {
      if (previousActions === undefined) delete process.env['GITHUB_ACTIONS'];
      else process.env['GITHUB_ACTIONS'] = previousActions;
      if (previousEventPath === undefined) {
        delete process.env['GITHUB_EVENT_PATH'];
      } else {
        process.env['GITHUB_EVENT_PATH'] = previousEventPath;
      }
      if (previousEventName === undefined) {
        delete process.env['GITHUB_EVENT_NAME'];
      } else {
        process.env['GITHUB_EVENT_NAME'] = previousEventName;
      }
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
