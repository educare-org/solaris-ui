import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { SOLARIS_ICONS_METADATA } from '../../../packages/angular/src/lib/services/icon/icons/generated/solaris-icons-metadata';
import { readInner } from '../icon-source.mjs';
import {
  IconCompileError,
  compileCollection,
  compileConcept,
  createInternPool,
} from '../icon-compiler.mjs';

const COLLECTION_DIR = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'collection',
);

/**
 * @param {string} name
 * @returns {any}
 */
function readMetadata(name) {
  return JSON.parse(
    fs.readFileSync(path.join(COLLECTION_DIR, name, 'icon.json'), 'utf-8'),
  );
}

/**
 * @param {string} name
 * @param {string} file
 * @returns {string}
 */
function readSource(name, file) {
  return fs.readFileSync(path.join(COLLECTION_DIR, name, file), 'utf-8');
}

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

/**
 * @param {readonly import('../../../packages/icons/src/model/index.js').SolarisIconSvgNode[]} nodes
 * @param {(node: import('../../../packages/icons/src/model/index.js').SolarisIconSvgNode) => void} visit
 */
function walkNodes(nodes, visit) {
  for (const node of nodes) {
    visit(node);
    walkNodes([...node.children], visit);
  }
}

describe('icon compiler', () => {
  it('compiles the full collection with one artwork per shipped file', () => {
    const { concepts, stats } = compileCollection(COLLECTION_DIR);
    expect(concepts).toHaveLength(227);
    expect(concepts.map((concept) => concept.name)).toEqual(
      [...concepts.map((concept) => concept.name)].sort((a, b) =>
        `${a}.svg` < `${b}.svg` ? -1 : 1,
      ),
    );

    const shippedFiles = fs
      .readdirSync(COLLECTION_DIR, { withFileTypes: true })
      .flatMap((entry) =>
        entry.isDirectory()
          ? fs
              .readdirSync(path.join(COLLECTION_DIR, entry.name))
              .filter((file) => file.endsWith('.svg'))
          : [],
      );
    expect(stats.concepts).toBe(227);
    expect(stats.dedicatedArtworks).toBe(shippedFiles.length);
    expect(stats.dedicatedArtworks).toBe(582);
  });

  it('derives dedicated and synthetic availability without inventing art', () => {
    const { concepts, stats } = compileCollection(COLLECTION_DIR);
    expect(stats.syntheticSolid).toBe(2);
    expect(stats.syntheticDuotone).toBe(1);

    for (const concept of concepts) {
      for (const variant of /** @type {Array<'solid' | 'duotone'>} */ ([
        'solid',
        'duotone',
      ])) {
        const state = concept.availability[variant];
        const fileExists = fs.existsSync(
          path.join(COLLECTION_DIR, concept.name, `${variant}.svg`),
        );
        if (state === 'dedicated') {
          expect(fileExists).toBe(true);
          expect(concept.artworks[variant]).toBeDefined();
        } else {
          expect(fileExists).toBe(false);
          expect(concept.artworks[variant]).toBeUndefined();
        }
      }
    }

    const byName = new Map(concepts.map((concept) => [concept.name, concept]));
    expect(byName.get('bookmark')?.availability).toEqual({
      outline: 'dedicated',
      solid: 'synthetic',
      duotone: 'synthetic',
    });
    expect(byName.get('contrast')?.availability).toEqual({
      outline: 'dedicated',
      solid: 'synthetic',
      duotone: 'dedicated',
    });
    expect(byName.get('google')?.availability).toEqual({
      outline: 'dedicated',
      solid: 'absent',
      duotone: 'absent',
    });
  });

  it('agrees with the legacy pipeline on effective availability', () => {
    const { concepts } = compileCollection(COLLECTION_DIR);
    expect(Object.keys(SOLARIS_ICONS_METADATA).sort()).toEqual(
      concepts.map((concept) => concept.name).sort(),
    );
    for (const concept of concepts) {
      const effective = /** @type {string[]} */ (['outline']);
      for (const variant of /** @type {Array<'solid' | 'duotone'>} */ ([
        'solid',
        'duotone',
      ])) {
        if (concept.availability[variant] !== 'absent') {
          effective.push(variant);
        }
      }
      expect(
        [...SOLARIS_ICONS_METADATA[concept.name].availableVariants].sort(),
      ).toEqual(effective.sort());
    }
  });

  it('compiles deterministically', () => {
    const first = compileCollection(COLLECTION_DIR);
    const second = compileCollection(COLLECTION_DIR);
    expect(JSON.stringify(second)).toBe(JSON.stringify(first));
    expect(first.concepts).toEqual(second.concepts);
  });

  it('preserves geometry, hierarchy, and paint order exactly', () => {
    const concept = compileConcept('search', readMetadata('search'), {
      outline: readSource('search', 'outline.svg'),
      duotone: readSource('search', 'duotone.svg'),
    });
    expect(concept.artworks['outline']?.nodes).toEqual([
      {
        tag: 'circle',
        attrs: { cx: 10.75, cy: 10.75, r: 6.5 },
        children: [],
      },
      {
        tag: 'path',
        attrs: { d: 'M15.9 15.9 20.5 20.5', strokeWidth: 2.25 },
        children: [],
      },
    ]);
    expect(concept.artworks['solid']).toBeUndefined();
    expect(concept.artworks['duotone']?.nodes).toEqual([
      {
        tag: 'circle',
        attrs: {
          cx: 10.75,
          cy: 10.75,
          r: 6.5,
          fill: 'currentColor',
          fillOpacity: '0.2',
          stroke: 'none',
        },
        children: [],
        semantics: { role: 'secondary', treatment: 'fill' },
      },
      {
        tag: 'circle',
        attrs: { cx: 10.75, cy: 10.75, r: 6.5 },
        children: [],
      },
      {
        tag: 'path',
        attrs: { d: 'M15.9 15.9 20.5 20.5', strokeWidth: 2.25 },
        children: [],
      },
    ]);

    const bookmark = compileConcept('bookmark', readMetadata('bookmark'), {
      outline: readSource('bookmark', 'outline.svg'),
    });
    expect(bookmark.artworks['outline']?.nodes).toEqual([
      {
        tag: 'path',
        attrs: {
          d: 'M19 21l-7-4-7 4V5a2 2 0 012-2h10a2 2 0 012 2v16z',
        },
        children: [],
      },
    ]);
    expect(bookmark.artworks['solid']).toBeUndefined();
  });

  it('keeps per-variant root attributes independent', () => {
    const download = compileConcept('download', readMetadata('download'), {
      outline: readSource('download', 'outline.svg'),
      duotone: readSource('download', 'duotone.svg'),
    });
    expect(download.artworks['outline']?.viewBox).toBe('0 0 24 24');
    expect(download.artworks['outline']?.rootPresentation).toEqual({
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.75,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    });
    expect(download.artworks['duotone']?.rootPresentation).toEqual({
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.75,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    });
    expect(download.artworks['solid']).toBeUndefined();

    const google = compileConcept('google', readMetadata('google'), {
      outline: readSource('google', 'outline.svg'),
    });
    expect(google.artworks['outline']?.viewBox).toBe('0 0 16 16');
    expect(google.metadata.legacy.viewBox).toBe('0 0 16 16');
  });

  it('keeps numeric geometry as numbers and presentation as authored', () => {
    const concept = compileConcept('search', readMetadata('search'), {
      outline: readSource('search', 'outline.svg'),
      duotone: readSource('search', 'duotone.svg'),
    });
    const circle = concept.artworks['outline']?.nodes[0];
    expect(typeof circle?.attrs['cx']).toBe('number');
    const duotoneSecondary = concept.artworks['duotone']?.nodes[0];
    expect(typeof duotoneSecondary?.attrs['fillOpacity']).toBe('string');
    const handle = concept.artworks['outline']?.nodes[1];
    expect(handle?.attrs['strokeWidth']).toBe(2.25);
  });

  it('leaves legacy geometry without invented secondary semantics', () => {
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
        if (!artwork) continue;
        const authored =
          variant === 'duotone' && authoredDuotone.has(concept.name);
        walkNodes([...artwork.nodes], (node) => {
          if (!authored) {
            expect(node.semantics).toBeUndefined();
          }
          for (const key of Object.keys(artwork.rootPresentation)) {
            expect(key.startsWith('data-')).toBe(false);
          }
          for (const key of Object.keys(node.attrs)) {
            expect(key.startsWith('data-')).toBe(false);
          }
        });
      }
    }

    const search = concepts.find((concept) => concept.name === 'search');
    const secondary = search?.artworks['duotone']?.nodes[0];
    expect(secondary?.attrs['fill']).toBe('currentColor');
    expect(secondary?.attrs['fillOpacity']).toBe('0.2');
    expect(secondary?.semantics).toEqual({
      role: 'secondary',
      treatment: 'fill',
    });
  });

  it('represents explicit authored layers without leaking authoring attributes', () => {
    const concept = compileConcept('authored', testMetadata(), {
      outline:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
        '<path d="M0 0h24" data-layer="secondary" data-treatment="fill"/>' +
        '<g opacity="0.25" data-layer="secondary" data-treatment="dim">' +
        '<rect x="4" y="4" width="16" height="16"/>' +
        '<g transform="translate(2 2)"><circle cx="10" cy="10" r="3"/></g>' +
        '<path d="M6 6l12 12" data-layer="primary"/>' +
        '<circle cx="18" cy="18" r="2"/>' +
        '</g>' +
        '<path d="M3 6h18" data-layer="secondary" data-treatment="dim"/>' +
        '</svg>',
    });
    const nodes = concept.artworks['outline']?.nodes ?? [];
    expect(nodes).toHaveLength(3);
    expect(nodes[0]?.semantics).toEqual({
      role: 'secondary',
      treatment: 'fill',
    });
    const group = nodes[1];
    expect(group?.tag).toBe('g');
    expect(group?.attrs['opacity']).toBe('0.25');
    expect(group?.semantics).toEqual({
      role: 'secondary',
      treatment: 'dim',
    });
    expect(group?.children).toHaveLength(4);
    expect(group?.children[0]?.semantics).toBeUndefined();
    expect(group?.children[1]?.tag).toBe('g');
    expect(group?.children[1]?.attrs['transform']).toBe('translate(2 2)');
    expect(group?.children[1]?.children).toHaveLength(1);
    expect(group?.children[1]?.children[0]?.semantics).toBeUndefined();
    expect(group?.children[2]?.semantics).toEqual({ role: 'primary' });
    expect(group?.children[3]?.semantics).toBeUndefined();
    expect(nodes[2]?.semantics).toEqual({
      role: 'secondary',
      treatment: 'dim',
    });
    walkNodes(nodes, (node) => {
      for (const key of Object.keys(node.attrs)) {
        expect(key.startsWith('data-')).toBe(false);
      }
    });
  });

  it('rejects structures outside the authorized allow-list', () => {
    /**
     * @param {string} inner
     * @returns {string}
     */
    const outline = (inner) =>
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${inner}</svg>`;
    const cases = [
      ['use tag', outline('<use href="#x"/>')],
      ['script tag', outline('<script>alert(1)</script>')],
      ['event handler', outline('<path d="M0 0h1" onclick="x"/>')],
      ['style attribute', outline('<path d="M0 0h1" style="x"/>')],
      ['unknown attribute', outline('<path d="M0 0h1" foo="1"/>')],
      ['unknown tag', outline('<star d="M0 0h1"/>')],
      ['nested svg', outline('<svg viewBox="0 0 1 1"/>')],
      ['text content', outline('<path d="M0 0h1"/>hello')],
      ['mismatched close', outline('<g><path d="M0 0h1"/></mask>')],
      ['unclosed group', outline('<g><path d="M0 0h1"/>')],
      ['non-self-closing leaf', outline('<path d="M0 0h1"></path>')],
      ['missing viewBox', '<svg><path d="M0 0h1"/></svg>'],
      ['missing root', '<path d="M0 0h1"/>'],
      ['unsafe value', outline('<path d="M0 0h1" transform="javascript:x"/>')],
      ['bad layer', outline('<path d="M0 0h1" data-layer="other"/>')],
      [
        'treatment without layer',
        outline('<path d="M0 0h1" data-treatment="fill"/>'),
      ],
      [
        'secondary without treatment',
        outline('<path d="M0 0h1" data-layer="secondary"/>'),
      ],
      [
        'primary with treatment',
        outline(
          '<path d="M0 0h1" data-layer="primary" data-treatment="fill"/>',
        ),
      ],
      [
        'data on root',
        '<svg viewBox="0 0 24 24" data-layer="primary"><path d="M0 0h1"/></svg>',
      ],
      ['non-numeric geometry', outline('<circle cx="a" cy="11" r="8"/>')],
      ['hex numeric', outline('<circle cx="0x10" cy="11" r="8"/>')],
      ['infinite numeric', outline('<circle cx="Infinity" cy="11" r="8"/>')],
      ['empty numeric', outline('<circle cx="" cy="11" r="8"/>')],
      [
        'duplicate attribute',
        outline('<path d="M0 0h1" fill="red" fill="blue"/>'),
      ],
      [
        'duplicate data-layer',
        outline('<path d="M0 0h1" data-layer="primary" data-layer="primary"/>'),
      ],
      [
        'viewBox on inner element',
        outline('<g viewBox="0 0 1 1"><path d="M0 0h1"/></g>'),
      ],
      [
        'comment-split javascript',
        outline('<path d="M0 0h1" fill="java<!-- -->script:alert(1)"/>'),
      ],
      [
        'comment-split data url',
        outline('<path d="M0 0h1" fill="data:text<!-- -->/html"/>'),
      ],
      [
        'comment-split expression',
        outline('<path d="M0 0h1" fill="expres<!-- -->sion(alert(1))"/>'),
      ],
    ];
    for (const [label, source] of cases) {
      expect(
        () => compileConcept('case', testMetadata(), { outline: source }),
        label,
      ).toThrow(IconCompileError);
    }
  });

  it('enforces the outline viewBox contract while variants stay independent', () => {
    const outline = readSource('google', 'outline.svg');
    expect(() =>
      compileConcept(
        'google',
        {
          ...readMetadata('google'),
          legacy: {
            ...readMetadata('google').legacy,
            viewBox: '0 0 24 24',
          },
        },
        { outline },
      ),
    ).toThrow(/viewBox mismatch/);

    const solid = readSource('home', 'solid.svg').replace(
      'viewBox="0 0 24 24"',
      'viewBox="0 0 32 32"',
    );
    const concept = compileConcept('home', readMetadata('home'), {
      outline: readSource('home', 'outline.svg'),
      solid,
    });
    expect(concept.artworks['solid']?.viewBox).toBe('0 0 32 32');
    expect(concept.artworks['outline']?.viewBox).toBe('0 0 24 24');
  });

  it('rejects comment-split payloads in the legacy source reader', () => {
    /** @type {string[]} */
    const problems = [];
    const readFile = () =>
      '<svg viewBox="0 0 24 24"><path d="M0 0h1" fill="java<!-- -->script:alert(1)"/></svg>';
    const inner = readInner(
      'case/outline.svg',
      'case/outline.svg',
      (message) => {
        problems.push(message);
      },
      readFile,
    );
    expect(inner).toBeNull();
    expect(problems).toHaveLength(1);
  });

  it('rejects invalid collections before compiling', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-b2-'));
    try {
      fs.mkdirSync(path.join(root, 'Bad_Name'));
      expect(() => compileCollection(root)).toThrow(/invalid icon name/);

      const root2 = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-b2-'));
      try {
        fs.mkdirSync(path.join(root2, 'ok-name'));
        expect(() => compileCollection(root2)).toThrow(/missing icon\.json/);
      } finally {
        fs.rmSync(root2, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('interns identical structures without changing semantics', () => {
    const pool = createInternPool();
    const first = compileConcept(
      'search',
      readMetadata('search'),
      {
        outline: readSource('search', 'outline.svg'),
        duotone: readSource('search', 'duotone.svg'),
      },
      { pool },
    );
    const leaf = first.artworks['outline']?.nodes[0];
    const releaf = pool.intern({
      tag: 'circle',
      attrs: { cx: 10.75, cy: 10.75, r: 6.5 },
      children: [],
    });
    expect(releaf).toBe(leaf);
    expect(pool.hits()).toBeGreaterThan(0);

    const distinct = pool.intern({
      tag: 'circle',
      attrs: { cx: 10.75, cy: 10.75, r: 6.5 },
      children: [],
      semantics: { role: 'secondary', treatment: 'fill' },
    });
    expect(distinct).not.toBe(leaf);

    const fresh = compileConcept('search', readMetadata('search'), {
      outline: readSource('search', 'outline.svg'),
      duotone: readSource('search', 'duotone.svg'),
    });
    expect(first).toEqual(fresh);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.artworks)).toBe(true);
    walkNodes([...(first.artworks['outline']?.nodes ?? [])], (node) => {
      expect(Object.isFrozen(node)).toBe(true);
      expect(Object.isFrozen(node.attrs)).toBe(true);
      expect(Object.isFrozen(node.children)).toBe(true);
    });
  });
});
