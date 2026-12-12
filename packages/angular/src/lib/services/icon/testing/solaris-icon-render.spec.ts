import { describe, expect, it } from 'vitest';

import type { SolarisIconDefinition } from '../model/solaris-icon-definition.interface';
import type {
  SolarisIconRenderArtwork,
  SolarisIconRenderNode,
} from '../model/solaris-icon-render.types';
import {
  applyAbsoluteStrokeWidth,
  applyDuotoneCustomization,
  applyStrokeScale,
  buildRenderView,
  customDefinitionToRenderConcept,
  detectOwnColors,
  namespaceRenderIds,
  normalizeSecondaryOpacity,
  resolveStrokeOverride,
  sanitizeSecondaryColor,
  sanitizeStrokeWidth,
} from '../service/solaris-icon-render';

function outlineArtwork(
  overrides: Partial<SolarisIconRenderArtwork> = {},
): SolarisIconRenderArtwork {
  return {
    viewBox: '0 0 24 24',
    root: {
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.75,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    semanticsProvenance: 'legacy-unconfirmed',
    nodes: [],
    ...overrides,
  };
}

describe('solaris icon render pipeline', () => {
  it('converts custom definitions to outline-only render concepts', () => {
    const concept = customDefinitionToRenderConcept({
      name: 'custom-star',
      viewBox: '0 0 24 24',
      strokeWidth: 2,
      elements: [{ type: 'path', d: 'M0 0h24v24H0z', strokeWidth: 3 }],
    });
    expect(concept.availability).toEqual({
      outline: 'dedicated',
      solid: 'absent',
      duotone: 'absent',
    });
    expect(concept.artworks['outline']?.viewBox).toBe('0 0 24 24');
    expect(concept.artworks['outline']?.root['stroke-width']).toBe(2);
    expect(concept.artworks['outline']?.semanticsProvenance).toBe(
      'legacy-unconfirmed',
    );
    expect(concept.artworks['outline']?.nodes).toEqual([
      {
        tag: 'path',
        attrs: { d: 'M0 0h24v24H0z', 'stroke-width': 3 },
        children: [],
      },
    ]);
    expect(concept.artworks['solid']).toBeUndefined();
  });

  it('detects own colors without flagging currentColor or none', () => {
    const brand: SolarisIconRenderNode[] = [
      {
        tag: 'path',
        attrs: { d: 'M0 0h1v1H0z', fill: '#4285F4' },
        children: [],
      },
    ];
    const line: SolarisIconRenderNode[] = [
      { tag: 'path', attrs: { d: 'M0 0h1v1H0z' }, children: [] },
      {
        tag: 'circle',
        attrs: { cx: 1, cy: 1, r: 0.5, fill: 'currentColor' },
        children: [],
      },
    ];
    expect(detectOwnColors(brand)).toBe(true);
    expect(detectOwnColors(line)).toBe(false);
    expect(detectOwnColors([])).toBe(false);
  });

  it('distinguishes inherited monochrome paint from intentional own colors', () => {
    const inherited: SolarisIconRenderNode[] = [
      { tag: 'path', attrs: { d: 'M0 0h1' }, children: [] },
    ];
    expect(detectOwnColors(inherited, { fill: 'currentColor' })).toBe(false);
    expect(detectOwnColors(inherited, { fill: 'none' })).toBe(false);
    expect(detectOwnColors(inherited, {})).toBe(false);
    expect(detectOwnColors(inherited, { fill: '#4285F4' })).toBe(true);
  });

  it('sanitizes stroke width overrides to finite positive values', () => {
    expect(sanitizeStrokeWidth(2)).toBe(2);
    expect(sanitizeStrokeWidth(1.75)).toBe(1.75);
    expect(sanitizeStrokeWidth(0)).toBeUndefined();
    expect(sanitizeStrokeWidth(-2)).toBeUndefined();
    expect(sanitizeStrokeWidth(NaN)).toBeUndefined();
    expect(sanitizeStrokeWidth(Infinity)).toBeUndefined();
    expect(sanitizeStrokeWidth(undefined)).toBeUndefined();
    expect(sanitizeStrokeWidth('2')).toBeUndefined();
  });

  it('ignores non-positive and non-finite stroke overrides predictably', () => {
    const artwork = outlineArtwork({
      nodes: [{ tag: 'path', attrs: { d: 'M0 0h1' }, children: [] }],
    });
    for (const width of [0, -1, NaN, Infinity]) {
      const view = buildRenderView({ artwork, strokeWidth: width });
      expect(view.root['stroke-width']).toBe('1.75');
      expect(view.effectiveStrokeWidth).toBeNull();
    }
  });

  it('resolves stroke overrides only against a valid authored base', () => {
    expect(
      resolveStrokeOverride({ 'stroke-width': 1.75 }, 2)?.effectiveWidth,
    ).toBe(2);
    expect(
      resolveStrokeOverride({ 'stroke-width': 1.75 }, 2)?.scale,
    ).toBeCloseTo(2 / 1.75);
    expect(resolveStrokeOverride({ 'stroke-width': 1.75 }, 1.75)).toBeNull();
    expect(
      resolveStrokeOverride({ 'stroke-width': 1.75 }, undefined),
    ).toBeNull();
    expect(resolveStrokeOverride({}, 2)).toBeNull();
    expect(resolveStrokeOverride({ 'stroke-width': 'none' }, 2)).toBeNull();
    expect(resolveStrokeOverride({ 'stroke-width': 0 }, 2)).toBeNull();
    expect(resolveStrokeOverride({ 'stroke-width': 1.75 }, NaN)).toBeNull();
    expect(resolveStrokeOverride({ 'stroke-width': '2' }, 3)).toMatchObject({
      effectiveWidth: 3,
    });
    expect(resolveStrokeOverride({ 'stroke-width': '2px' }, 3)).toBeNull();
  });

  it('sanitizes secondary colors without allowing unsafe paint', () => {
    expect(sanitizeSecondaryColor('#ff0000')).toBe('#ff0000');
    expect(sanitizeSecondaryColor('currentColor')).toBe('currentColor');
    expect(sanitizeSecondaryColor('transparent')).toBe('transparent');
    expect(sanitizeSecondaryColor('rebeccapurple')).toBe('rebeccapurple');
    expect(sanitizeSecondaryColor('rgb(255, 0, 0)')).toBe('rgb(255, 0, 0)');
    expect(sanitizeSecondaryColor('javascript:alert(1)')).toBeNull();
    expect(sanitizeSecondaryColor('url(#x)')).toBeNull();
    expect(sanitizeSecondaryColor('red; stroke: blue')).toBeNull();
    expect(sanitizeSecondaryColor('"red"')).toBeNull();
    expect(sanitizeSecondaryColor('')).toBeNull();
    expect(sanitizeSecondaryColor(42)).toBeNull();
  });

  it('normalizes secondary opacity with clamping', () => {
    expect(normalizeSecondaryOpacity(0)).toBe(0);
    expect(normalizeSecondaryOpacity(0.5)).toBe(0.5);
    expect(normalizeSecondaryOpacity(2)).toBe(1);
    expect(normalizeSecondaryOpacity(-1)).toBe(0);
    expect(normalizeSecondaryOpacity(NaN)).toBeNull();
    expect(normalizeSecondaryOpacity(undefined)).toBeNull();
  });

  it('drops unsafe tags, attributes, and external paint references', () => {
    const concept = customDefinitionToRenderConcept({
      name: 'custom-evil',
      viewBox: '0 0 24 24',
      elements: [
        { type: 'path', d: 'M0 0h1', fill: 'url(https://evil/x.svg#y)' },
        {
          type: 'path',
          d: 'M0 0h1',
          mask: 'url(data:image/svg+xml,x)',
        },
        { type: 'script', d: 'alert(1)' },
        {
          type: 'path',
          d: 'M0 0h1',
          fill: 'currentColor',
          onclick: 'evil',
        },
      ] as unknown as SolarisIconDefinition['elements'],
    });
    const nodes = concept.artworks['outline']?.nodes ?? [];
    expect(nodes).toHaveLength(3);
    expect(nodes[0]?.attrs['fill']).toBeUndefined();
    expect(nodes[1]?.attrs['mask']).toBeUndefined();
    expect(nodes[2]?.attrs['onclick']).toBeUndefined();
    expect(nodes[2]?.attrs['fill']).toBe('currentColor');
  });

  it('namespaces quoted local references while preserving external urls', () => {
    const nodes: SolarisIconRenderNode[] = [
      {
        tag: 'mask',
        attrs: { id: 'cancel-solid-mask' },
        children: [
          {
            tag: 'circle',
            attrs: { cx: 12, cy: 12, r: 10, fill: '#fff' },
            children: [],
          },
        ],
      },
      {
        tag: 'circle',
        attrs: { cx: 12, cy: 12, r: 10, mask: 'url(#cancel-solid-mask)' },
        children: [],
      },
    ];
    const namespaced = namespaceRenderIds(nodes, 'solaris-icon-7');
    expect(namespaced[0]?.attrs['id']).toBe('solaris-icon-7-cancel-solid-mask');
    expect(namespaced[1]?.attrs['mask']).toBe(
      'url(#solaris-icon-7-cancel-solid-mask)',
    );
    expect(nodes[0]?.attrs['id']).toBe('cancel-solid-mask');
    expect(namespaceRenderIds(nodes, '')).toBe(nodes);
    expect(
      namespaceRenderIds(
        [{ tag: 'path', attrs: { d: 'M0 0h1' }, children: [] }],
        'solaris-icon-7',
      ),
    ).toHaveLength(1);
    const quoted = namespaceRenderIds(
      [
        {
          tag: 'circle',
          attrs: { cx: 1, cy: 1, r: 1, mask: 'url("#cancel-solid-mask")' },
          children: [],
        },
        {
          tag: 'mask',
          attrs: { id: 'cancel-solid-mask' },
          children: [],
        },
      ],
      'solaris-icon-9',
    );
    expect(quoted[0]?.attrs['mask']).toBe(
      'url(#solaris-icon-9-cancel-solid-mask)',
    );
    expect(quoted[1]?.attrs['id']).toBe('solaris-icon-9-cancel-solid-mask');
    const dangling = namespaceRenderIds(
      [
        {
          tag: 'circle',
          attrs: { cx: 1, cy: 1, r: 1, mask: 'url(#ghost)' },
          children: [],
        },
      ],
      'solaris-icon-9',
    );
    expect(dangling[0]?.attrs['mask']).toBe('url(#ghost)');
  });

  it('drops forbidden and undefined render attributes', () => {
    const concept = customDefinitionToRenderConcept({
      name: 'custom-forbidden',
      viewBox: '0 0 24 24',
      elements: [
        {
          type: 'path',
          d: 'M0 0h1',
          ['__proto__' as string]: 'polluted',
          fill: undefined,
        },
      ] as unknown as SolarisIconDefinition['elements'],
    });
    const attrs = concept.artworks['outline']?.nodes[0]?.attrs ?? {};
    expect(attrs['d']).toBe('M0 0h1');
    expect(Object.hasOwn(attrs, '__proto__')).toBe(false);
    expect(attrs['fill']).toBeUndefined();
  });

  it('walks nested monochrome nodes without flagging own colors', () => {
    const nodes: SolarisIconRenderNode[] = [
      {
        tag: 'g',
        attrs: {},
        children: [
          {
            tag: 'g',
            attrs: {},
            children: [
              {
                tag: 'path',
                attrs: { d: 'M0 0h1', fill: 'currentColor' },
                children: [],
              },
            ],
          },
        ],
      },
    ];
    expect(detectOwnColors(nodes)).toBe(false);
    expect(detectOwnColors(nodes, { fill: 'none' })).toBe(false);
    expect(detectOwnColors([], { fill: '#123456' })).toBe(true);
    expect(
      detectOwnColors([
        {
          tag: 'g',
          attrs: {},
          children: [
            {
              tag: 'path',
              attrs: { d: 'M0 0h1', stroke: '#123456' },
              children: [],
            },
          ],
        },
      ]),
    ).toBe(true);
  });

  it('rejects non-finite and unparseable authored stroke bases', () => {
    expect(resolveStrokeOverride({ 'stroke-width': NaN }, 2)).toBeNull();
    expect(
      resolveStrokeOverride({ 'stroke-width': 'not-a-number' }, 2),
    ).toBeNull();
    expect(resolveStrokeOverride({ 'stroke-width': Infinity }, 2)).toBeNull();
  });

  it('accepts named CSS colors as secondary paint', () => {
    expect(sanitizeSecondaryColor('Navy')).toBe('Navy');
    expect(sanitizeSecondaryColor('transparent')).toBe('transparent');
  });

  it('resolves annotated primary scopes without inheriting treatments', () => {
    const artwork = outlineArtwork({
      semanticsProvenance: 'authored',
      nodes: [
        {
          tag: 'g',
          attrs: {},
          semantics: { role: 'primary' },
          children: [
            {
              tag: 'path',
              attrs: { d: 'M0 0h1', stroke: 'currentColor' },
              children: [],
            },
          ],
        },
        {
          tag: 'g',
          attrs: {},
          children: [
            {
              tag: 'path',
              attrs: { d: 'M9 9h1', stroke: 'currentColor' },
              children: [],
            },
          ],
        },
        {
          tag: 'path',
          attrs: { d: 'M1 1h1', fill: 'currentColor' },
          semantics: { role: 'secondary', treatment: 'fill' },
          children: [
            {
              tag: 'path',
              attrs: { d: 'M2 2h1', fill: 'currentColor' },
              children: [],
            },
          ],
        },
      ],
    });
    const customized = applyDuotoneCustomization(
      artwork.nodes,
      artwork.semanticsProvenance,
      { color: '#ff0000', opacity: 0.5 },
    );
    expect(customized[0]?.children[0]?.attrs['stroke']).toBe('currentColor');
    expect(customized[1]?.children[0]?.attrs['stroke']).toBe('currentColor');
    expect(customized[2]?.attrs['fill']).toBe('#ff0000');
    expect(customized[2]?.children[0]?.attrs['fill']).toBe('currentColor');
  });

  it('keeps nodes with undeclared treatments verbatim', () => {
    const artwork = outlineArtwork({
      semanticsProvenance: 'authored',
      nodes: [
        {
          tag: 'path',
          attrs: { d: 'M0 0h1', fill: 'currentColor' },
          semantics: { role: 'secondary' } as unknown as {
            role: 'secondary';
            treatment: 'fill';
          },
          children: [
            {
              tag: 'path',
              attrs: { d: 'M1 1h1', fill: 'currentColor' },
              children: [],
            },
          ],
        },
      ],
    });
    const customized = applyDuotoneCustomization(
      artwork.nodes,
      artwork.semanticsProvenance,
      { color: '#ff0000', opacity: null },
    );
    expect(customized[0]?.attrs['fill']).toBe('currentColor');
    expect(customized[0]?.children[0]?.attrs['fill']).toBe('currentColor');
  });

  it('prefers stroke-opacity over a generic opacity for dim layers', () => {
    const dim = (attrs: Record<string, string | number>) =>
      outlineArtwork({
        semanticsProvenance: 'authored',
        nodes: [
          {
            tag: 'path',
            attrs,
            semantics: { role: 'secondary', treatment: 'dim' },
            children: [],
          },
        ],
      });
    const fromStrokeOpacity = applyDuotoneCustomization(
      dim({ d: 'M0 0h1', stroke: 'currentColor', 'stroke-opacity': '0.8' })
        .nodes,
      'authored',
      { color: null, opacity: 0.5 },
    );
    expect(fromStrokeOpacity[0]?.attrs['stroke-opacity']).toBe('0.5');
    const fallbackOpacity = applyDuotoneCustomization(
      dim({ d: 'M0 0h1', stroke: 'currentColor' }).nodes,
      'authored',
      { color: null, opacity: 0.5 },
    );
    expect(fallbackOpacity[0]?.attrs['opacity']).toBe('0.5');
  });

  it('preserves absolute-stroke subtrees without repainting containers', () => {
    const nodes = applyAbsoluteStrokeWidth([
      {
        tag: 'g',
        attrs: {},
        children: [
          {
            tag: 'path',
            attrs: { d: 'M0 0h1', 'vector-effect': 'non-scaling-stroke' },
            children: [],
          },
        ],
      },
    ]);
    expect(nodes[0]?.children[0]?.attrs['vector-effect']).toBe(
      'non-scaling-stroke',
    );
    expect(nodes[0]?.tag).toBe('g');
    expect(nodes[0]?.attrs['vector-effect']).toBeUndefined();
  });

  it('applies duotone customization only to authored secondary layers', () => {
    const authored: SolarisIconRenderNode[] = [
      {
        tag: 'path',
        attrs: { d: 'body', fill: 'currentColor', 'fill-opacity': '0.2' },
        children: [],
        semantics: { role: 'secondary', treatment: 'fill' },
      },
      {
        tag: 'path',
        attrs: { d: 'tray', fill: 'none', opacity: '0.2' },
        children: [],
        semantics: { role: 'secondary', treatment: 'dim' },
      },
      { tag: 'path', attrs: { d: 'primary' }, children: [] },
    ];
    const customized = applyDuotoneCustomization(authored, 'authored', {
      color: '#ff0000',
      opacity: 0.5,
    });
    expect(customized[0]?.attrs['fill']).toBe('#ff0000');
    expect(customized[0]?.attrs['fill-opacity']).toBe('0.5');
    expect(customized[1]?.attrs['stroke']).toBe('#ff0000');
    expect(customized[1]?.attrs['opacity']).toBe('0.5');
    expect(customized[2]?.attrs['stroke']).toBeUndefined();
    expect(customized[2]?.attrs['fill']).toBeUndefined();

    const legacy = applyDuotoneCustomization(authored, 'legacy-unconfirmed', {
      color: '#ff0000',
      opacity: 0.5,
    });
    expect(legacy).toBe(authored);

    const none = applyDuotoneCustomization(authored, 'authored', {
      color: null,
      opacity: null,
    });
    expect(none).toBe(authored);
  });

  it('preserves own-color secondary paint while applying opacity', () => {
    const nodes: SolarisIconRenderNode[] = [
      {
        tag: 'path',
        attrs: { d: 'brand', fill: '#4285F4', 'fill-opacity': '0.2' },
        children: [],
        semantics: { role: 'secondary', treatment: 'fill' },
      },
    ];
    const customized = applyDuotoneCustomization(nodes, 'authored', {
      color: '#ff0000',
      opacity: 0,
    });
    expect(customized[0]?.attrs['fill']).toBe('#4285F4');
    expect(customized[0]?.attrs['fill-opacity']).toBe('0');
  });

  it('respects group-inherited secondary semantics without compounding', () => {
    const nodes: SolarisIconRenderNode[] = [
      {
        tag: 'g',
        attrs: {},
        children: [
          {
            tag: 'path',
            attrs: { d: 'secondary-body', 'fill-opacity': '0.2' },
            children: [],
          },
          {
            tag: 'path',
            attrs: { d: 'primary-repaint', stroke: 'currentColor' },
            children: [],
            semantics: { role: 'primary' },
          },
        ],
        semantics: { role: 'secondary', treatment: 'fill' },
      },
    ];
    const customized = applyDuotoneCustomization(nodes, 'authored', {
      color: '#ff0000',
      opacity: 0.5,
    });
    const group = customized[0];
    expect(group?.attrs['fill']).toBeUndefined();
    expect(group?.attrs['opacity']).toBeUndefined();
    expect(group?.attrs['fill-opacity']).toBeUndefined();
    expect(group?.children[0]?.attrs['fill']).toBe('#ff0000');
    expect(group?.children[0]?.attrs['fill-opacity']).toBe('0.5');
    const primary = group?.children[1];
    expect(primary?.attrs['fill']).toBeUndefined();
    expect(primary?.attrs['stroke']).toBe('currentColor');
    expect(primary?.attrs['opacity']).toBeUndefined();
  });

  it('seals customized subtrees against nested re-application', () => {
    const nodes: SolarisIconRenderNode[] = [
      {
        tag: 'path',
        attrs: { d: 'secondary', fill: 'currentColor', opacity: '0.2' },
        children: [
          { tag: 'path', attrs: { d: 'nested', opacity: '0.2' }, children: [] },
        ],
        semantics: { role: 'secondary', treatment: 'fill' },
      },
    ];
    const customized = applyDuotoneCustomization(nodes, 'authored', {
      color: '#ff0000',
      opacity: 0.5,
    });
    expect(customized[0]?.attrs['opacity']).toBe('0.5');
    expect(customized[0]?.children[0]?.attrs['opacity']).toBe('0.2');
  });

  it('never customizes inside mask subtrees', () => {
    const nodes: SolarisIconRenderNode[] = [
      {
        tag: 'mask',
        attrs: { id: 'm' },
        children: [
          {
            tag: 'path',
            attrs: { d: 'knockout', fill: '#fff' },
            children: [],
            semantics: { role: 'secondary', treatment: 'fill' },
          },
        ],
      },
    ];
    const customized = applyDuotoneCustomization(nodes, 'authored', {
      color: '#ff0000',
      opacity: 0.5,
    });
    expect(customized[0]?.children[0]?.attrs['fill']).toBe('#fff');
    expect(customized[0]?.children[0]?.attrs['opacity']).toBeUndefined();
  });

  it('scales explicit stroke widths once without compounding groups', () => {
    const nodes: SolarisIconRenderNode[] = [
      { tag: 'path', attrs: { d: 'a', 'stroke-width': 2.25 }, children: [] },
      {
        tag: 'g',
        attrs: { 'stroke-width': 1.75 },
        children: [
          { tag: 'path', attrs: { d: 'b', 'stroke-width': 2 }, children: [] },
          { tag: 'path', attrs: { d: 'c' }, children: [] },
        ],
      },
    ];
    const scaled = applyStrokeScale(nodes, 2 / 1.75);
    expect(scaled[0]?.attrs['stroke-width']).toBe(2.57);
    const group = scaled[1];
    expect(group?.attrs['stroke-width']).toBe(2);
    expect(group?.children[0]?.attrs['stroke-width']).toBe(2.29);
    expect(group?.children[1]?.attrs['stroke-width']).toBeUndefined();
    expect(applyStrokeScale(nodes, null)).toBe(nodes);
    expect(applyStrokeScale(nodes, 1)).toBe(nodes);
  });

  it('builds verbatim views by default and scales proportional overrides', () => {
    const artwork = outlineArtwork({
      nodes: [
        {
          tag: 'circle',
          attrs: { cx: 10.75, cy: 10.75, r: 6.5 },
          children: [],
        },
        {
          tag: 'path',
          attrs: { d: 'M15.9 15.9 20.5 20.5', 'stroke-width': 2.25 },
          children: [],
        },
      ],
    });
    const verbatim = buildRenderView({ artwork });
    expect(verbatim.root['stroke-width']).toBe('1.75');
    expect(verbatim.nodes[1]?.attrs['stroke-width']).toBe(2.25);
    expect(verbatim.effectiveStrokeWidth).toBeNull();

    const scaled = buildRenderView({ artwork, strokeWidth: 2 });
    expect(scaled.root['stroke-width']).toBe('2');
    expect(scaled.nodes[1]?.attrs['stroke-width']).toBe(2.57);
    expect(scaled.effectiveStrokeWidth).toBe(2);

    const solidMass = outlineArtwork({
      root: { stroke: 'none' },
    });
    const untouched = buildRenderView({ artwork: solidMass, strokeWidth: 3 });
    expect(untouched.root['stroke-width']).toBeUndefined();
    expect(untouched.effectiveStrokeWidth).toBeNull();
  });

  it('keeps monochrome fill masses filled without inventing strokes', () => {
    const shellLike = outlineArtwork({
      root: { fill: 'currentColor' },
      nodes: [{ tag: 'path', attrs: { d: 'M0 0h1' }, children: [] }],
    });
    const rendered = buildRenderView({ artwork: shellLike });
    expect(rendered.ownColors).toBe(false);
    expect(rendered.root['fill']).toBe('currentColor');
    expect(rendered.root['stroke']).toBe('none');
    expect(rendered.root['stroke-width']).toBe('0');
  });

  it('preserves explicit root strokes of fill masses', () => {
    const detailed = outlineArtwork({
      root: { fill: 'currentColor', stroke: 'currentColor' },
      nodes: [{ tag: 'path', attrs: { d: 'M0 0h1' }, children: [] }],
    });
    const rendered = buildRenderView({ artwork: detailed });
    expect(rendered.root['stroke']).toBe('currentColor');
  });

  it('keeps own-color art and honors inheritColor opt-outs', () => {
    const brand = outlineArtwork({
      root: { fill: 'none' },
      nodes: [
        {
          tag: 'path',
          attrs: { d: 'M0 0h1', fill: '#4285F4' },
          children: [],
        },
      ],
    });
    const rendered = buildRenderView({ artwork: brand, strokeWidth: 5 });
    expect(rendered.ownColors).toBe(true);
    expect(rendered.root['stroke']).toBe('none');
    expect(rendered.root['stroke-width']).toBe('0');
    expect(rendered.nodes[0]?.attrs['fill']).toBe('#4285F4');

    const line = outlineArtwork();
    const noInherit = buildRenderView({ artwork: line, inheritColor: false });
    expect(noInherit.root['stroke']).toBe('none');
    expect(noInherit.root['stroke-width']).toBe('0');
  });
});
