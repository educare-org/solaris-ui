import type {
  DuotoneMode,
  IconographyPreferences,
} from '../model/icon-candidate.model';

export const ICONOGRAPHY_PREFERENCES_KEY = 'solaris:design-lab:iconography:v1';

export const DEFAULT_ICONOGRAPHY_PREFERENCES: IconographyPreferences = {
  version: 1,
  size: 24,
  strokeWidth: 1.75,
  duotoneMode: 'mono',
  secondaryColor: '#2956de',
  secondaryOpacity: 0.2,
  showGrid: false,
};

export const ICON_PREVIEW_SIZES: readonly number[] = [12, 16, 20, 24, 32, 48];
export const OUTLINE_STROKE_OPTIONS: readonly number[] = [1.5, 1.75, 2];
export const SECONDARY_OPACITY_OPTIONS: readonly number[] = [
  0.1, 0.15, 0.2, 0.3, 0.4,
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDuotoneMode(value: unknown): value is DuotoneMode {
  return value === 'mono' || value === 'bicolor';
}

export function restoreIconographyPreferences(
  serialized: string | null,
): IconographyPreferences {
  const fallback = DEFAULT_ICONOGRAPHY_PREFERENCES;
  if (!serialized) return fallback;
  try {
    const stored: unknown = JSON.parse(serialized);
    if (!isRecord(stored) || stored['version'] !== 1) return fallback;
    const size =
      typeof stored['size'] === 'number' &&
      ICON_PREVIEW_SIZES.includes(stored['size'])
        ? stored['size']
        : fallback.size;
    const strokeWidth =
      typeof stored['strokeWidth'] === 'number' &&
      OUTLINE_STROKE_OPTIONS.includes(stored['strokeWidth'])
        ? stored['strokeWidth']
        : fallback.strokeWidth;
    const secondaryOpacity =
      typeof stored['secondaryOpacity'] === 'number' &&
      SECONDARY_OPACITY_OPTIONS.includes(stored['secondaryOpacity'])
        ? stored['secondaryOpacity']
        : fallback.secondaryOpacity;
    const secondaryColor =
      typeof stored['secondaryColor'] === 'string' &&
      /^#[0-9a-f]{6}$/i.test(stored['secondaryColor'])
        ? stored['secondaryColor']
        : fallback.secondaryColor;
    return {
      version: 1,
      size,
      strokeWidth,
      duotoneMode: isDuotoneMode(stored['duotoneMode'])
        ? stored['duotoneMode']
        : fallback.duotoneMode,
      secondaryColor,
      secondaryOpacity,
      showGrid:
        typeof stored['showGrid'] === 'boolean'
          ? stored['showGrid']
          : fallback.showGrid,
    };
  } catch {
    return fallback;
  }
}

export function serializeIconographyPreferences(
  preferences: IconographyPreferences,
): string {
  return JSON.stringify({ ...preferences, version: 1 });
}
