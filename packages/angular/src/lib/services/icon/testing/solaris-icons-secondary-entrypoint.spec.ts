import { describe, expect, it } from 'vitest';

import * as SecondaryEntryPoint from '@educarehq/solaris-ui/icons';
import {
  SOLARIS_ALERT_ICONS,
  SOLARIS_FULL_ICON_SET,
  SOLARIS_ICON_CATALOG_DATA,
  SOLARIS_ICON_CHECK,
  SOLARIS_ICON_RENDER_DATA,
  SOLARIS_ICON_X,
} from '@educarehq/solaris-ui/icons';
import type {
  SolarisIconRenderArtwork,
  SolarisIconRenderConcept,
  SolarisIconRenderConceptAvailability,
  SolarisIconRenderNode,
  SolarisIconRenderNodeSemantics,
  SolarisIconRenderNodeTag,
  SolarisIconRenderSemanticsProvenance,
} from '@educarehq/solaris-ui/icons';

describe('secondary icon entrypoint surface', () => {
  it('should expose the per-concept sample exports', () => {
    expect(SOLARIS_ICON_CHECK.name).toBe('check');
    expect(SOLARIS_ICON_CHECK.artworks['outline']).toBeDefined();
    expect(SOLARIS_ICON_X.name).toBe('x');
    expect(SOLARIS_ICON_X.artworks['outline']).toBeDefined();
    expect('SOLARIS_ICON_CHECK' in SecondaryEntryPoint).toBe(true);
    expect('SOLARIS_ICON_X' in SecondaryEntryPoint).toBe(true);
  });

  it('should expose the preset collections', () => {
    expect(Array.isArray(SOLARIS_ALERT_ICONS)).toBe(true);
    expect(SOLARIS_ALERT_ICONS.length).toBeGreaterThan(0);
    for (const concept of SOLARIS_ALERT_ICONS) {
      expect(typeof concept.name).toBe('string');
      expect(concept.availability['outline']).toBe('dedicated');
      expect(concept.artworks['outline']).toBeDefined();
    }
    expect('SOLARIS_ALERT_ICONS' in SecondaryEntryPoint).toBe(true);
    expect('SOLARIS_TABLE_ICONS' in SecondaryEntryPoint).toBe(true);
  });

  it('should expose the full icon collection', () => {
    expect(Array.isArray(SOLARIS_FULL_ICON_SET)).toBe(true);
    expect(SOLARIS_FULL_ICON_SET.length).toBeGreaterThan(200);
    const names = new Set(SOLARIS_FULL_ICON_SET.map((concept) => concept.name));
    expect(names.has('check')).toBe(true);
    expect(names.has('x')).toBe(true);
    expect(names.size).toBe(SOLARIS_FULL_ICON_SET.length);
    expect('SOLARIS_FULL_ICON_SET' in SecondaryEntryPoint).toBe(true);
  });

  it('should keep the resolution catalog aligned with the full collection', () => {
    expect(new Set(SOLARIS_ICON_CATALOG_DATA)).toEqual(
      new Set(SOLARIS_FULL_ICON_SET.map((concept) => concept.name)),
    );
  });

  it('should expose the catalog data', () => {
    expect(Array.isArray(SOLARIS_ICON_CATALOG_DATA)).toBe(true);
    expect(SOLARIS_ICON_CATALOG_DATA.length).toBeGreaterThan(200);
    expect(SOLARIS_ICON_CATALOG_DATA).toContain('check');
    expect(SOLARIS_ICON_CATALOG_DATA).toContain('bookmark');
    for (const name of SOLARIS_ICON_CATALOG_DATA) {
      expect(name).toMatch(/^[a-z0-9-]+$/);
    }
    expect(new Set(SOLARIS_ICON_CATALOG_DATA).size).toBe(
      SOLARIS_ICON_CATALOG_DATA.length,
    );
    expect('SOLARIS_ICON_CATALOG_DATA' in SecondaryEntryPoint).toBe(true);
  });

  it('should expose the render data keyed by concept name', () => {
    expect(SOLARIS_ICON_RENDER_DATA['check']?.name).toBe('check');
    expect(
      SOLARIS_ICON_RENDER_DATA['check']?.artworks['outline']?.viewBox,
    ).toBe('0 0 24 24');
    expect(Object.keys(SOLARIS_ICON_RENDER_DATA).length).toBeGreaterThan(200);
    expect('SOLARIS_ICON_RENDER_DATA' in SecondaryEntryPoint).toBe(true);
  });

  it('should expose the render type contracts', () => {
    const concept: SolarisIconRenderConcept = SOLARIS_ICON_CHECK;
    const availability: SolarisIconRenderConceptAvailability =
      concept.availability;
    const artwork: SolarisIconRenderArtwork = concept.artworks['outline'];
    const node: SolarisIconRenderNode = artwork
      .nodes[0] as SolarisIconRenderNode;
    const tag: SolarisIconRenderNodeTag = node.tag;
    const semantics: SolarisIconRenderNodeSemantics = node.semantics ?? {
      role: 'primary',
    };
    const provenance: SolarisIconRenderSemanticsProvenance =
      artwork.semanticsProvenance;

    expect(availability['outline']).toBe('dedicated');
    expect(typeof artwork.viewBox).toBe('string');
    expect(typeof tag).toBe('string');
    expect(semantics.role).toBe('primary');
    expect(typeof provenance).toBe('string');
  });
});
