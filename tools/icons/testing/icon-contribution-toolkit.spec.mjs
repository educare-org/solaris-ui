import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import { checkIconConcept } from '../icons-check.mjs';
import { loadCollectionIndex } from '../icon-cli-shared.mjs';
import { inspectIconConcept } from '../icons-inspect.mjs';
import { createIconConcept, emptyScaffoldForVariant } from '../icons-new.mjs';

const TOOLS_DIR = path.join(process.cwd(), 'tools', 'icons');
const REAL_COLLECTION = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'collection',
);
const REAL_GENERATED = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'generated',
);

const CANONICAL_OUTLINE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/></svg>';

const CANONICAL_DUOTONE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="currentColor" opacity="0.2" data-layer="secondary" data-treatment="fill"/><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/></svg>';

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
    provenance: 'toolkit-fixture',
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
 * @returns {string}
 */
function makeTempCollection() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'icons-toolkit-'));
}

/**
 * @param {string} root
 * @param {string} relative
 * @param {string} content
 */
function writeTempFile(root, relative, content) {
  const full = path.join(root, relative);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf-8');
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

/**
 * @param {string} collectionDir
 * @param {string} name
 * @param {any} metadata
 * @param {string} outline
 * @param {string} [duotone]
 */
function seedValidConcept(collectionDir, name, metadata, outline, duotone) {
  fs.mkdirSync(path.join(collectionDir, name), { recursive: true });
  fs.writeFileSync(
    path.join(collectionDir, name, 'outline.svg'),
    outline,
    'utf-8',
  );
  if (duotone !== undefined) {
    fs.writeFileSync(
      path.join(collectionDir, name, 'duotone.svg'),
      duotone,
      'utf-8',
    );
  }
  fs.writeFileSync(
    path.join(collectionDir, name, 'icon.json'),
    `${JSON.stringify(metadata, null, 2)}\n`,
    'utf-8',
  );
}

/**
 * @param {string} dir
 * @returns {Map<string, string>}
 */
function snapshotFiles(dir) {
  /** @type {Map<string, string>} */
  const snapshot = new Map();
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      for (const [nested, content] of snapshotFiles(full)) {
        snapshot.set(path.join(entry.name, nested), content);
      }
    } else if (entry.isFile()) {
      snapshot.set(entry.name, fs.readFileSync(full, 'utf-8'));
    }
  }
  return snapshot;
}

describe('icon contribution toolkit', () => {
  it('creates a scaffold with the canonical outline root and incomplete metadata', () => {
    const root = makeTempCollection();
    try {
      const result = createIconConcept({ collectionDir: root, name: 'rocket' });
      expect(result.addedVariant).toBe(false);
      const outline = fs.readFileSync(
        path.join(root, 'rocket', 'outline.svg'),
        'utf-8',
      );
      expect(outline).toContain('viewBox="0 0 24 24"');
      expect(outline).toContain('fill="none"');
      expect(outline).toContain('stroke="currentColor"');
      expect(outline).toContain('stroke-width="1.75"');
      expect(outline).toContain('stroke-linecap="round"');
      expect(outline).toContain('stroke-linejoin="round"');
      const metadata = JSON.parse(
        fs.readFileSync(path.join(root, 'rocket', 'icon.json'), 'utf-8'),
      );
      expect(metadata.description['en-US']).toBe('');
      expect(metadata.categories).toEqual([]);
      const check = checkIconConcept(root, 'rocket');
      expect(check.mode).toBe('integrity');
      expect(check.ok).toBe(false);
      expect(check.exitCode).toBe(1);
      expect(check.findings.some((item) => item.rule === 'compile')).toBe(true);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('creates empty solid and duotone scaffolds with per-variant roots', () => {
    const root = makeTempCollection();
    try {
      createIconConcept({
        collectionDir: root,
        name: 'rocket',
        variant: 'solid',
      });
      const solid = fs.readFileSync(
        path.join(root, 'rocket', 'solid.svg'),
        'utf-8',
      );
      expect(solid).toContain('viewBox="0 0 24 24"');
      expect(solid).toContain('fill="currentColor"');
      expect(solid).not.toContain('<path');
      expect(solid).not.toContain('<circle');

      createIconConcept({ collectionDir: root, name: 'gem' });
      const added = createIconConcept({
        collectionDir: root,
        name: 'gem',
        variant: 'duotone',
      });
      expect(added.addedVariant).toBe(true);
      const duotone = fs.readFileSync(
        path.join(root, 'gem', 'duotone.svg'),
        'utf-8',
      );
      expect(duotone).toContain('stroke-width="1.75"');
      expect(duotone).not.toContain('data-layer');

      expect(emptyScaffoldForVariant('outline')).toContain(
        'stroke-width="1.75"',
      );
      expect(emptyScaffoldForVariant('solid')).toContain('fill="currentColor"');
      expect(emptyScaffoldForVariant('duotone')).toContain(
        'stroke="currentColor"',
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('flags empty scaffolds as incomplete even with valid metadata', () => {
    const root = makeTempCollection();
    try {
      createIconConcept({
        collectionDir: root,
        name: 'rocket',
        variant: 'solid',
      });
      fs.writeFileSync(
        path.join(root, 'rocket', 'icon.json'),
        `${JSON.stringify(validMetadata(), null, 2)}\n`,
        'utf-8',
      );
      const check = checkIconConcept(root, 'rocket');
      expect(check.ok).toBe(false);
      expect(check.exitCode).toBe(1);
      const rules = check.findings.map((item) => item.rule);
      expect(rules).toContain('scaffold-empty-artwork');
      const empty = check.findings.find(
        (item) => item.rule === 'scaffold-empty-artwork',
      );
      expect(empty?.severity).toBe('error');
      expect(empty?.variant).toBe('outline');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('imports a valid SVG verbatim', () => {
    const root = makeTempCollection();
    try {
      writeTempFile(root, 'in.svg', CANONICAL_OUTLINE);
      createIconConcept({
        collectionDir: root,
        name: 'rocket',
        fromPath: path.join(root, 'in.svg'),
        variant: 'outline',
      });
      const written = fs.readFileSync(
        path.join(root, 'rocket', 'outline.svg'),
        'utf-8',
      );
      expect(written).toBe(CANONICAL_OUTLINE);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('rejects unsafe sources without leaving a partial concept', () => {
    const root = makeTempCollection();
    try {
      writeTempFile(
        root,
        'bad.svg',
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><script>alert(1)</script></svg>',
      );
      let failed = false;
      try {
        createIconConcept({
          collectionDir: root,
          name: 'rocket',
          fromPath: path.join(root, 'bad.svg'),
          variant: 'outline',
        });
      } catch {
        failed = true;
      }
      expect(failed).toBe(true);
      expect(fs.existsSync(path.join(root, 'rocket'))).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('adds a variant while preserving metadata and existing files', () => {
    const root = makeTempCollection();
    try {
      writeTempFile(root, 'duo.svg', CANONICAL_DUOTONE);
      createIconConcept({ collectionDir: root, name: 'rocket' });
      const beforeMeta = fs.readFileSync(
        path.join(root, 'rocket', 'icon.json'),
        'utf-8',
      );
      const beforeOutline = fs.readFileSync(
        path.join(root, 'rocket', 'outline.svg'),
        'utf-8',
      );
      const added = createIconConcept({
        collectionDir: root,
        name: 'rocket',
        fromPath: path.join(root, 'duo.svg'),
        variant: 'duotone',
      });
      expect(added.addedVariant).toBe(true);
      expect(
        fs.readFileSync(path.join(root, 'rocket', 'icon.json'), 'utf-8'),
      ).toBe(beforeMeta);
      expect(
        fs.readFileSync(path.join(root, 'rocket', 'outline.svg'), 'utf-8'),
      ).toBe(beforeOutline);
      expect(
        fs.readFileSync(path.join(root, 'rocket', 'duotone.svg'), 'utf-8'),
      ).toBe(CANONICAL_DUOTONE);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('refuses overwrites, invalid names, and operations outside the domain', () => {
    const root = makeTempCollection();
    try {
      createIconConcept({ collectionDir: root, name: 'rocket' });
      expect(() =>
        createIconConcept({ collectionDir: root, name: 'rocket' }),
      ).toThrow(/refusing to overwrite/);
      expect(() =>
        createIconConcept({ collectionDir: root, name: 'Bad_Name' }),
      ).toThrow(/invalid icon name/);
      expect(() =>
        createIconConcept({ collectionDir: root, name: '../escape' }),
      ).toThrow(/invalid icon name/);
      expect(() =>
        createIconConcept({
          collectionDir: root,
          name: 'rocket',
          variant: 'solid',
          fromPath: path.join(root, 'missing.svg'),
        }),
      ).toThrow(/cannot access/);
      expect(fs.existsSync(path.join(root, 'Bad_Name'))).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('removes partial concepts when writes fail mid-creation', () => {
    const root = makeTempCollection();
    try {
      const spy = vi.spyOn(fs, 'writeFileSync');
      spy.mockImplementationOnce(() => {
        throw new Error('simulated disk failure');
      });
      expect(() =>
        createIconConcept({ collectionDir: root, name: 'rocket' }),
      ).toThrow(/simulated disk failure/);
      spy.mockRestore();
      expect(fs.existsSync(path.join(root, 'rocket'))).toBe(false);
    } finally {
      vi.restoreAllMocks();
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('leaves no residue when variant validation fails', () => {
    const root = makeTempCollection();
    try {
      createIconConcept({ collectionDir: root, name: 'rocket' });
      writeTempFile(
        root,
        'bad-duo.svg',
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><foreignObject /></svg>',
      );
      expect(() =>
        createIconConcept({
          collectionDir: root,
          name: 'rocket',
          fromPath: path.join(root, 'bad-duo.svg'),
          variant: 'duotone',
        }),
      ).toThrow(/unsafe SVG content/);
      expect(fs.existsSync(path.join(root, 'rocket', 'duotone.svg'))).toBe(
        false,
      );
      expect(
        fs.readFileSync(path.join(root, 'rocket', 'outline.svg'), 'utf-8'),
      ).toBeTruthy();
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('reports scaffold diagnostics without modifying files', () => {
    const root = makeTempCollection();
    try {
      createIconConcept({ collectionDir: root, name: 'rocket' });
      const before = fs.readFileSync(
        path.join(root, 'rocket', 'icon.json'),
        'utf-8',
      );
      const result = checkIconConcept(root, 'rocket');
      expect(result.ok).toBe(false);
      expect(result.findings[0]?.severity).toBe('error');
      expect(
        fs.readFileSync(path.join(root, 'rocket', 'icon.json'), 'utf-8'),
      ).toBe(before);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('passes integrity without findings for a complete concept', () => {
    const root = makeTempCollection();
    try {
      seedValidConcept(
        root,
        'candidate',
        validMetadata(),
        CANONICAL_OUTLINE,
        CANONICAL_DUOTONE,
      );
      const result = checkIconConcept(root, 'candidate');
      expect(result.mode).toBe('integrity');
      expect(result.ok).toBe(true);
      expect(result.exitCode).toBe(0);
      expect(result.findings).toEqual([]);
      expect(result.counts).toEqual({ errors: 0, warnings: 0, humanReview: 0 });
      expect(result.requiresHumanDecision).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('requires only human review in strict mode for a complete concept', () => {
    const root = makeTempCollection();
    try {
      seedValidConcept(
        root,
        'candidate',
        validMetadata(),
        CANONICAL_OUTLINE,
        CANONICAL_DUOTONE,
      );
      const result = checkIconConcept(root, 'candidate', { strict: true });
      expect(result.mode).toBe('strict');
      expect(result.ok).toBe(true);
      expect(result.exitCode).toBe(0);
      expect(
        result.findings.filter((item) => item.severity === 'error'),
      ).toEqual([]);
      expect(
        result.findings.filter((item) => item.severity === 'warning'),
      ).toEqual([]);
      expect(
        result.findings.filter((item) => item.severity === 'human-review')
          .length,
      ).toBeGreaterThan(0);
      expect(result.requiresHumanDecision).toBe(true);
      for (const finding of result.findings) {
        expect(finding.concept).toBe('candidate');
        expect(finding.rule.length).toBeGreaterThan(0);
        expect(finding.detail.length).toBeGreaterThan(0);
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('keeps integrity clean for legacy concepts and reports conformance only in strict mode', () => {
    const integrity = checkIconConcept(REAL_COLLECTION, 'analytics');
    expect(integrity.mode).toBe('integrity');
    expect(integrity.ok).toBe(true);
    expect(integrity.exitCode).toBe(0);
    expect(integrity.findings).toEqual([]);

    const strict = checkIconConcept(REAL_COLLECTION, 'analytics', {
      strict: true,
    });
    expect(strict.mode).toBe('strict');
    expect(strict.ok).toBe(false);
    expect(strict.exitCode).toBe(1);
    expect(strict.findings.map((item) => item.rule)).toContain(
      'outline-root-weight',
    );
  });

  it('exposes predictable CLI exit codes and JSON output per mode', () => {
    const root = makeTempCollection();
    try {
      seedValidConcept(
        root,
        'candidate',
        validMetadata(),
        CANONICAL_OUTLINE,
        CANONICAL_DUOTONE,
      );
      const integrity = runCli('icons-check.mjs', [
        'candidate',
        '--json',
        '--collection',
        root,
      ]);
      expect(integrity.status).toBe(0);
      const integrityPayload = JSON.parse(integrity.stdout);
      expect(integrityPayload.mode).toBe('integrity');
      expect(integrityPayload.ok).toBe(true);
      expect(integrityPayload.findings).toEqual([]);

      const strict = runCli('icons-check.mjs', [
        'candidate',
        '--strict',
        '--json',
        '--collection',
        root,
      ]);
      expect(strict.status).toBe(0);
      const strictPayload = JSON.parse(strict.stdout);
      expect(strictPayload.mode).toBe('strict');
      expect(strictPayload.ok).toBe(true);
      expect(strictPayload.counts.humanReview).toBeGreaterThan(0);

      const scaffold = runCli('icons-check.mjs', [
        'missing',
        '--collection',
        root,
      ]);
      expect(scaffold.status).toBe(2);

      const inapplicable = runCli('icons-check.mjs', [
        'candidate',
        '--from',
        'x.svg',
        '--collection',
        root,
      ]);
      expect(inapplicable.status).toBe(2);
      expect(inapplicable.stderr).toContain('not applicable');

      const newJson = runCli('icons-new.mjs', [
        'flagged',
        '--json',
        '--collection',
        root,
      ]);
      expect(newJson.status).toBe(2);
      expect(fs.existsSync(path.join(root, 'flagged'))).toBe(false);

      const help = runCli('icons-check.mjs', ['--help']);
      expect(help.status).toBe(0);
      expect(help.stdout).toContain('--strict');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('inspects a real collection concept without fallback availability', () => {
    const inspection = inspectIconConcept(REAL_COLLECTION, 'analytics');
    expect(inspection.compiled).toBe(true);
    expect(inspection.name).toBe('analytics');
    expect(inspection.categories).toContain('navigation');
    expect(inspection.description['en-US']).toBe('Bar and line chart');
    expect(inspection.provenance).toBe('unknown');
    expect(inspection.variants['outline']?.status).toBe('dedicated');
    expect(inspection.variants['outline']?.viewBox).toBe('0 0 24 24');
    expect(inspection.variants['outline']?.semanticsProvenance).toBe(
      'legacy-unconfirmed',
    );
    for (const variant of ['outline', 'solid', 'duotone']) {
      const status =
        inspection.variants[
          /** @type {'outline' | 'solid' | 'duotone'} */ (variant)
        ]?.status;
      expect(['dedicated', 'synthetic', 'absent']).toContain(status);
      expect(status).not.toBe('fallback');
    }
    expect(inspection.effectiveVariants).toContain('outline');
  });

  it('inspects temporary concepts and emits JSON', () => {
    const root = makeTempCollection();
    try {
      seedValidConcept(root, 'candidate', validMetadata(), CANONICAL_OUTLINE);
      const inspection = inspectIconConcept(root, 'candidate');
      expect(inspection.compiled).toBe(true);
      expect(inspection.variants['solid']?.status).toBe('absent');
      expect(inspection.variants['duotone']?.status).toBe('absent');

      const json = runCli('icons-inspect.mjs', [
        'candidate',
        '--json',
        '--collection',
        root,
      ]);
      expect(json.status).toBe(0);
      const payload = JSON.parse(json.stdout);
      expect(payload.name).toBe('candidate');
      expect(payload.compiled).toBe(true);

      const missing = runCli('icons-inspect.mjs', [
        'ghost',
        '--collection',
        root,
      ]);
      expect(missing.status).toBe(2);

      const inapplicable = runCli('icons-inspect.mjs', [
        'candidate',
        '--variant',
        'solid',
        '--collection',
        root,
      ]);
      expect(inapplicable.status).toBe(2);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('reports uncompiled concepts with file-level availability', () => {
    const root = makeTempCollection();
    try {
      fs.mkdirSync(path.join(root, 'broken'), { recursive: true });
      fs.writeFileSync(
        path.join(root, 'broken', 'outline.svg'),
        CANONICAL_OUTLINE,
        'utf-8',
      );
      fs.writeFileSync(
        path.join(root, 'broken', 'icon.json'),
        '{invalid',
        'utf-8',
      );
      const inspection = inspectIconConcept(root, 'broken');
      expect(inspection.compiled).toBe(false);
      expect(inspection.variants['outline']?.status).toBe('dedicated');
      expect(inspection.diagnostics?.[0]?.rule).toBe('compile');

      const check = checkIconConcept(root, 'broken');
      expect(check.ok).toBe(false);
      expect(check.exitCode).toBe(1);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('rejects symlinked concept directories without touching their targets', () => {
    const root = makeTempCollection();
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-outside-'));
    try {
      writeTempFile(outside, 'payload.svg', CANONICAL_OUTLINE);
      fs.symlinkSync(
        outside,
        path.join(root, 'linked'),
        process.platform === 'win32' ? 'junction' : 'dir',
      );
      expect(() =>
        createIconConcept({
          collectionDir: root,
          name: 'linked',
          variant: 'solid',
        }),
      ).toThrow(/symbolic links/);
      expect(() => loadCollectionIndex(root)).toThrow(/symbolic links/);
      const check = runCli('icons-check.mjs', ['linked', '--collection', root]);
      expect(check.status).toBe(2);
      expect(check.stderr).toContain('symbolic links');
      expect(fs.readFileSync(path.join(outside, 'payload.svg'), 'utf-8')).toBe(
        CANONICAL_OUTLINE,
      );
      expect(fs.existsSync(path.join(root, 'linked', 'solid.svg'))).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });

  it('enforces source size limits without reading oversized files', () => {
    const root = makeTempCollection();
    try {
      seedValidConcept(root, 'candidate', validMetadata(), CANONICAL_OUTLINE);
      fs.mkdirSync(path.join(root, 'oversized'), { recursive: true });
      fs.writeFileSync(
        path.join(root, 'oversized', 'icon.json'),
        `{"padding": "${'y'.repeat(70000)}"}`,
        'utf-8',
      );
      // The oversized sibling is skipped by the best-effort index.
      const check = checkIconConcept(root, 'candidate');
      expect(check.ok).toBe(true);
      // The oversized concept itself is rejected before any byte is trusted.
      const oversized = runCli('icons-check.mjs', [
        'oversized',
        '--collection',
        root,
      ]);
      expect(oversized.status).toBe(2);
      expect(oversized.stderr).toContain('maximum source size');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('leaves generated artifacts and the official collection byte-identical', () => {
    const beforeGenerated = snapshotFiles(REAL_GENERATED);
    const beforeCollectionList = fs
      .readdirSync(REAL_COLLECTION)
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const beforeSample = fs.readFileSync(
      path.join(REAL_COLLECTION, 'analytics', 'outline.svg'),
      'utf-8',
    );
    const root = makeTempCollection();
    try {
      createIconConcept({ collectionDir: root, name: 'rocket' });
      seedValidConcept(root, 'candidate', validMetadata(), CANONICAL_OUTLINE);
      checkIconConcept(root, 'candidate');
      checkIconConcept(root, 'candidate', { strict: true });
      checkIconConcept(REAL_COLLECTION, 'analytics');
      inspectIconConcept(root, 'candidate');
      inspectIconConcept(REAL_COLLECTION, 'analytics');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
    const afterGenerated = snapshotFiles(REAL_GENERATED);
    expect([...afterGenerated.keys()]).toEqual([...beforeGenerated.keys()]);
    for (const [relative, content] of beforeGenerated) {
      expect(afterGenerated.get(relative)).toBe(content);
    }
    expect(
      fs
        .readdirSync(REAL_COLLECTION)
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)),
    ).toEqual(beforeCollectionList);
    expect(
      fs.readFileSync(
        path.join(REAL_COLLECTION, 'analytics', 'outline.svg'),
        'utf-8',
      ),
    ).toBe(beforeSample);
  });
});
