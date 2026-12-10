import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  IconCompileError,
  compileCollection,
  compileConcept,
} from '../icon-compiler.mjs';
import { checkNewContribution } from '../icon-conformance.mjs';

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

/**
 * @param {object} files
 * @returns {string}
 */
function makeCollection(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-b4-'));
  for (const [relative, content] of Object.entries(files)) {
    const full = path.join(root, relative);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
  return root;
}

describe('pipeline hardening (B.4)', () => {
  it('rejects oversized sources before parsing', () => {
    const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
    const meta = JSON.stringify(testMetadata());
    const big = makeCollection({
      'big/icon.json': meta,
      'big/outline.svg': `<svg viewBox="0 0 24 24"><path d="M${'0 '.repeat(40000)}"/></svg>`,
    });
    try {
      expect(() => compileCollection(big)).toThrow(/maximum source size/);
    } finally {
      fs.rmSync(big, { recursive: true, force: true });
    }
    const bigMeta = makeCollection({
      'big/icon.json': `{"categories": ["x"], "padding": "${'y'.repeat(70000)}"}`,
      'big/outline.svg': outline,
    });
    try {
      expect(() => compileCollection(bigMeta)).toThrow(/maximum source size/);
    } finally {
      fs.rmSync(bigMeta, { recursive: true, force: true });
    }
  });

  it('rejects symbolic links and escapes from the collection directory', (ctx) => {
    const outline = svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT);
    const meta = JSON.stringify(testMetadata());
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-b5-outside-'));
    try {
      const target = path.join(outside, 'outline.svg');
      fs.writeFileSync(target, outline);
      const root = makeCollection({
        'ok/icon.json': meta,
        'ok/outline.svg': outline,
      });
      try {
        fs.symlinkSync(target, path.join(root, 'ok', 'solid.svg'));
      } catch {
        fs.rmSync(root, { recursive: true, force: true });
        ctx.skip();
        return;
      }
      try {
        expect(() => compileCollection(root)).toThrow(/symbolic links/);
      } finally {
        fs.rmSync(root, { recursive: true, force: true });
      }
      const root2 = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-b5-'));
      try {
        fs.symlinkSync(
          outside,
          path.join(root2, 'ok'),
          process.platform === 'win32' ? 'junction' : 'dir',
        );
        expect(() => compileCollection(root2)).toThrow(/symbolic links/);
      } finally {
        fs.rmSync(root2, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });

  it('reports access failures with the offending concept identified', () => {
    expect(() =>
      compileCollection(path.join(os.tmpdir(), 'icons-b4-missing-collection')),
    ).toThrow(IconCompileError);
    const root = makeCollection({
      'ok/icon.json': JSON.stringify(testMetadata()),
      'ok/outline.svg': svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT),
    });
    try {
      expect(() => compileCollection(root)).not.toThrow();
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('accepts legitimate optical compensation as a warning, not an error', () => {
    const compensated = compileConcept('candidate', testMetadata(), {
      outline: svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT),
      duotone: svg(
        '<circle cx="12" cy="12" r="7.9" fill="currentColor" opacity="0.2" data-layer="secondary" data-treatment="fill"/>' +
          '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/>',
      ),
    });
    const findings = checkNewContribution(compensated);
    expect(
      findings
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).not.toContain('duotone-fill-without-primary');
    expect(
      findings
        .filter((item) => item.severity === 'warning')
        .map((item) => item.rule),
    ).toContain('duotone-fill-geometry-compensation');
  });

  it('keeps misordered primary repaints as errors and unrecognized integration as a warning', () => {
    const lonely = compileConcept('candidate', testMetadata(), {
      outline: svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT),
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
    const late = compileConcept('candidate', testMetadata(), {
      outline: svg('<circle cx="12" cy="12" r="8"/>', OUTLINE_ROOT),
      duotone: svg(
        '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/>' +
          '<circle cx="12" cy="12" r="7.9" fill="currentColor" opacity="0.2" data-layer="secondary" data-treatment="fill"/>',
      ),
    });
    expect(
      checkNewContribution(late)
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).toContain('duotone-fill-primary-order');
  });

  it('allows localized secondary regions with their own primary repaint', () => {
    const localized = compileConcept('candidate', testMetadata(), {
      outline: svg(
        '<circle cx="12" cy="12" r="8"/><path d="M12 2v20"/>',
        OUTLINE_ROOT,
      ),
      duotone: svg(
        '<circle cx="12" cy="12" r="8" fill="currentColor" opacity="0.2" data-layer="secondary" data-treatment="fill"/>' +
          '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.75"/>' +
          '<path d="M12 2v20" fill="none" stroke="currentColor" stroke-width="1.75"/>',
      ),
    });
    expect(
      checkNewContribution(localized)
        .filter((item) => item.severity === 'error')
        .map((item) => item.rule),
    ).not.toContain('duotone-fill-without-primary');
  });
});
