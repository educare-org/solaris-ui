import { describe, expect, it } from 'vitest';

import type { SolarisIconVariantAvailability } from '../../model/solaris-icon-variant.types';
import {
  isKnownConceptName,
  resolveIconVariant,
  resolveRegisteredIcon,
} from '../icon-resolution';
import {
  isPreparedRenderConcept,
  prepareRenderConcept,
  SolarisIconRenderRegistry,
} from '../icon-registry';

const SEARCH_AVAILABILITY: SolarisIconVariantAvailability = {
  outline: 'dedicated',
  solid: 'absent',
  duotone: 'dedicated',
};

function registeredInput(
  overrides: Partial<Parameters<typeof resolveRegisteredIcon>[0]> = {},
): Parameters<typeof resolveRegisteredIcon>[0] {
  return {
    knownNames: new Set(['check', 'search']),
    availabilityByName: new Map([['search', SEARCH_AVAILABILITY]]),
    name: 'search',
    requested: 'duotone',
    ...overrides,
  };
}

describe('canonical icon runtime', () => {
  it('resolves dedicated variants without fallback', () => {
    expect(resolveIconVariant(SEARCH_AVAILABILITY, 'duotone')).toMatchObject({
      requested: 'duotone',
      resolved: 'duotone',
      provenance: 'dedicated',
      fallback: false,
      available: true,
      reason: 'dedicated',
    });
  });

  it('falls back to outline by default and to unavailability in strict mode', () => {
    const availability = {
      outline: 'dedicated',
      solid: 'absent',
      duotone: 'absent',
    } as const;
    expect(resolveIconVariant(availability, 'solid')).toMatchObject({
      requested: 'solid',
      resolved: 'outline',
      fallback: true,
      reason: 'fallback-outline',
    });
    expect(
      resolveIconVariant(availability, 'solid', { strict: true }),
    ).toMatchObject({ resolved: null, available: false });
  });

  it('distinguishes unknown, unregistered, and unavailable variants', () => {
    expect(
      resolveRegisteredIcon(
        registeredInput({ name: 'nope!!', requested: 'solid' }),
      ).reason,
    ).toBe('unknown-concept');
    expect(
      resolveRegisteredIcon(
        registeredInput({ name: 'check', requested: 'outline' }),
      ).reason,
    ).toBe('unregistered-concept');
    expect(
      resolveRegisteredIcon(registeredInput({ requested: 'solid' })).reason,
    ).toBe('fallback-outline');
  });

  it('emits diagnostics per call without global state', () => {
    const events: string[] = [];
    resolveRegisteredIcon(
      registeredInput({
        requested: 'solid',
        onDiagnostic: (event) => {
          events.push(event.code);
        },
      }),
    );
    expect(events).toEqual(['solaris.icon.variant-fallback']);
  });

  it('emits strict-unavailable diagnostics for registered concepts', () => {
    const events: string[] = [];
    const resolution = resolveRegisteredIcon(
      registeredInput({
        requested: 'solid',
        options: { strict: true },
        onDiagnostic: (event) => {
          events.push(event.code);
        },
      }),
    );
    expect(resolution.reason).toBe('strict-unavailable');
    expect(events).toEqual(['solaris.icon.variant-unavailable']);
  });

  it('registers initial concepts through the constructor', () => {
    const valid = {
      name: 'check',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      } as const,
      artworks: {
        outline: {
          viewBox: '0 0 24 24',
          root: {},
          semanticsProvenance: 'legacy-unconfirmed',
          nodes: [],
        },
      },
    };
    const registry = new SolarisIconRenderRegistry<typeof valid>([
      valid,
      { ...valid, name: 'evil<script>' },
    ]);
    expect(registry.has('check')).toBe(true);
    expect(registry.has('evil<script>')).toBe(false);
    expect(registry.size).toBe(1);
  });

  it('rejects availability values outside dedicated or absent', () => {
    const registry = new SolarisIconRenderRegistry<{
      name: string;
      availability: SolarisIconVariantAvailability;
      artworks: { outline: object };
    }>();
    const solid = {
      name: 'solid-weird',
      availability: {
        outline: 'dedicated',
        solid: 'weird',
        duotone: 'absent',
      } as unknown as SolarisIconVariantAvailability,
      artworks: { outline: {} },
    };
    const duotone = {
      ...solid,
      name: 'duotone-weird',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'weird',
      } as unknown as SolarisIconVariantAvailability,
    };
    expect(registry.register(solid)).toBe(false);
    expect(registry.register(duotone)).toBe(false);
    expect(registry.size).toBe(0);
  });

  it('resolves registered custom concepts outside the catalog', () => {
    const availabilityByName = new Map([
      [
        'custom-star',
        {
          outline: 'dedicated',
          solid: 'absent',
          duotone: 'absent',
        } as const,
      ],
    ]);
    expect(
      resolveRegisteredIcon({
        knownNames: new Set(['check', 'search']),
        availabilityByName,
        name: 'custom-star',
        requested: 'outline',
      }).reason,
    ).toBe('dedicated');
    expect(
      resolveRegisteredIcon({
        knownNames: new Set(['check', 'search']),
        availabilityByName,
        name: 'custom-star',
        requested: 'solid',
      }).reason,
    ).toBe('fallback-outline');
  });

  it('validates concept names without catalog membership', () => {
    expect(isKnownConceptName('check', new Set(['check']))).toBe(true);
    expect(isKnownConceptName('nope!!', new Set(['nope!!']))).toBe(false);
    expect(isKnownConceptName('check', new Set())).toBe(false);
  });

  it('registers only valid render concepts without overwriting', () => {
    const registry = new SolarisIconRenderRegistry<{
      name: string;
      availability: SolarisIconVariantAvailability;
      artworks: { outline: object };
    }>();
    const valid = {
      name: 'check',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      } as const,
      artworks: {
        outline: {
          viewBox: '0 0 24 24',
          root: {},
          semanticsProvenance: 'legacy-unconfirmed',
          nodes: [],
        },
      },
    };
    expect(registry.register(valid)).toBe(true);
    expect(registry.register(valid)).toBe(false);
    expect(registry.has('check')).toBe(true);
    expect(registry.get('check')).toEqual(valid);
    expect(registry.names()).toEqual(['check']);
    expect(registry.register({ ...valid, name: 'evil<script>' })).toBe(false);
    expect(
      registry.register({
        name: 'broken',
        availability: {
          outline: 'dedicated',
          solid: 'absent',
          duotone: 'absent',
        },
        artworks: {},
      } as unknown as Parameters<typeof registry.register>[0]),
    ).toBe(false);
  });

  it('freezes registered concepts against external mutation', () => {
    const registry = new SolarisIconRenderRegistry<{
      name: string;
      availability: SolarisIconVariantAvailability;
      artworks: { outline: { nodes: object[] } };
    }>();
    const concept = {
      name: 'check',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      } as const,
      artworks: { outline: { nodes: [] as object[] } },
    };
    expect(registry.register(concept)).toBe(true);
    const stored = registry.get('check');
    expect(Object.isFrozen(stored)).toBe(true);
    expect(Object.isFrozen(stored?.artworks['outline'])).toBe(true);
  });

  it('never freezes caller-owned objects passed to the registry', () => {
    const registry = new SolarisIconRenderRegistry<{
      name: string;
      availability: SolarisIconVariantAvailability;
      artworks: { outline: { nodes: object[] } };
    }>();
    const concept = {
      name: 'check',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      } as const,
      artworks: { outline: { nodes: [] as object[] } },
    };
    expect(registry.register(concept)).toBe(true);
    expect(Object.isFrozen(concept)).toBe(false);
    expect(Object.isFrozen(concept.artworks)).toBe(false);
    expect(registry.get('check')).toEqual(concept);
    expect(registry.get('check')).not.toBe(concept);
  });

  it('isolates stored definitions from later external mutation', () => {
    const registry = new SolarisIconRenderRegistry<{
      name: string;
      availability: SolarisIconVariantAvailability;
      artworks: { outline: { nodes: Array<{ tag: string }> } };
    }>();
    const concept = {
      name: 'check',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      } as const,
      artworks: { outline: { nodes: [{ tag: 'path' }] } },
    };
    expect(registry.register(concept)).toBe(true);
    concept.artworks.outline.nodes.push({ tag: 'circle' });
    concept.name = 'mutated';
    expect(registry.get('check')?.artworks['outline']?.nodes).toEqual([
      { tag: 'path' },
    ]);
    expect(registry.has('mutated')).toBe(false);
  });

  it('deeply freezes partially frozen inputs without touching the original', () => {
    const registry = new SolarisIconRenderRegistry<{
      name: string;
      availability: SolarisIconVariantAvailability;
      artworks: { outline: { nodes: object[] } };
    }>();
    const nodes: object[] = [];
    const concept = Object.freeze({
      name: 'check',
      availability: Object.freeze({
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      }) as unknown as SolarisIconVariantAvailability,
      artworks: { outline: { nodes } },
    });
    expect(registry.register(concept)).toBe(true);
    const stored = registry.get('check');
    expect(Object.isFrozen(stored)).toBe(true);
    expect(Object.isFrozen(stored?.artworks)).toBe(true);
    expect(Object.isFrozen(stored?.artworks['outline'])).toBe(true);
    expect(Object.isFrozen(nodes)).toBe(false);
  });

  it('rejects availability and artwork mismatches across variants', () => {
    const registry = new SolarisIconRenderRegistry<{
      name: string;
      availability: SolarisIconVariantAvailability;
      artworks: { outline: object; solid?: object; duotone?: object };
    }>();
    const outline = { viewBox: '0 0 24 24', root: {}, nodes: [] };
    const base = {
      name: 'check',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      } as const,
      artworks: { outline },
    };
    expect(
      registry.register({
        ...base,
        availability: { ...base.availability, solid: 'dedicated' },
      }),
    ).toBe(false);
    expect(
      registry.register({
        ...base,
        name: 'extra-solid',
        artworks: { outline, solid: outline },
      }),
    ).toBe(false);
    expect(
      registry.register({
        ...base,
        availability: { ...base.availability, duotone: 'dedicated' },
      }),
    ).toBe(false);
    expect(
      registry.register({
        ...base,
        name: 'extra-duotone',
        artworks: { outline, duotone: outline },
      }),
    ).toBe(false);
    expect(
      registry.register({
        ...base,
        name: 'no-outline',
        availability: {
          outline: 'absent',
          solid: 'absent',
          duotone: 'absent',
        } as unknown as SolarisIconVariantAvailability,
      }),
    ).toBe(false);
    expect(registry.has('check')).toBe(false);
  });

  it('shares prepared definitions without defensive copies', () => {
    const first = prepareRenderConcept({
      name: 'check',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      } as const,
      artworks: { outline: { nodes: [] as object[] } },
    });
    expect(isPreparedRenderConcept(first)).toBe(true);
    expect(prepareRenderConcept(first)).toBe(first);
    expect(isPreparedRenderConcept({})).toBe(false);

    const registry = new SolarisIconRenderRegistry<typeof first>();
    expect(registry.register(first)).toBe(true);
    expect(registry.get('check')).toBe(first);
  });

  it('keeps first-wins across prepared and unprepared duplicates', () => {
    const registry = new SolarisIconRenderRegistry<{
      name: string;
      availability: SolarisIconVariantAvailability;
      artworks: { outline: { nodes: object[] } };
    }>();
    const first = prepareRenderConcept({
      name: 'check',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      } as const,
      artworks: { outline: { nodes: [{ tag: 'path' }] } },
    });
    expect(registry.register(first)).toBe(true);
    expect(
      registry.register({
        name: 'check',
        availability: {
          outline: 'dedicated',
          solid: 'absent',
          duotone: 'absent',
        } as const,
        artworks: { outline: { nodes: [] as object[] } },
      }),
    ).toBe(false);
    expect(registry.get('check')).toBe(first);
  });

  it('rejects uncloneable definitions without throwing', () => {
    const registry = new SolarisIconRenderRegistry<{
      name: string;
      availability: SolarisIconVariantAvailability;
      artworks: { outline: { nodes: unknown[] } };
    }>();
    expect(
      registry.register({
        name: 'hostile',
        availability: {
          outline: 'dedicated',
          solid: 'absent',
          duotone: 'absent',
        } as const,
        artworks: { outline: { nodes: [() => undefined] } },
      }),
    ).toBe(false);
    expect(registry.has('hostile')).toBe(false);
  });
});
