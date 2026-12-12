import { describe, expect, it } from 'vitest';

import type { SolarisIconVariantAvailability } from '../../model/solaris-icon-variant.types';
import {
  isKnownConceptName,
  resolveIconVariant,
  resolveRegisteredIcon,
} from '../icon-resolution';
import { SolarisIconRenderRegistry } from '../icon-registry';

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
    expect(registry.get('check')).toBe(valid);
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
});
