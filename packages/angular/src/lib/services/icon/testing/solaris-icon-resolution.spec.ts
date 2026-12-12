import { describe, expect, it } from 'vitest';

import {
  resolveSolarisIconVariant,
  resolveSolarisRegisteredIcon,
} from '../service/solaris-icon-resolution';

describe('solaris icon resolution (Angular adapter)', () => {
  it('resolves dedicated variants without fallback', () => {
    const resolution = resolveSolarisIconVariant(
      { outline: 'dedicated', solid: 'absent', duotone: 'dedicated' },
      'duotone',
    );
    expect(resolution).toMatchObject({
      requested: 'duotone',
      resolved: 'duotone',
      fallback: false,
      available: true,
    });
  });

  it('falls back to outline by default and to unavailability in strict mode', () => {
    const availability = {
      outline: 'dedicated',
      solid: 'absent',
      duotone: 'absent',
    } as const;
    expect(resolveSolarisIconVariant(availability, 'solid')).toMatchObject({
      requested: 'solid',
      resolved: 'outline',
      fallback: true,
    });
    expect(
      resolveSolarisIconVariant(availability, 'solid', { strict: true }),
    ).toMatchObject({ resolved: null, available: false });
  });

  it('distinguishes unknown, unregistered, and unavailable variants', () => {
    const knownNames = new Set(['check', 'search']);
    const availabilityByName = new Map([
      [
        'search',
        {
          outline: 'dedicated',
          solid: 'absent',
          duotone: 'dedicated',
        } as const,
      ],
    ]);
    expect(
      resolveSolarisRegisteredIcon({
        knownNames,
        availabilityByName,
        name: 'nope!!',
        requested: 'solid',
      }).reason,
    ).toBe('unknown-concept');
    expect(
      resolveSolarisRegisteredIcon({
        knownNames,
        availabilityByName,
        name: 'check',
        requested: 'outline',
      }).reason,
    ).toBe('unregistered-concept');
    expect(
      resolveSolarisRegisteredIcon({
        knownNames,
        availabilityByName,
        name: 'search',
        requested: 'solid',
      }).reason,
    ).toBe('fallback-outline');
  });

  it('resolves registered custom concepts outside the catalog', () => {
    const knownNames = new Set(['check', 'search']);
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
      resolveSolarisRegisteredIcon({
        knownNames,
        availabilityByName,
        name: 'custom-star',
        requested: 'outline',
      }).reason,
    ).toBe('dedicated');
    expect(
      resolveSolarisRegisteredIcon({
        knownNames,
        availabilityByName,
        name: 'custom-star',
        requested: 'solid',
      }).reason,
    ).toBe('fallback-outline');
  });
});
