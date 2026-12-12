import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  projectRenderArtwork,
  projectRenderAttrs,
  projectRenderCatalog,
  projectRenderConcept,
  projectRenderConceptBarrel,
  projectRenderConceptModule,
  projectRenderData,
  projectRenderDataIndex,
  toRenderAttrName,
  toRenderConceptExportName,
} from '../icon-render-projection.mjs';
import { compileCollection } from '../icon-compiler.mjs';

const COLLECTION_DIR = path.join(
  process.cwd(),
  'packages',
  'icons',
  'src',
  'collection',
);

describe('render projection', () => {
  it('converts canonical attribute names to serialized SVG attributes', () => {
    expect(toRenderAttrName('fillRule')).toBe('fill-rule');
    expect(toRenderAttrName('strokeWidth')).toBe('stroke-width');
    expect(toRenderAttrName('fillOpacity')).toBe('fill-opacity');
    expect(toRenderAttrName('d')).toBe('d');
    expect(toRenderAttrName('cx')).toBe('cx');
  });

  it('drops undefined and non-scalar attributes', () => {
    expect(
      projectRenderAttrs({ d: 'M0 0h1', strokeWidth: 2, fill: undefined }),
    ).toEqual({ d: 'M0 0h1', 'stroke-width': 2 });
  });

  it('projects one concept per record with dedicated art only', () => {
    const { concepts } = compileCollection(COLLECTION_DIR);
    const data = /** @type {Record<string, any>} */ (
      projectRenderData(concepts)
    );
    expect(Object.keys(data)).toHaveLength(227);
    expect(data['bookmark'].availability).toEqual({
      outline: 'dedicated',
      solid: 'absent',
      duotone: 'absent',
    });
    expect(data['bookmark'].artworks['solid']).toBeUndefined();
    expect(data['bookmark'].artworks['duotone']).toBeUndefined();
    expect(data['contrast'].availability).toEqual({
      outline: 'dedicated',
      solid: 'absent',
      duotone: 'dedicated',
    });
    const search = data['search'].artworks['outline'];
    expect(search.viewBox).toBe('0 0 24 24');
    expect(search.semanticsProvenance).toBe('legacy-unconfirmed');
    expect(search.root['stroke-width']).toBe(1.75);
    const searchDuotone = data['search'].artworks['duotone'];
    expect(searchDuotone.semanticsProvenance).toBe('authored');
    expect(searchDuotone.nodes[0].semantics).toEqual({
      role: 'secondary',
      treatment: 'fill',
    });
  });

  it('compares root presentation values with the compiled source', () => {
    const { concepts } = compileCollection(COLLECTION_DIR);
    const data = /** @type {Record<string, any>} */ (
      projectRenderData(concepts)
    );
    for (const concept of concepts) {
      const record = data[concept.name];
      expect(record.name).toBe(concept.name);
      for (const [variant, artwork] of Object.entries(concept.artworks)) {
        if (!artwork) continue;
        const projected = record.artworks[variant];
        expect(projected.viewBox).toBe(artwork.viewBox);
        /** @type {Record<string, unknown>} */
        const expectedRoot = {};
        for (const [key, value] of Object.entries(
          /** @type {any} */ (artwork).rootPresentation ?? {},
        )) {
          if (value !== undefined) {
            expectedRoot[toRenderAttrName(key)] = value;
          }
        }
        expect(projected.root).toEqual(expectedRoot);
        expect(projected.semanticsProvenance).toBe(
          /** @type {any} */ (artwork).semanticsProvenance,
        );
      }
    }
    const google = data['google'].artworks['outline'];
    expect(google.viewBox).toBe('0 0 16 16');
    expect(google.root).toEqual({ fill: 'none' });
    const search = data['search'].artworks['outline'];
    expect(search.root).toEqual({
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.75,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
    const settings = data['settings'].artworks['duotone'];
    expect(settings.root).toEqual(search.root);
    const original = concepts.find((item) => item.name === 'settings');
    expect(
      /** @type {any} */ (original?.artworks['outline']).rootPresentation,
    ).toEqual(
      /** @type {any} */ (original?.artworks['duotone']).rootPresentation,
    );
  });

  it('projects deterministic per-concept modules carrying the concept name', () => {
    const { concepts } = compileCollection(COLLECTION_DIR);
    const seen = new Set();
    for (const concept of concepts) {
      const record = projectRenderConcept(concept);
      expect(record.name).toBe(concept.name);
      const module = projectRenderConceptModule(concept);
      expect(module.fileName).toBe(`${concept.name}.ts`);
      expect(module.exportName).toBe(toRenderConceptExportName(concept.name));
      expect(seen.has(module.exportName)).toBe(false);
      seen.add(module.exportName);
      expect(module.content).toContain(`"${concept.name}"`);
      expect(module.content).toContain(module.exportName);
      const again = projectRenderConceptModule(concept);
      expect(again.content).toBe(module.content);
    }
    expect(toRenderConceptExportName('check')).toBe('SOLARIS_ICON_CHECK');
    expect(toRenderConceptExportName('chevron-down')).toBe(
      'SOLARIS_ICON_CHEVRON_DOWN',
    );
    const data = projectRenderData(concepts);
    const searchConcept = concepts.find((item) => item.name === 'search');
    if (!searchConcept) throw new Error('missing fixture concept: search');
    const search = projectRenderConceptModule(searchConcept);
    expect(search.content).toContain('"name":"search"');
    expect(search.content).toContain('"availability"');
    expect(search.content).toContain(
      "import type { SolarisIconRenderConcept } from '../../icon-types';",
    );
    expect(JSON.parse(JSON.stringify(data['search'])).name).toBe('search');
  });

  it('projects a lightweight catalog of concept names', () => {
    const { concepts } = compileCollection(COLLECTION_DIR);
    const catalog = projectRenderCatalog(concepts);
    expect(catalog).toHaveLength(227);
    expect(catalog).toEqual([...catalog].sort());
    expect(catalog).toContain('search');
    expect(catalog).toContain('bookmark');
    expect(catalog).toContain('settings');
    const serialized = JSON.stringify(catalog);
    expect(serialized).not.toContain('viewBox');
    expect(serialized).not.toContain('"nodes"');
    expect(serialized).not.toContain('semanticsProvenance');
    expect(serialized).not.toContain('dedicated');
  });

  it('projects barrel and composition index covering every concept once', () => {
    const { concepts } = compileCollection(COLLECTION_DIR);
    const modules = concepts.map((concept) =>
      projectRenderConceptModule(concept),
    );
    const barrel = projectRenderConceptBarrel(modules);
    for (const concept of concepts) {
      const exportName = toRenderConceptExportName(concept.name);
      expect(barrel).toContain(
        `export { ${exportName} } from './${concept.name}';`,
      );
    }
    const barrelAgain = projectRenderConceptBarrel([...modules].reverse());
    expect(barrelAgain).toBe(barrel);

    const index = projectRenderDataIndex();
    expect(index).toContain(`export * from './icons/index';`);
    expect(index).toContain(`import * as ALL from './icons/index';`);
    expect(index).toContain('BY_NAME[concept.name] = concept;');
    expect(index).toContain(
      'export const SOLARIS_ICON_RENDER_DATA: Record<string, SolarisIconRenderConcept> = BY_NAME;',
    );
    expect(index).toContain(
      "import type { SolarisIconRenderConcept } from '../icon-types';",
    );
    expect(index).not.toContain('"nodes"');
  });

  it('preserves hierarchy without inventing semantics', () => {
    const artwork = {
      variant: 'solid',
      viewBox: '0 0 24 24',
      rootPresentation: {},
      semanticsProvenance: 'legacy-unconfirmed',
      nodes: [
        {
          tag: 'mask',
          attrs: { id: 'cancel-solid-mask' },
          children: [{ tag: 'circle', attrs: { cx: 12, r: 10 }, children: [] }],
        },
      ],
    };
    const projected = /** @type {any} */ (
      projectRenderArtwork(/** @type {any} */ (artwork))
    );
    expect(projected.nodes[0].tag).toBe('mask');
    expect(projected.nodes[0].attrs).toEqual({ id: 'cancel-solid-mask' });
    expect(projected.nodes[0].children).toHaveLength(1);
    expect(projected.nodes[0].semantics).toBeUndefined();
  });

  it('requires outline artwork for every concept', () => {
    expect(() =>
      projectRenderData([
        /** @type {any} */ ({ name: 'broken', availability: {}, artworks: {} }),
      ]),
    ).toThrow(/missing outline artwork/);
  });
});
