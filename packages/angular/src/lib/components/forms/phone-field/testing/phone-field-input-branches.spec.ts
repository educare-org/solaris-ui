import { describe, expect, it } from 'vitest';

import {
  adjustRawForTrailingFormatDeletion,
  formatE164ForDisplay,
  formatInternationalDisplay,
  getPhoneLengthReason,
  mapCaretToFormatted,
  parseEditablePhoneInput,
} from '../functions/phone-field-input';

const ALLOWED = [
  { code: 'BR' as const, callingCode: '55' },
  { code: 'US' as const, callingCode: '1' },
];

describe('phone-field-input branches', () => {
  it('parses empty, plus-only and national inputs', () => {
    expect(parseEditablePhoneInput('', 'BR', ALLOWED).display).toBe('');
    expect(parseEditablePhoneInput('+', 'BR', ALLOWED).display).toBe('');
    const national = parseEditablePhoneInput('11999998888', 'BR', ALLOWED);
    expect(national.country).toBe('BR');
    expect(national.nationalDigits.length).toBeGreaterThan(0);
  });

  it('parses international numbers with detected countries', () => {
    const parsed = parseEditablePhoneInput('+5511999998888', 'US', ALLOWED);
    expect(parsed.country).toBe('BR');
    expect(parsed.e164).toContain('+55');
  });

  it('normalizes 00 prefixes and unknown country codes', () => {
    const zeroed = parseEditablePhoneInput('005511999998888', 'BR', ALLOWED);
    expect(zeroed.country).toBe('BR');
    const unknown = parseEditablePhoneInput('+999123', 'BR', ALLOWED);
    expect(unknown.display).toContain('+999123');
    const plusOnly = parseEditablePhoneInput('+', 'BR', ALLOWED);
    expect(plusOnly.nationalDigits).toBe('');
  });

  it('formats e164 values for display', () => {
    expect(formatE164ForDisplay('').display).toBe('');
    expect(formatE164ForDisplay('notaurl').display).toBe('notaurl');
    const formatted = formatE164ForDisplay('+5511999998888');
    expect(formatted.country).toBe('BR');
    expect(formatted.display).toContain('+55');
  });

  it('formats international display parts', () => {
    expect(formatInternationalDisplay('', '')).toBe('');
    expect(formatInternationalDisplay('55', '')).toBe('+55');
    expect(formatInternationalDisplay('55', '11 99999-8888')).toBe(
      '+55 11 99999-8888',
    );
  });

  it('adjusts raw values on trailing format deletion', () => {
    expect(adjustRawForTrailingFormatDeletion('+55 11', '+55 119')).toBe(
      '+55 11',
    );
    expect(adjustRawForTrailingFormatDeletion('abc', 'abc')).toBe('abc');
    expect(adjustRawForTrailingFormatDeletion('', '')).toBe('');
  });

  it('reports length reasons for invalid numbers', () => {
    expect(getPhoneLengthReason('', 'BR')).toBeUndefined();
    expect(getPhoneLengthReason('11', 'BR')).toBe('TOO_SHORT');
    expect(getPhoneLengthReason('+5511999998888', 'BR')).toBeUndefined();
  });

  it('maps carets between raw and formatted values', () => {
    expect(mapCaretToFormatted('abc', 3, '+55 11')).toBe(6);
    expect(mapCaretToFormatted('', 0, '')).toBe(0);
    expect(mapCaretToFormatted('12', 1, '+55 12')).toBeGreaterThan(0);
  });
});
