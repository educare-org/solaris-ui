import { describe, expect, it } from 'vitest';

import {
  DEFAULT_SOLARIS_TABLE_APPEARANCE,
  DEFAULT_SOLARIS_TABLE_EXPAND_MODE,
  DEFAULT_SOLARIS_TABLE_LAYOUT,
  DEFAULT_SOLARIS_TABLE_RESPONSIVE,
  DEFAULT_SOLARIS_TABLE_SELECTION_MODE,
  DEFAULT_SOLARIS_TABLE_STRIPED_MODE,
  normalizeOptionalString,
  normalizeTableAppearance,
  normalizeTableExpandMode,
  normalizeTableIconPosition,
  normalizeTableLayout,
  normalizeTableResponsive,
  normalizeTableSelectionMode,
  normalizeTableStripedMode,
} from '../model/table.defaults';

describe('table defaults fallbacks', () => {
  it('falls back for unknown values', () => {
    expect(normalizeTableAppearance('nope')).toBe(
      DEFAULT_SOLARIS_TABLE_APPEARANCE,
    );
    expect(normalizeTableStripedMode('nope')).toBe(
      DEFAULT_SOLARIS_TABLE_STRIPED_MODE,
    );
    expect(normalizeTableLayout('nope')).toBe(DEFAULT_SOLARIS_TABLE_LAYOUT);
    expect(normalizeTableResponsive('nope')).toBe(
      DEFAULT_SOLARIS_TABLE_RESPONSIVE,
    );
    expect(normalizeTableExpandMode('nope')).toBe(
      DEFAULT_SOLARIS_TABLE_EXPAND_MODE,
    );
    expect(normalizeTableSelectionMode('nope')).toBe(
      DEFAULT_SOLARIS_TABLE_SELECTION_MODE,
    );
  });

  it('accepts known values', () => {
    expect(normalizeTableAppearance('surface')).toBe('surface');
    expect(normalizeTableIconPosition('end')).toBe('end');
  });

  it('normalizes blank strings to null', () => {
    expect(normalizeOptionalString('   ')).toBeNull();
  });
});
