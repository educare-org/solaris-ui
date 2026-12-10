import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { compileCollection, compileConcept } from '../icon-compiler.mjs';
import {
  checkNewContribution,
  requiresHumanDecision,
} from '../icon-conformance.mjs';

const COLLECTION_DIR = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'collection',
);

/**
 * @param {Record<string, unknown>} [overrides]
 * @returns {any}
 */
function testMetadata(overrides) {
  return {
    categories: ['test'],
    description: { 'en-US': 'x', 'pt-BR': 'x', 'es-419': 'x' },
    keywords: {
      'en-US': ['x'],
      'pt-BR': ['x'],
      'es-419': ['x'],
    },
    provenance: 'test',
    legacy: {
      class: 'stroke-only',
      viewBox: '0 0 24 24',
      availableVariants: ['outline'],
      keywords: ['x'],
    },
    ...(overrides ?? {}),
  };
}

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

function validOutline() {
  return svg(
    '<circle cx="12" cy="12" r="8"/><path d="M12 2v20"/>',
    OUTLINE_ROOT,
  );
}

function validFillDuotone() {
  return svg(
    '<circle cx="12" cy="12" r="8" fill="currentColor" opacity="0.2" data-layer="secondary" data-treatment="fill"/>' +
      '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/>',
  );
}

/**
 * @param {string} name
 * @param {any} metadata
 * @param {{ outline: string, solid?: string, duotone?: string }} sources
 * @returns {import('../../../packages/icons/src/model/index.js').SolarisIconConcept}
 */
function buildConcept(name, metadata, sources) {
  return compileConcept(name, metadata, sources);
}

/**
 * @param {object} files
 * @returns {string}
 */
function makeCollection(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-b3-'));
  for (const [relative, content] of Object.entries(files)) {
    const full = path.join(root, relative);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
  return root;
}

describe('icon conformance', () => {
  it('accepts a canonical new contribution with only human review pending', () => {
    const concept = buildConcept('candidate', testMetadata(), {
      outline: validOutline(),
      duotone: validFillDuotone(),
    });
    const findings = checkNewContribution(concept);
    expect(findings.filter((item) => item.severity === 'error')).toEqual([]);
    expect(findings.filter((item) => item.severity === 'warning')).toEqual([]);
    const human = findings.filter((item) => item.severity === 'human-review');
    expect(human.length).toBeGreaterThan(0);
    for (const item of findings) {
      expect(item.rule.length).toBeGreaterThan(0);
      expect(item.concept).toBe('candidate');
      expect(item.detail.length).toBeGreaterThan(0);
      expect(['error', 'warning', 'human-review']).toContain(item.severity);
      if (item.variant !== undefined) {
        expect(item.file).toBe(`candidate/${item.variant}.svg`);
      }
    }
  });

  it('rejects non-canonical root attributes', () => {
    const wideMeta = testMetadata({
      legacy: {
        class: 'stroke-only',
        viewBox: '0 0 32 32',
        availableVariants: ['outline'],
        keywords: ['x'],
      },
    });
    const wide = buildConcept('candidate', wideMeta, {
      outline: svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT).replace(
        'viewBox="0 0 24 24"',
        'viewBox="0 0 32 32"',
      ),
    });
    expect(
      checkNewContribution(wide)
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).toContain('outline-root-viewBox');

    const heavy = buildConcept('candidate', testMetadata(), {
      outline: svg(
        '<circle cx="12" cy="12" r="8"/>',
        OUTLINE_ROOT.replace('stroke-width="1.75"', 'stroke-width="2"'),
      ),
    });
    expect(
      checkNewContribution(heavy)
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).toContain('outline-root-weight');

    const square = buildConcept('candidate', testMetadata(), {
      outline: svg(
        '<circle cx="12" cy="12" r="8"/>',
        OUTLINE_ROOT.replace('stroke-linecap="round"', 'stroke-linecap="butt"'),
      ),
    });
    const squareWarnings = checkNewContribution(square).filter(
      (item) => item.severity === 'warning',
    );
    expect(squareWarnings.map((item) => item.rule)).toContain(
      'outline-root-finish',
    );
  });

  it('requires an identifier matching the directory convention', () => {
    const concept = buildConcept('Bad_Name', testMetadata(), {
      outline: validOutline(),
    });
    const errors = checkNewContribution(concept).filter(
      (item) => item.severity === 'error',
    );
    expect(errors.map((item) => item.rule)).toContain('identifier');
  });

  it('requires Outline artwork for new contributions', () => {
    const concept = {
      name: 'candidate',
      metadata: testMetadata(),
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      },
      artworks: {},
    };
    const errors = checkNewContribution(
      /** @type {import('../../../packages/icons/src/model/index.js').SolarisIconConcept} */ (
        concept
      ),
    ).filter((item) => item.severity === 'error');
    expect(errors.map((item) => item.rule)).toContain('outline-mandatory');
  });

  it('enforces Fill integration with its primary repaint', () => {
    const lonely = buildConcept('candidate', testMetadata(), {
      outline: validOutline(),
      duotone: svg(
        '<circle cx="12" cy="12" r="8" fill="currentColor" opacity="0.2" data-layer="secondary" data-treatment="fill"/>' +
          '<path d="M1 1h2"/>',
      ),
    });
    const lonelyFindings = checkNewContribution(lonely);
    expect(
      lonelyFindings
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).not.toContain('duotone-fill-without-primary');
    expect(
      lonelyFindings
        .filter((item) => item.severity === 'warning')
        .map((item) => item.rule),
    ).toContain('duotone-fill-without-primary');

    const late = buildConcept('candidate', testMetadata(), {
      outline: validOutline(),
      duotone: svg(
        '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/>' +
          '<circle cx="12" cy="12" r="8" fill="currentColor" opacity="0.2" data-layer="secondary" data-treatment="fill"/>',
      ),
    });
    expect(
      checkNewContribution(late)
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).toContain('duotone-fill-primary-order');

    const flat = buildConcept('candidate', testMetadata(), {
      outline: validOutline(),
      duotone: svg(
        '<circle cx="12" cy="12" r="8" fill="currentColor" data-layer="secondary" data-treatment="fill"/>' +
          '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/>',
      ),
    });
    const flatFindings = checkNewContribution(flat);
    expect(
      flatFindings
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).not.toContain('duotone-fill-without-primary');
    expect(
      flatFindings
        .filter((item) => item.severity === 'warning')
        .map((item) => item.rule),
    ).toContain('duotone-fill-without-opacity');
  });

  it('enforces unfilled independent Dim detail', () => {
    const filled = buildConcept('candidate', testMetadata(), {
      outline: validOutline(),
      duotone: svg(
        '<path d="M4 16h16" fill="currentColor" opacity="0.25" data-layer="secondary" data-treatment="dim"/>' +
          '<path d="M12 3v13"/><polyline points="7 10 12 15 17 10"/>',
      ),
    });
    expect(
      checkNewContribution(filled)
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).toContain('duotone-dim-filled');

    const solid = buildConcept('candidate', testMetadata(), {
      outline: validOutline(),
      duotone: svg(
        '<path d="M4 16h16" fill="none" data-layer="secondary" data-treatment="dim"/>' +
          '<path d="M12 3v13"/>',
      ),
    });
    expect(
      checkNewContribution(solid)
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).toContain('duotone-dim-without-opacity');

    const twinned = buildConcept('candidate', testMetadata(), {
      outline: validOutline(),
      duotone: svg(
        '<path d="M4 16h16" fill="none" opacity="0.25" data-layer="secondary" data-treatment="dim"/>' +
          '<path d="M4 16h16" fill="none"/>' +
          '<path d="M12 3v13"/>',
      ),
    });
    const twinnedFindings = checkNewContribution(twinned);
    expect(
      twinnedFindings
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).not.toContain('duotone-dim-filled');
    expect(
      twinnedFindings
        .filter((item) => item.severity === 'warning')
        .map((item) => item.rule),
    ).toContain('duotone-dim-primary-twin');
  });

  it('requires a human decision for any finding, never approval by default', () => {
    const concept = buildConcept('candidate', testMetadata(), {
      outline: validOutline(),
      duotone: validFillDuotone(),
    });
    const findings = checkNewContribution(concept);
    expect(findings.length).toBeGreaterThan(0);
    expect(requiresHumanDecision(findings)).toBe(true);
    expect(requiresHumanDecision([])).toBe(false);
  });

  it('marks legacy collection artwork as legacy-unconfirmed and authored work as authored', () => {
    const authoredDuotone = new Set([
      'calendar',
      'download',
      'file-text',
      'folder',
      'heart',
      'home',
      'lock',
      'notification',
      'search',
      'security',
      'settings',
      'trash',
      'user',
    ]);
    const { concepts } = compileCollection(COLLECTION_DIR);
    for (const concept of concepts) {
      for (const [variant, artwork] of Object.entries(concept.artworks)) {
        if (variant === 'duotone' && authoredDuotone.has(concept.name)) {
          expect(artwork?.semanticsProvenance).toBe('authored');
        } else {
          expect(artwork?.semanticsProvenance).toBe('legacy-unconfirmed');
        }
      }
    }
    const authored = buildConcept('candidate', testMetadata(), {
      outline: validOutline(),
      duotone: validFillDuotone(),
    });
    expect(authored.artworks['outline']?.semanticsProvenance).toBe(
      'legacy-unconfirmed',
    );
    expect(authored.artworks['duotone']?.semanticsProvenance).toBe('authored');
  });

  it('enforces processing limits and collection boundaries', () => {
    const outline = validOutline();
    const meta = JSON.stringify(testMetadata());
    const bigRoot = makeCollection({
      'big/icon.json': meta,
      'big/outline.svg': `<svg viewBox="0 0 24 24"><path d="M${'0 '.repeat(40000)}"/></svg>`,
    });
    try {
      expect(() => compileCollection(bigRoot)).toThrow(/maximum source size/);
    } finally {
      fs.rmSync(bigRoot, { recursive: true, force: true });
    }

    const deepRoot = makeCollection({
      'deep/icon.json': meta,
      'deep/outline.svg': `<svg viewBox="0 0 24 24">${'<g>'.repeat(40)}<path d="M0 0h1"/>${'</g>'.repeat(40)}</svg>`,
    });
    try {
      expect(() => compileCollection(deepRoot)).toThrow(/nesting depth/);
    } finally {
      fs.rmSync(deepRoot, { recursive: true, force: true });
    }

    const strayRoot = makeCollection({
      'ok/icon.json': meta,
      'ok/outline.svg': outline,
      'notes.txt': 'not a concept',
    });
    try {
      expect(() => compileCollection(strayRoot)).toThrow(
        /only concept directories allowed/,
      );
    } finally {
      fs.rmSync(strayRoot, { recursive: true, force: true });
    }

    const extraRoot = makeCollection({
      'ok/icon.json': meta,
      'ok/outline.svg': outline,
      'ok/extra.json': '{}',
    });
    try {
      expect(() => compileCollection(extraRoot)).toThrow(
        /only icon\.json and outline\/solid\/duotone\.svg allowed/,
      );
    } finally {
      fs.rmSync(extraRoot, { recursive: true, force: true });
    }
  });

  it('validates internal references without resolving them', () => {
    const missing = buildConcept.bind(null, 'candidate', testMetadata());
    expect(() =>
      missing({
        outline: svg('<path d="M0 0h1" mask="url(#ghost)"/>'),
      }),
    ).toThrow(/unresolved reference/);

    expect(() =>
      missing({
        outline: svg('<path id="dup" d="M0 0h1"/><path id="dup" d="M2 2h1"/>'),
      }),
    ).toThrow(/duplicate id/);

    expect(() =>
      missing({
        outline: svg('<path d="M0 0h1" fill="url(http://example.com/x.svg)"/>'),
      }),
    ).toThrow(/external reference/);

    for (const scheme of [
      'URL(http://example.com/x.svg)',
      'Url(http://example.com/x.svg)',
      'uRl(http://example.com/x.svg)',
    ]) {
      expect(() =>
        missing({
          outline: svg(`<path d="M0 0h1" fill="${scheme}"/>`),
        }),
      ).toThrow(/external reference/);
    }

    expect(() =>
      missing({
        outline: svg(
          '<mask id="m"><rect x="0" y="0" width="8" height="8"/></mask>' +
            '<rect x="0" y="0" width="8" height="8" mask="URL(#m)"/>',
        ),
      }),
    ).not.toThrow();
  });

  it('keeps tooling free of runtime and DOM dependencies', () => {
    const sources = [
      'icon-compiler.mjs',
      'icon-conformance.mjs',
      'icon-source.mjs',
    ]
      .map((file) =>
        fs.readFileSync(
          path.join(process.cwd(), 'tools', 'icons', file),
          'utf-8',
        ),
      )
      .join('\n');
    expect(sources).not.toMatch(/@angular\//);
    expect(sources).not.toMatch(/\bdocument\./);
    expect(sources).not.toMatch(/\bwindow\./);
    expect(sources).not.toMatch(/\beval\s*\(/);
    expect(sources).not.toMatch(/\bfetch\s*\(/);
  });
});
