import { describe, expect, it } from 'vitest';

import {
  clampPaginationPageIndex,
  interpolatePaginationText,
  normalizeOptionalString,
  normalizePaginationPageSizeOptions,
} from '../model/pagination.defaults';

describe('pagination defaults edge cases', () => {
  it('clamps non-finite page indexes to zero', () => {
    expect(clampPaginationPageIndex(Number.NaN, 10, 100)).toBe(0);
    expect(clampPaginationPageIndex(Number.POSITIVE_INFINITY, 10, 100)).toBe(0);
  });

  it('returns zero when total is not positive', () => {
    expect(clampPaginationPageIndex(5, 10, 0)).toBe(0);
    expect(clampPaginationPageIndex(5, 10, -3)).toBe(0);
  });

  it('normalizes a zero page size to one page', () => {
    expect(clampPaginationPageIndex(5, 0, 100)).toBe(5);
    expect(clampPaginationPageIndex(5, Number.NaN, 100)).toBe(5);
  });

  it('falls back to defaults for missing options', () => {
    const next = normalizePaginationPageSizeOptions(undefined, 10);
    expect(next).toContain(10);
    const fromEmpty = normalizePaginationPageSizeOptions([], 25);
    expect(fromEmpty).toContain(25);
  });

  it('filters out non-positive options', () => {
    expect(
      normalizePaginationPageSizeOptions([0, -5, Number.NaN, 10], 10),
    ).toEqual([10]);
  });

  it('normalizes blank strings to null', () => {
    expect(normalizeOptionalString(null)).toBeNull();
    expect(normalizeOptionalString('   ')).toBeNull();
    expect(normalizeOptionalString('  Label  ')).toBe('Label');
  });

  it('interpolates range templates', () => {
    expect(
      interpolatePaginationText('{{start}}–{{end}} of {{total}}', {
        start: 1,
        end: 10,
        total: 100,
      }),
    ).toBe('1–10 of 100');
  });
});
