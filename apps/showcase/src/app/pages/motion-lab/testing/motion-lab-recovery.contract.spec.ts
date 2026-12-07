import {
  clampCurveCoordinate,
  cubicBezierCss,
  parseCssDuration,
  updateCurveCoordinate,
} from '../functions/motion-lab-curves';
import {
  MOTION_LAB_BRAND_DURATION,
  MOTION_LAB_EASINGS,
  MOTION_LAB_NAVIGATION,
  MOTION_LAB_ORBITAL_CODE,
  MOTION_LAB_ORBITAL_SIZES,
  MOTION_LAB_PROFILES,
  MOTION_LAB_SPEEDS,
  MOTION_LAB_STAGGER_STEPS,
} from '../model/motion-lab.data';
import { MOTION_LAB_TRANSLATIONS } from '../translation';

function flattenKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) {
    return [prefix];
  }
  return Object.entries(value as Record<string, unknown>).flatMap(
    ([key, child]) => {
      const path = prefix === '' ? key : `${prefix}.${key}`;
      if (Array.isArray(child)) {
        return child.flatMap((item, index) =>
          flattenKeys(item, `${path}.${index}`),
        );
      }
      return flattenKeys(child, path);
    },
  );
}

function valueAt(value: unknown, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>(
      (current, segment) =>
        typeof current === 'object' && current !== null
          ? (current as Record<string, unknown>)[segment]
          : undefined,
      value,
    );
}

describe('Motion Lab 04R-C behavioral contracts', () => {
  it('[04RC-EXP-03] defines the approved one-study navigation order without duplicates', () => {
    expect(MOTION_LAB_NAVIGATION.map((item) => item.id)).toEqual([
      'profiles',
      'easing',
      'interactions',
      'presence',
      'spatial',
      'brand',
    ]);
    expect(new Set(MOTION_LAB_NAVIGATION.map((item) => item.id)).size).toBe(6);
  });

  it('[04RC-EAS-02] clamps X to CSS timing bounds while preserving bounded Y undershoot and overshoot', () => {
    expect(clampCurveCoordinate(0, -4)).toBe(0);
    expect(clampCurveCoordinate(2, 4)).toBe(1);
    expect(clampCurveCoordinate(1, -0.25)).toBe(-0.25);
    expect(clampCurveCoordinate(3, 1.25)).toBe(1.25);
    expect(clampCurveCoordinate(1, -4)).toBe(-0.5);
    expect(clampCurveCoordinate(3, 4)).toBe(1.5);
  });

  it('[04RC-EAS-03] creates a local Custom curve without mutating a production preset', () => {
    const fluid = MOTION_LAB_EASINGS.find((easing) => easing.name === 'fluid');
    expect(fluid).toBeTruthy();
    const preset = fluid?.curve ?? [0.16, 1, 0.3, 1];
    const withUndershoot = updateCurveCoordinate(preset, 1, -0.25);
    const custom = updateCurveCoordinate(withUndershoot, 3, 1.25);

    expect(preset).toEqual([0.16, 1, 0.3, 1]);
    expect(custom).toEqual([0.16, -0.25, 0.3, 1.25]);
    expect(cubicBezierCss(custom)).toBe('cubic-bezier(0.16, -0.25, 0.3, 1.25)');
  });

  it('[04RC-PRO-04] keeps profile, speed and stagger choices isolated and deterministic', () => {
    expect(MOTION_LAB_PROFILES).toEqual([
      'off',
      'subtle',
      'standard',
      'expressive',
    ]);
    expect(MOTION_LAB_SPEEDS).toEqual([0.25, 0.5, 1]);
    expect(MOTION_LAB_STAGGER_STEPS).toEqual([0, 40, 80]);
    expect(MOTION_LAB_STAGGER_STEPS.map((step) => step * 5)).toEqual([
      0, 200, 400,
    ]);
  });

  it('[04RC-ORB-02] freezes the institutional Orbital timing, easing and supported sizes', () => {
    expect(MOTION_LAB_BRAND_DURATION).toBe(680);
    expect(MOTION_LAB_ORBITAL_SIZES).toEqual([16, 24, 32, 48, 96, 160]);
    expect(MOTION_LAB_ORBITAL_CODE).toContain(
      'solaris-motion-orbital-rotation',
    );
    expect(MOTION_LAB_ORBITAL_CODE).toContain(
      'var(--solaris-motion-duration-expressive)',
    );
    expect(MOTION_LAB_ORBITAL_CODE).toContain(
      'var(--solaris-motion-easing-fluid) 1 both',
    );
    expect(parseCssDuration('0.68s')).toBe(MOTION_LAB_BRAND_DURATION);
  });

  it('[04RC-I18N-02] gives every study and interactive contract the same translated keys in three locales', () => {
    const reference = flattenKeys(MOTION_LAB_TRANSLATIONS['en-US']).sort();
    for (const locale of ['pt-BR', 'es-419'] as const) {
      expect(flattenKeys(MOTION_LAB_TRANSLATIONS[locale]).sort()).toEqual(
        reference,
      );
    }

    for (const item of MOTION_LAB_NAVIGATION) {
      for (const locale of ['en-US', 'pt-BR', 'es-419'] as const) {
        const label = valueAt(
          MOTION_LAB_TRANSLATIONS[locale],
          `motion-lab.${item.labelKey.replace(/^motion-lab\./, '')}`,
        );
        expect(label).toEqual(expect.any(String));
        expect(String(label).trim()).not.toBe('');
      }
    }
  });
});
