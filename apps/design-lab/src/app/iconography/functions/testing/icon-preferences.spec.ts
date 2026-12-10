import { describe, expect, it } from 'vitest';

import type { IconographyPreferences } from '../../model/icon-candidate.model';
import {
  DEFAULT_ICONOGRAPHY_PREFERENCES,
  restoreIconographyPreferences,
  serializeIconographyPreferences,
} from '../icon-preferences';

describe('iconography preferences', () => {
  it('restores defaults without stored input', () => {
    expect(restoreIconographyPreferences(null)).toEqual(
      DEFAULT_ICONOGRAPHY_PREFERENCES,
    );
    expect(
      restoreIconographyPreferences(DEFAULT_ICONOGRAPHY_PREFERENCES as never),
    ).toEqual(DEFAULT_ICONOGRAPHY_PREFERENCES);
  });

  it('rejects corrupt or versioned payloads', () => {
    expect(restoreIconographyPreferences('not json')).toEqual(
      DEFAULT_ICONOGRAPHY_PREFERENCES,
    );
    expect(
      restoreIconographyPreferences(JSON.stringify({ version: 2 })),
    ).toEqual(DEFAULT_ICONOGRAPHY_PREFERENCES);
  });

  it('accepts a complete stored snapshot', () => {
    const stored: IconographyPreferences = {
      version: 1,
      size: 32,
      strokeWidth: 2,
      duotoneMode: 'bicolor',
      secondaryColor: '#7848d6',
      secondaryOpacity: 0.3,
      showGrid: true,
    };
    expect(restoreIconographyPreferences(JSON.stringify(stored))).toEqual(
      stored,
    );
    expect(
      restoreIconographyPreferences(serializeIconographyPreferences(stored)),
    ).toEqual(stored);
  });

  it('falls back per field for partial or invalid snapshots', () => {
    expect(
      restoreIconographyPreferences(
        JSON.stringify({
          version: 1,
          size: 99,
          strokeWidth: 'wide',
          duotoneMode: 'rainbow',
          secondaryColor: 'cobalt',
          secondaryOpacity: 0.9,
          showGrid: 'yes',
        }),
      ),
    ).toEqual(DEFAULT_ICONOGRAPHY_PREFERENCES);
  });
});
