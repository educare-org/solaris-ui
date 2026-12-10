import { describe, expect, it } from 'vitest';

import {
  candidateStyles,
  contrastRatio,
  createExperimentalTokens,
  exportExperiment,
  measureContrast,
  resolveDarkAppearance,
  resolveToken,
  tokenCssValue,
  updateConfiguration,
} from '../foundations';
import {
  DEFAULT_CONFIGURATION,
  LAB_OPTIONS,
  type ExperimentalToken,
  type ExperimentalTokens,
  type LabConfiguration,
} from '../../model/lab.model';
import { EXPERIMENTAL_PRIMITIVES } from '../../model/primitive.tokens';

const optionKeys = Object.keys(LAB_OPTIONS) as (keyof typeof LAB_OPTIONS)[];
const contrastCases = LAB_OPTIONS.palette.flatMap((palette) =>
  LAB_OPTIONS.accent.flatMap((accent) =>
    [false, true].flatMap((dark) =>
      [false, true].map((highContrast) => ({
        palette,
        accent,
        dark,
        highContrast,
      })),
    ),
  ),
);

describe('foundation configuration', () => {
  it.each(optionKeys)(
    'accepts every declared %s option without mutating its input',
    (key) => {
      const original = Object.freeze({ ...DEFAULT_CONFIGURATION });

      for (const value of LAB_OPTIONS[key]) {
        const updated = updateConfiguration(original, key, value);

        expect(updated).toEqual({ ...DEFAULT_CONFIGURATION, [key]: value });
        expect(updated).not.toBe(original);
        expect(original).toEqual(DEFAULT_CONFIGURATION);
      }
    },
  );

  it.each(optionKeys)(
    'rejects unsupported %s values without replacing the configuration',
    (key) => {
      for (const value of ['', 'unsupported', 'DARK', ' dark ', '__proto__']) {
        expect(updateConfiguration(DEFAULT_CONFIGURATION, key, value)).toBe(
          DEFAULT_CONFIGURATION,
        );
      }
    },
  );

  it.each([
    ['light', false, false],
    ['light', true, false],
    ['dark', false, true],
    ['dark', true, true],
    ['system', false, false],
    ['system', true, true],
  ] as const)(
    'resolves %s with system dark=%s to dark=%s',
    (appearance, systemDark, expected) => {
      expect(
        resolveDarkAppearance(
          { ...DEFAULT_CONFIGURATION, appearance },
          systemDark,
        ),
      ).toBe(expected);
    },
  );
});

describe('experimental tokens', () => {
  it('uses typed, opaque sRGB colors and pixel dimensions in the primitive subset', () => {
    const tokens = Object.values(EXPERIMENTAL_PRIMITIVES);
    const colors = tokens.filter((token) => token.$type === 'color');
    const dimensions = tokens.filter((token) => token.$type === 'dimension');

    expect(colors.length).toBeGreaterThan(0);
    expect(dimensions.length).toBeGreaterThan(0);
    for (const token of colors) {
      expect(token.$value.colorSpace).toBe('srgb');
      expect(token.$value.alpha).toBe(1);
      expect(token.$value.components).toHaveLength(3);
      for (const channel of token.$value.components) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(1);
      }
      expect(tokenCssValue(token)).toMatch(/^#[0-9a-f]{6}$/);
    }
    for (const token of dimensions) {
      expect(token.$value.unit).toBe('px');
      expect(token.$value.value).toBeGreaterThanOrEqual(0);
      expect(tokenCssValue(token)).toBe(`${token.$value.value}px`);
    }
  });

  it.each([
    [
      {
        $type: 'color',
        $value: { colorSpace: 'srgb', components: [0, 0.5, 1], alpha: 1 },
      },
      '#0080ff',
    ],
    [{ $type: 'dimension', $value: { value: 0, unit: 'px' } }, '0px'],
    [{ $type: 'dimension', $value: { value: 28, unit: 'px' } }, '28px'],
    [
      { $type: 'fontFamily', $value: ['Instrument Sans', 'sans-serif'] },
      '"Instrument Sans", sans-serif',
    ],
    [{ $type: 'fontWeight', $value: 500 }, '500'],
    [{ $type: 'string', $value: 'none' }, 'none'],
    [{ $type: 'color', $value: '{semantic.action}' }, '{semantic.action}'],
  ] satisfies readonly (readonly [ExperimentalToken, string])[])(
    'serializes %j as %s',
    (token, css) => {
      expect(tokenCssValue(token)).toBe(css);
    },
  );

  it('resolves component aliases through semantic tokens into primitives', () => {
    const tokens = createExperimentalTokens(DEFAULT_CONFIGURATION, false);

    expect(tokens.component['button-bg']).toEqual({
      $type: 'color',
      $value: '{semantic.action}',
    });
    expect(tokens.semantic['action']).toEqual({
      $type: 'color',
      $value: '{primitive.ink}',
    });
    expect(resolveToken(tokens, 'component.button-bg')).toBe('#141414');
    expect(resolveToken(tokens, 'component.button-ink')).toBe('#ffffff');
    expect(resolveToken(tokens, 'component.button-radius')).toBe('4px');
    expect(resolveToken(tokens, 'semantic.font')).toBe(
      '"Instrument Sans", sans-serif',
    );
    expect(resolveToken(tokens, 'semantic.weight')).toBe('400');
  });

  it.each(['missing', 'unknown.ink', 'primitive.missing', 'semantic.missing'])(
    'reports unknown token %s',
    (path) => {
      expect(() =>
        resolveToken(
          createExperimentalTokens(DEFAULT_CONFIGURATION, false),
          path,
        ),
      ).toThrow(`Unknown experimental token: ${path}`);
    },
  );

  it('reports an unknown target reached through an alias', () => {
    const tokens: ExperimentalTokens = {
      primitive: {},
      semantic: { action: { $type: 'color', $value: '{primitive.missing}' } },
      component: { button: { $type: 'color', $value: '{semantic.action}' } },
    };

    expect(() => resolveToken(tokens, 'component.button')).toThrow(
      'Unknown experimental token: primitive.missing',
    );
  });

  const cyclicSemantics: readonly ExperimentalTokens['semantic'][] = [
    {
      first: { $type: 'color', $value: '{semantic.first}' },
    },
    {
      first: { $type: 'color', $value: '{semantic.second}' },
      second: { $type: 'color', $value: '{semantic.first}' },
    },
  ];

  it.each(cyclicSemantics)('rejects cyclic aliases %j', (semantic) => {
    expect(() =>
      resolveToken(
        { primitive: {}, semantic, component: {} },
        'semantic.first',
      ),
    ).toThrow('Circular experimental token: semantic.first');
  });

  it('keeps shared primitives unchanged when deriving different candidates', () => {
    const before = JSON.stringify(EXPERIMENTAL_PRIMITIVES);
    const first = createExperimentalTokens(DEFAULT_CONFIGURATION, false);
    const second = createExperimentalTokens(
      {
        ...DEFAULT_CONFIGURATION,
        palette: 'carbon',
        accent: 'iris',
        highContrast: true,
      },
      true,
    );

    expect(resolveToken(first, 'semantic.page')).toBe('#fafafa');
    expect(resolveToken(second, 'semantic.page')).toBe('#000000');
    expect(resolveToken(first, 'semantic.text')).toBe('#141414');
    expect(resolveToken(second, 'semantic.text')).toBe('#ffffff');
    expect(JSON.stringify(EXPERIMENTAL_PRIMITIVES)).toBe(before);
  });

  it.each([
    ['compact', '8px', '16px', '28px'],
    ['normal', '12px', '24px', '34px'],
    ['comfortable', '16px', '32px', '40px'],
  ] as const)(
    'derives %s density spacing and control height',
    (density, gap, padding, height) => {
      const tokens = createExperimentalTokens(
        { ...DEFAULT_CONFIGURATION, density },
        false,
      );

      expect(resolveToken(tokens, 'semantic.gap')).toBe(gap);
      expect(resolveToken(tokens, 'semantic.padding')).toBe(padding);
      expect(resolveToken(tokens, 'semantic.control-height')).toBe(height);
    },
  );

  it.each([
    ['compact', '14px'],
    ['standard', '14px'],
    ['reading', '16px'],
  ] as const)('derives the %s type scale', (typography, size) => {
    expect(
      resolveToken(
        createExperimentalTokens(
          { ...DEFAULT_CONFIGURATION, typography },
          false,
        ),
        'semantic.font-size',
      ),
    ).toBe(size);
  });

  it.each([
    ['none', '0px'],
    ['precise', '4px'],
    ['soft', '8px'],
  ] as const)('derives %s corner geometry', (radius, size) => {
    const tokens = createExperimentalTokens(
      { ...DEFAULT_CONFIGURATION, radius },
      false,
    );

    expect(resolveToken(tokens, 'semantic.radius')).toBe(size);
    expect(resolveToken(tokens, 'component.button-radius')).toBe(size);
  });

  it('derives typeface, weight, line height, borders and elevation from the candidate', () => {
    const tokens = createExperimentalTokens(
      {
        ...DEFAULT_CONFIGURATION,
        font: 'geist',
        weight: '500',
        border: 'defined',
        elevation: 'lifted',
      },
      false,
    );

    expect(resolveToken(tokens, 'semantic.font')).toBe(
      '"Geist Sans", sans-serif',
    );
    expect(resolveToken(tokens, 'semantic.weight')).toBe('500');
    expect(resolveToken(tokens, 'semantic.font-size')).toBe('14px');
    expect(resolveToken(tokens, 'semantic.line-height')).toBe('20px');
    expect(resolveToken(tokens, 'semantic.border-width')).toBe('2px');
    expect(resolveToken(tokens, 'semantic.focus-width')).toBe('2px');
    expect(resolveToken(tokens, 'semantic.shadow')).toBe(
      tokenCssValue(EXPERIMENTAL_PRIMITIVES['shadow-lifted']),
    );
  });

  it('keeps approved reference colors while foreground complements stay distinct', () => {
    const light = createExperimentalTokens(DEFAULT_CONFIGURATION, false);
    const dark = createExperimentalTokens(DEFAULT_CONFIGURATION, true);

    expect(resolveToken(light, 'semantic.warning')).toBe('#facc15');
    expect(resolveToken(dark, 'semantic.warning')).toBe('#f5bc3d');
    expect(resolveToken(light, 'semantic.success')).toBe('#19734a');
    expect(resolveToken(dark, 'semantic.success')).toBe('#4dd990');
    expect(resolveToken(light, 'semantic.danger')).toBe('#b92b37');
    expect(resolveToken(dark, 'semantic.danger')).toBe('#ff7885');
    for (const name of ['success', 'warning', 'danger'] as const) {
      expect(resolveToken(light, `semantic.${name}-ink`)).not.toBe(
        resolveToken(light, `semantic.${name}`),
      );
    }
    expect(resolveToken(light, 'semantic.on-warning')).toBe('#141414');
    expect(resolveToken(dark, 'semantic.on-warning')).toBe('#000000');
  });

  it('derives high-contrast accent complements from the same hue', () => {
    const light = createExperimentalTokens(
      { ...DEFAULT_CONFIGURATION, accent: 'cobalt', highContrast: true },
      false,
    );
    const dark = createExperimentalTokens(
      { ...DEFAULT_CONFIGURATION, accent: 'cobalt', highContrast: true },
      true,
    );

    expect(resolveToken(light, 'semantic.accent')).toBe('#1e40b8');
    expect(resolveToken(dark, 'semantic.accent')).toBe('#8fb0ff');
    const iris = createExperimentalTokens(
      { ...DEFAULT_CONFIGURATION, accent: 'iris', highContrast: true },
      false,
    );
    expect(resolveToken(iris, 'semantic.accent')).toBe('#5f36b4');
    const vermilionDark = createExperimentalTokens(
      { ...DEFAULT_CONFIGURATION, accent: 'vermilion', highContrast: true },
      true,
    );
    expect(resolveToken(vermilionDark, 'semantic.accent')).toBe('#ff925c');
  });

  it('forces strong boundaries and flat elevation in high contrast', () => {
    const normal = createExperimentalTokens(DEFAULT_CONFIGURATION, false);
    const highContrast = createExperimentalTokens(
      {
        ...DEFAULT_CONFIGURATION,
        highContrast: true,
        elevation: 'lifted',
      },
      false,
    );

    expect(resolveToken(normal, 'semantic.border-width')).toBe('1px');
    expect(resolveToken(highContrast, 'semantic.border-width')).toBe('2px');
    expect(resolveToken(highContrast, 'semantic.focus-width')).toBe('3px');
    expect(resolveToken(highContrast, 'semantic.shadow')).toBe('none');
  });

  it('emits resolved, lab-prefixed semantic and component CSS variables only', () => {
    const tokens = createExperimentalTokens(DEFAULT_CONFIGURATION, false);
    const styles = candidateStyles(tokens);

    expect(Object.keys(styles)).toHaveLength(
      Object.keys(tokens.semantic).length +
        Object.keys(tokens.component).length,
    );
    expect(styles['--solaris-lab-button-bg']).toBe('#141414');
    expect(styles['--solaris-lab-button-radius']).toBe('4px');
    expect(styles['--solaris-lab-field-bg']).toBe('#ffffff');
    for (const [name, value] of Object.entries(styles)) {
      expect(name).toMatch(/^--solaris-lab-/);
      expect(value).not.toMatch(/[{}]/);
    }
    expect(styles).not.toHaveProperty('--solaris-lab-white');
  });
});

describe('experimental export', () => {
  it.each([false, true])(
    'exports all choices and resolved system appearance dark=%s',
    (dark) => {
      const configuration: LabConfiguration = {
        appearance: 'system',
        highContrast: true,
        palette: 'carbon',
        accent: 'vermilion',
        typography: 'reading',
        font: 'geist',
        weight: '500',
        density: 'comfortable',
        radius: 'soft',
        border: 'defined',
        elevation: 'lifted',
      };
      const tokens = createExperimentalTokens(configuration, dark);
      const serialized = exportExperiment(configuration, tokens, dark, true);
      const exported = JSON.parse(serialized);

      expect(exported).toMatchObject({
        kind: 'solaris-foundations-experiment',
        status: 'candidate-not-a-public-preset',
        configuration,
        resolvedAppearance: dark ? 'dark' : 'light',
        tokens,
        instanceOverrides: {
          'button-bg': '{semantic.accent}',
          'button-ink': '{semantic.on-accent}',
          'button-radius': '{primitive.radius-8}',
        },
      });
      expect(exported.compatibility.dtcg).toContain('subset');
      expect(exported.compatibility.extensions).toContain(
        'not a DTCG document',
      );
      expect(exported.tokens.component['button-bg'].$value).toBe(
        '{semantic.action}',
      );
      expect(resolveToken(exported.tokens, 'semantic.font-size')).toBe('16px');
      expect(serialized).toContain('\n  "kind":');
    },
  );

  it('omits local overrides without changing inherited component aliases', () => {
    const tokens = createExperimentalTokens(DEFAULT_CONFIGURATION, false);
    const exported = JSON.parse(
      exportExperiment(DEFAULT_CONFIGURATION, tokens, false, false),
    );

    expect(exported.instanceOverrides).toEqual({});
    expect(exported.tokens).toEqual(tokens);
    expect(resolveToken(exported.tokens, 'component.button-bg')).toBe(
      '#141414',
    );
  });
});

describe('foundation contrast', () => {
  it('calculates WCAG sRGB contrast independently of foreground ordering', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBe(21);
    expect(contrastRatio('#ffffff', '#000000')).toBe(21);
    expect(contrastRatio('#141414', '#141414')).toBe(1);
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.478089, 5);
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.542225, 5);
    expect(contrastRatio('#010101', '#ffffff')).toBeCloseTo(20.873288, 5);
  });

  it.each([false, true])(
    'reports text and non-text thresholds with HC=%s',
    (highContrast) => {
      const tokens = createExperimentalTokens(
        { ...DEFAULT_CONFIGURATION, highContrast },
        false,
      );
      const measurements = measureContrast(tokens, highContrast);
      const textMinimum = highContrast ? 7 : 4.5;

      expect(measurements).toEqual([
        {
          label: 'Body / surface',
          ratio: contrastRatio(
            resolveToken(tokens, 'semantic.text'),
            '#ffffff',
          ),
          minimum: textMinimum,
        },
        {
          label: 'Secondary / surface',
          ratio: contrastRatio(
            resolveToken(tokens, 'semantic.muted'),
            '#ffffff',
          ),
          minimum: textMinimum,
        },
        {
          label: 'Accent / surface',
          ratio: contrastRatio(
            resolveToken(tokens, 'semantic.accent'),
            '#ffffff',
          ),
          minimum: textMinimum,
        },
        {
          label: 'Action label / fill',
          ratio: contrastRatio(
            resolveToken(tokens, 'semantic.on-action'),
            resolveToken(tokens, 'semantic.action'),
          ),
          minimum: textMinimum,
        },
        {
          label: 'Focus / surface',
          ratio: contrastRatio(
            resolveToken(tokens, 'semantic.focus'),
            '#ffffff',
          ),
          minimum: 3,
        },
        {
          label: 'Field border / surface',
          ratio: contrastRatio(
            resolveToken(tokens, 'semantic.control-line'),
            '#ffffff',
          ),
          minimum: 3,
        },
      ]);
    },
  );

  it.each(contrastCases)(
    'meets contrast targets for $palette / $accent / dark=$dark / HC=$highContrast',
    ({ palette, accent, dark, highContrast }) => {
      const tokens = createExperimentalTokens(
        { ...DEFAULT_CONFIGURATION, palette, accent, highContrast },
        dark,
      );
      const minimum = highContrast ? 7 : 4.5;
      const additionalPairs = [
        ['text', 'page'],
        ['text', 'inset'],
        ['muted', 'inset'],
        ['success-ink', 'surface'],
        ['warning-ink', 'surface'],
        ['danger-ink', 'surface'],
        ['on-warning', 'warning'],
        ['on-accent', 'accent'],
      ] as const;

      for (const measurement of measureContrast(tokens, highContrast)) {
        expect
          .soft(measurement.ratio, measurement.label)
          .toBeGreaterThanOrEqual(measurement.minimum);
      }
      for (const [foreground, background] of additionalPairs) {
        const ratio = contrastRatio(
          resolveToken(tokens, `semantic.${foreground}`),
          resolveToken(tokens, `semantic.${background}`),
        );

        expect
          .soft(ratio, `${foreground} / ${background}`)
          .toBeGreaterThanOrEqual(minimum);
      }
    },
  );
});
