import { EXPERIMENTAL_PRIMITIVES } from '../model/primitive.tokens';
import { LAB_OPTIONS } from '../model/lab.model';
import type {
  ContrastMeasurement,
  ExperimentalToken,
  ExperimentalTokens,
  LabConfiguration,
  TokenGroup,
} from '../model/lab.model';

export function updateConfiguration(
  configuration: LabConfiguration,
  key: keyof typeof LAB_OPTIONS,
  value: string,
): LabConfiguration {
  const options: readonly string[] = LAB_OPTIONS[key];
  return options.includes(value)
    ? { ...configuration, [key]: value }
    : configuration;
}

export function resolveDarkAppearance(
  configuration: LabConfiguration,
  systemDark: boolean,
): boolean {
  return configuration.appearance === 'system'
    ? systemDark
    : configuration.appearance === 'dark';
}

function alias(
  $type: ExperimentalToken['$type'],
  path: string,
): ExperimentalToken {
  return { $type, $value: `{${path}}` };
}

export function createExperimentalTokens(
  configuration: LabConfiguration,
  dark: boolean,
): ExperimentalTokens {
  const hc = configuration.highContrast;
  const carbon = configuration.palette === 'carbon';
  const color = (name: string): ExperimentalToken =>
    alias('color', `primitive.${name}`);
  const dimension = (name: string): ExperimentalToken =>
    alias('dimension', `primitive.${name}`);
  const density = configuration.density;
  const semantic: TokenGroup = {
    page: color(dark ? (carbon ? 'black' : 'ink') : carbon ? 'mist' : 'paper'),
    surface: color(dark ? (carbon ? 'ink' : 'coal') : 'white'),
    inset: color(dark ? (carbon ? 'black' : 'ink') : 'mist'),
    text: color(dark ? (hc ? 'white' : 'paper') : hc ? 'black' : 'ink'),
    muted: color(dark ? (hc ? 'line' : 'silver') : hc ? 'graphite' : 'slate'),
    line: color(dark ? (hc ? 'silver' : 'charcoal') : hc ? 'slate' : 'line'),
    'control-line': color(
      dark ? (hc ? 'silver' : 'smoke') : hc ? 'slate' : 'steel',
    ),
    action: color(dark ? 'paper' : 'ink'),
    'on-action': color(dark ? 'ink' : 'white'),
    accent: color(
      configuration.accent === 'mono'
        ? dark
          ? 'white'
          : 'black'
        : hc
          ? dark
            ? configuration.accent === 'vermilion'
              ? 'vermilion-dark'
              : `${configuration.accent}-hc-dark`
            : `${configuration.accent}-hc-light`
          : `${configuration.accent}-${dark ? 'dark' : 'light'}`,
    ),
    'on-accent': color(dark ? 'black' : 'white'),
    success: color(`success-${dark ? 'dark' : 'light'}`),
    'success-ink': color(dark ? 'success-dark' : 'success-ink-light'),
    warning: color(`warning-${dark ? 'dark' : 'light'}`),
    'warning-ink': color(dark ? 'warning-dark' : 'warning-ink-light'),
    'on-warning': color(dark ? 'black' : 'ink'),
    danger: color(`danger-${dark ? 'dark' : 'light'}`),
    'danger-ink': color(dark ? 'danger-ink-dark' : 'danger-ink-light'),
    font: alias('fontFamily', `primitive.font-${configuration.font}`),
    mono: alias('fontFamily', 'primitive.font-mono'),
    weight: alias('fontWeight', `primitive.weight-${configuration.weight}`),
    'font-size': dimension(
      `size-${configuration.typography === 'reading' ? 16 : 14}`,
    ),
    'line-height': dimension('leading-20'),
    'heading-size': dimension('size-28'),
    gap: dimension(
      `space-${density === 'compact' ? 2 : density === 'normal' ? 3 : 4}`,
    ),
    padding: dimension(
      `space-${density === 'compact' ? 4 : density === 'normal' ? 6 : 8}`,
    ),
    'control-height': dimension(
      `size-${density === 'compact' ? 28 : density === 'normal' ? 34 : 40}`,
    ),
    radius: dimension(
      `radius-${configuration.radius === 'none' ? 0 : configuration.radius === 'precise' ? 4 : 8}`,
    ),
    'border-width': dimension(
      `border-${hc || configuration.border === 'defined' ? 2 : 1}`,
    ),
    'focus-width': dimension(hc ? 'focus-3' : 'border-2'),
    'focus-offset': dimension('border-2'),
    focus: color(dark ? 'white' : 'black'),
    shadow: alias(
      'string',
      `primitive.shadow-${hc ? 'flat' : configuration.elevation}`,
    ),
  };
  return {
    primitive: EXPERIMENTAL_PRIMITIVES,
    semantic,
    component: {
      'button-bg': alias('color', 'semantic.action'),
      'button-ink': alias('color', 'semantic.on-action'),
      'button-radius': alias('dimension', 'semantic.radius'),
      'field-bg': alias('color', 'semantic.surface'),
      'panel-bg': alias('color', 'semantic.surface'),
    },
  };
}

export function tokenCssValue(token: ExperimentalToken): string {
  const value = token.$value;
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return value;
  if ('colorSpace' in value) {
    return `#${value.components
      .map((channel) =>
        Math.round(channel * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')}`;
  }
  if ('unit' in value) return `${value.value}${value.unit}`;
  return value
    .map((family) => (family.includes(' ') ? `"${family}"` : family))
    .join(', ');
}

export function resolveToken(
  tokens: ExperimentalTokens,
  path: string,
  seen: readonly string[] = [],
): string {
  if (seen.includes(path))
    throw new Error(`Circular experimental token: ${path}`);
  const [layer, name] = path.split('.');
  const group = tokens[layer as keyof ExperimentalTokens];
  const token = group?.[name];
  if (!token) throw new Error(`Unknown experimental token: ${path}`);
  const value = tokenCssValue(token);
  return value.startsWith('{') && value.endsWith('}')
    ? resolveToken(tokens, value.slice(1, -1), [...seen, path])
    : value;
}

export function candidateStyles(
  tokens: ExperimentalTokens,
): Record<string, string> {
  return Object.fromEntries(
    (['semantic', 'component'] as const).flatMap((layer) =>
      Object.keys(tokens[layer]).map((name) => [
        `--solaris-lab-${name}`,
        resolveToken(tokens, `${layer}.${name}`),
      ]),
    ),
  );
}

export function contrastRatio(foreground: string, background: string): number {
  const luminance = (hex: string): number => {
    const channels = [1, 3, 5].map(
      (offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255,
    );
    return channels
      .map((channel) =>
        channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4,
      )
      .reduce(
        (sum, channel, index) =>
          sum + channel * [0.2126, 0.7152, 0.0722][index],
        0,
      );
  };
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function measureContrast(
  tokens: ExperimentalTokens,
  highContrast: boolean,
): readonly ContrastMeasurement[] {
  const color = (name: string): string =>
    resolveToken(tokens, `semantic.${name}`);
  return [
    {
      label: 'Body / surface',
      ratio: contrastRatio(color('text'), color('surface')),
      minimum: highContrast ? 7 : 4.5,
    },
    {
      label: 'Secondary / surface',
      ratio: contrastRatio(color('muted'), color('surface')),
      minimum: highContrast ? 7 : 4.5,
    },
    {
      label: 'Accent / surface',
      ratio: contrastRatio(color('accent'), color('surface')),
      minimum: highContrast ? 7 : 4.5,
    },
    {
      label: 'Action label / fill',
      ratio: contrastRatio(color('on-action'), color('action')),
      minimum: highContrast ? 7 : 4.5,
    },
    {
      label: 'Focus / surface',
      ratio: contrastRatio(color('focus'), color('surface')),
      minimum: 3,
    },
    {
      label: 'Field border / surface',
      ratio: contrastRatio(color('control-line'), color('surface')),
      minimum: 3,
    },
  ];
}

export function exportExperiment(
  configuration: LabConfiguration,
  tokens: ExperimentalTokens,
  dark: boolean,
  localOverride: boolean,
): string {
  return JSON.stringify(
    {
      kind: 'solaris-foundations-experiment',
      status: 'candidate-not-a-public-preset',
      configuration,
      resolvedAppearance: dark ? 'dark' : 'light',
      tokens,
      instanceOverrides: localOverride
        ? {
            'button-bg': '{semantic.accent}',
            'button-ink': '{semantic.on-accent}',
            'button-radius': '{primitive.radius-8}',
          }
        : {},
      compatibility: {
        dtcg: 'Exploratory subset: typed colors, dimensions, font families, font weights and aliases.',
        extensions:
          'Shadow uses an experimental string type. Modes, configuration and instance overrides are lab-specific, not a DTCG document or stable preset schema.',
      },
    },
    null,
    2,
  );
}
