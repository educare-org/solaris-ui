import { describe, expect, it } from 'vitest';

import {
  buildCountries,
  flagEmojiFallback,
  getCountryFlag,
} from '../model/country';

describe('phone-field country branches', () => {
  it('falls back to emoji flags for unknown codes', () => {
    expect(flagEmojiFallback('br')).toBe('🇧🇷');
    expect(getCountryFlag('XX' as never)).toBe('🇽🇽');
  });

  it('resolves svg flags for known countries', () => {
    expect(getCountryFlag('BR')).toContain('<svg');
    expect(getCountryFlag('US')).toContain('<svg');
  });

  it('builds sorted country lists', () => {
    const countries = buildCountries('en-US');
    expect(countries.length).toBeGreaterThan(200);
    expect(countries[0].callingCode.length).toBeGreaterThan(0);
    const names = countries.map((country) => country.name);
    expect([...names].sort((a, b) => a.localeCompare(b, 'en-US'))).toEqual(
      names,
    );
  });

  it('builds lists for other locales', () => {
    const countries = buildCountries('pt-BR');
    expect(countries.length).toBeGreaterThan(200);
    expect(
      countries.find((country) => country.code === 'BR')?.name,
    ).toBeTruthy();
  });
});
