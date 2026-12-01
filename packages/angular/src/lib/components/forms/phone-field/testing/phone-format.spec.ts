import { describe, expect, it } from 'vitest';

import {
  detectCountry,
  formatAsYouType,
  formatE164,
  getExampleNumberFor,
  getMaxNationalNumberLength,
  toE164,
  toValidE164,
} from '../model/phone-format';

describe('phone-format edge cases', () => {
  it('reports known max national lengths', () => {
    expect(getMaxNationalNumberLength('BR')).toBeGreaterThan(0);
  });

  it('returns an empty string for unparsable input', () => {
    expect(toE164('not-a-number')).toBe('');
    expect(toValidE164('not-a-number')).toBe('');
    expect(toValidE164('+55119999999999999')).toBe('');
  });

  it('returns the input when it cannot be formatted', () => {
    expect(formatE164('abc')).toBe('abc');
  });

  it('returns an empty example when none exists', () => {
    expect(getExampleNumberFor('AQ')).toBe('');
  });

  it('detects country and formats as you type', () => {
    expect(detectCountry('+5511987654321')).toBe('BR');
    expect(detectCountry('not-a-number')).toBeUndefined();
    expect(formatAsYouType('11987654321', 'BR')).toContain('98765');
  });
});
