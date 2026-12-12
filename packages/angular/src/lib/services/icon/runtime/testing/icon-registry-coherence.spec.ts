import { describe, expect, it } from 'vitest';

import type { SolarisIconVariantAvailability } from '../../model/solaris-icon-variant.types';
import { SolarisIconRenderRegistry } from '../icon-registry';

type TestConcept = {
  readonly name: string;
  readonly availability: SolarisIconVariantAvailability;
  readonly artworks: {
    readonly outline: object;
    readonly solid?: object;
    readonly duotone?: object;
  };
};

const OUTLINE_ONLY: SolarisIconVariantAvailability = {
  outline: 'dedicated',
  solid: 'absent',
  duotone: 'absent',
};

function outlineArtwork(): object {
  return { nodes: [] as object[] };
}

function validConcept(name: string): TestConcept {
  return {
    name,
    availability: { ...OUTLINE_ONLY },
    artworks: { outline: outlineArtwork() },
  };
}

function createRegistry(): SolarisIconRenderRegistry<TestConcept> {
  return new SolarisIconRenderRegistry<TestConcept>();
}

describe('icon registry coherence (availability x artwork)', () => {
  it('requires dedicated outline availability', () => {
    const registry = createRegistry();
    expect(
      registry.register({
        name: 'missing-outline',
        availability: {
          outline: 'absent',
          solid: 'absent',
          duotone: 'absent',
        } as unknown as SolarisIconVariantAvailability,
        artworks: { outline: outlineArtwork() },
      } as unknown as TestConcept),
    ).toBe(false);
    expect(registry.has('missing-outline')).toBe(false);
  });

  it('rejects concepts without outline artwork', () => {
    const registry = createRegistry();
    expect(
      registry.register({
        name: 'artworkless',
        availability: { ...OUTLINE_ONLY },
        artworks: {},
      } as unknown as TestConcept),
    ).toBe(false);
    expect(registry.has('artworkless')).toBe(false);
  });

  it('rejects solid dedicated availability without solid artwork', () => {
    const registry = createRegistry();
    expect(
      registry.register({
        name: 'solid-claim',
        availability: {
          outline: 'dedicated',
          solid: 'dedicated',
          duotone: 'absent',
        },
        artworks: { outline: outlineArtwork() },
      }),
    ).toBe(false);
    expect(registry.has('solid-claim')).toBe(false);
  });

  it('rejects solid artwork without solid dedicated availability', () => {
    const registry = createRegistry();
    expect(
      registry.register({
        name: 'solid-stray',
        availability: { ...OUTLINE_ONLY },
        artworks: { outline: outlineArtwork(), solid: outlineArtwork() },
      }),
    ).toBe(false);
    expect(registry.has('solid-stray')).toBe(false);
  });

  it('rejects duotone dedicated availability without duotone artwork', () => {
    const registry = createRegistry();
    expect(
      registry.register({
        name: 'duotone-claim',
        availability: {
          outline: 'dedicated',
          solid: 'absent',
          duotone: 'dedicated',
        },
        artworks: { outline: outlineArtwork() },
      }),
    ).toBe(false);
    expect(registry.has('duotone-claim')).toBe(false);
  });

  it('rejects duotone artwork without duotone dedicated availability', () => {
    const registry = createRegistry();
    expect(
      registry.register({
        name: 'duotone-stray',
        availability: { ...OUTLINE_ONLY },
        artworks: { outline: outlineArtwork(), duotone: outlineArtwork() },
      }),
    ).toBe(false);
    expect(registry.has('duotone-stray')).toBe(false);
  });

  it('accepts coherent dedicated solid and duotone artwork', () => {
    const registry = createRegistry();
    expect(
      registry.register({
        name: 'heart',
        availability: {
          outline: 'dedicated',
          solid: 'dedicated',
          duotone: 'dedicated',
        },
        artworks: {
          outline: outlineArtwork(),
          solid: outlineArtwork(),
          duotone: outlineArtwork(),
        },
      }),
    ).toBe(true);
    expect(registry.has('heart')).toBe(true);
  });

  it('keeps the first registration without overwriting', () => {
    const registry = createRegistry();
    const first = validConcept('check');
    expect(registry.register(first)).toBe(true);
    expect(registry.register(validConcept('check'))).toBe(false);
    expect(registry.get('check')).toEqual(first);
    expect(registry.get('check')).not.toBe(first);
    expect(Object.isFrozen(first)).toBe(false);
    expect(Object.isFrozen(registry.get('check'))).toBe(true);
    expect(registry.size).toBe(1);
  });

  it('preserves custom concepts outside the official catalog', () => {
    const registry = createRegistry();
    expect(registry.register(validConcept('custom-star'))).toBe(true);
    expect(registry.has('custom-star')).toBe(true);
    expect(registry.names()).toEqual(['custom-star']);
  });

  it('freezes registered concepts against external mutation', () => {
    const registry = createRegistry();
    const concept = validConcept('check');
    expect(registry.register(concept)).toBe(true);
    const stored = registry.get('check');
    expect(stored).toBeDefined();
    expect(Object.isFrozen(stored)).toBe(true);
    expect(Object.isFrozen(stored?.availability)).toBe(true);
    expect(Object.isFrozen(stored?.artworks)).toBe(true);
    expect(Object.isFrozen(stored?.artworks['outline'])).toBe(true);
  });

  it('rejects invalid concept names', () => {
    const registry = createRegistry();
    for (const name of [
      '',
      'UPPER',
      'has space',
      'snake_case',
      'evil<script>',
      'check!',
    ]) {
      expect(registry.register({ ...validConcept('check'), name })).toBe(false);
    }
    expect(registry.size).toBe(0);
  });
});
