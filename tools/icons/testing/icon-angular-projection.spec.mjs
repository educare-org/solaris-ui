import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  extractInner,
  flattenToElements,
  projectAngularArtifacts,
  projectDefinition,
  stripAuthoringAttributes,
  synthesizeDuotoneInner,
  synthesizeSolidInner,
} from '../icon-angular-projection.mjs';
import { compileCollectionWithSources } from '../icon-compiler.mjs';

const COLLECTION_DIR = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'collection',
);
const GENERATED_DIR = path.join(
  process.cwd(),
  'packages',
  'angular',
  'src',
  'lib',
  'services',
  'icon',
  'icons',
  'generated',
);

/**
 * @param {string} file
 * @returns {any}
 */
function readGeneratedExport(file) {
  const raw = fs.readFileSync(path.join(GENERATED_DIR, file), 'utf-8');
  return JSON.parse(raw.slice(raw.indexOf('= ') + 2).replace(/;\s*$/, ''));
}

describe('angular projection parity', () => {
  it('preserves the full legacy inventory', () => {
    const { result, sources } = compileCollectionWithSources(COLLECTION_DIR);
    const projected = projectAngularArtifacts(result.concepts, sources);
    expect(result.concepts).toHaveLength(227);
    expect(projected.definitions).toHaveLength(227);
    expect(Object.keys(projected.metadata)).toHaveLength(227);
    expect(Object.keys(projected.solids)).toHaveLength(178);
    expect(Object.keys(projected.duotones)).toHaveLength(180);
    for (const concept of result.concepts) {
      expect(projected.metadata[concept.name]).toBeDefined();
      expect(
        projected.definitions.find((item) => item['name'] === concept.name),
      ).toBeDefined();
    }
  });

  it('matches the committed Angular artifacts semantically', () => {
    const { result, sources } = compileCollectionWithSources(COLLECTION_DIR);
    const projected = projectAngularArtifacts(result.concepts, sources);
    expect(readGeneratedExport('solaris-icons-metadata.ts')).toEqual(
      projected.metadata,
    );
    expect(readGeneratedExport('solaris-icons-solid-svg.ts')).toEqual(
      projected.solids,
    );
    expect(readGeneratedExport('solaris-icons-duotone-svg.ts')).toEqual(
      projected.duotones,
    );
    expect(readGeneratedExport('solaris-icons-generated.ts')).toEqual(
      projected.definitions,
    );
  });

  it('reuses dedicated markup byte-identically', () => {
    const { result, sources } = compileCollectionWithSources(COLLECTION_DIR);
    const projected = projectAngularArtifacts(result.concepts, sources);
    for (const concept of result.concepts) {
      const source = sources[concept.name];
      if (!source) continue;
      if (source.solid !== undefined) {
        expect(projected.solids[concept.name]).toBe(
          stripAuthoringAttributes(
            extractInner(source.solid, `${concept.name}/solid.svg`),
          ),
        );
      }
      if (source.duotone !== undefined) {
        expect(projected.duotones[concept.name]).toBe(
          stripAuthoringAttributes(
            extractInner(source.duotone, `${concept.name}/duotone.svg`),
          ),
        );
      }
    }
    const search = result.concepts.find((item) => item.name === 'search');
    expect(search).toBeDefined();
  });

  it('strips authoring-only layer semantics from the legacy projection', () => {
    const { result, sources } = compileCollectionWithSources(COLLECTION_DIR);
    const projected = projectAngularArtifacts(result.concepts, sources);
    const home = projected.duotones['home'];
    expect(home).toBeDefined();
    expect(home).not.toContain('data-layer');
    expect(home).not.toContain('data-treatment');
    expect(home).toContain('fill-opacity="0.2"');
    const homeSources = sources['home'];
    const homeDuotone = homeSources?.duotone;
    expect(homeDuotone).toBeDefined();
    if (homeDuotone === undefined) {
      throw new Error('missing fixture source: home/duotone.svg');
    }
    const raw = extractInner(homeDuotone, 'home/duotone.svg');
    expect(raw).toContain('data-layer="secondary"');
    expect(stripAuthoringAttributes(raw)).toBe(home);
  });

  it('derives the three synthetic geometries from shared logic only', () => {
    const { result, sources } = compileCollectionWithSources(COLLECTION_DIR);
    const projected = projectAngularArtifacts(result.concepts, sources);
    for (const name of ['bookmark', 'contrast']) {
      expect(fs.existsSync(path.join(COLLECTION_DIR, name, 'solid.svg'))).toBe(
        false,
      );
    }
    expect(
      fs.existsSync(path.join(COLLECTION_DIR, 'bookmark', 'duotone.svg')),
    ).toBe(false);
    const bookmarkOutline = extractInner(
      sources['bookmark']?.outline ?? '',
      'bookmark/outline.svg',
    );
    expect(projected.solids['bookmark']).toBe(
      synthesizeSolidInner(bookmarkOutline),
    );
    expect(projected.solids['contrast']).toBe(
      synthesizeSolidInner(
        extractInner(
          sources['contrast']?.outline ?? '',
          'contrast/outline.svg',
        ),
      ),
    );
    const bookmarkArtwork = result.concepts.find(
      (item) => item.name === 'bookmark',
    )?.artworks['outline'];
    expect(bookmarkArtwork).toBeDefined();
    expect(projected.duotones['bookmark']).toBe(
      synthesizeDuotoneInner(bookmarkOutline, {
        strokeWidth: /** @type {number | undefined} */ (
          /** @type {any} */ (bookmarkArtwork?.rootPresentation['strokeWidth'])
        ),
      }),
    );
    expect(result.stats.syntheticSolid).toBe(2);
    expect(result.stats.syntheticDuotone).toBe(1);
  });

  it('keeps synthetic duotone derivation consistent with the legacy formula', () => {
    const outlineInner = '<circle cx="11" cy="11" r="8"/>';
    expect(synthesizeDuotoneInner(outlineInner, {})).toBe(
      `<g fill="currentColor" opacity="0.25">${outlineInner}</g>` +
        `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${outlineInner}</g>`,
    );
    expect(
      synthesizeDuotoneInner(outlineInner, {
        strokeWidth: 1.5,
        strokeLinecap: 'butt',
        strokeLinejoin: 'bevel',
      }),
    ).toBe(
      `<g fill="currentColor" opacity="0.25">${outlineInner}</g>` +
        `<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="butt" stroke-linejoin="bevel">${outlineInner}</g>`,
    );
  });

  it('normalizes the four caret roots without changing rendered output', () => {
    const { result, sources } = compileCollectionWithSources(COLLECTION_DIR);
    const projected = projectAngularArtifacts(result.concepts, sources);
    for (const name of [
      'caret-down',
      'caret-left',
      'caret-right',
      'caret-up',
    ]) {
      const definition = /** @type {Record<string, any>} */ (
        projected.definitions.find((item) => item['name'] === name)
      );
      expect(definition['fill']).toBe('currentColor');
      expect(definition['stroke']).toBeUndefined();
      expect(definition['strokeWidth']).toBeUndefined();
      expect(definition['strokeLinejoin']).toBeUndefined();
      const [element] = /** @type {Array<Record<string, any>>} */ (
        definition['elements']
      );
      expect(element['stroke']).toBe('currentColor');
      expect(element['strokeWidth']).toBe(1.5);
      expect(element['strokeLinejoin']).toBe('round');
    }
  });

  it('projects deterministically', () => {
    const first = compileCollectionWithSources(COLLECTION_DIR);
    const second = compileCollectionWithSources(COLLECTION_DIR);
    expect(
      JSON.stringify(
        projectAngularArtifacts(first.result.concepts, first.sources),
      ),
    ).toBe(
      JSON.stringify(
        projectAngularArtifacts(second.result.concepts, second.sources),
      ),
    );
  });

  it('flattens compiled outline nodes to the definition shape', () => {
    const { result } = compileCollectionWithSources(COLLECTION_DIR);
    const search = result.concepts.find((item) => item.name === 'search');
    expect(search).toBeDefined();
    if (!search) return;
    expect(
      flattenToElements([...(search.artworks['outline']?.nodes ?? [])]),
    ).toEqual(projectDefinition(search)['elements']);
  });
});
