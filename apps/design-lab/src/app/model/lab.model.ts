export interface LabConfiguration {
  readonly appearance: 'light' | 'dark' | 'system';
  readonly highContrast: boolean;
  readonly palette: 'graphite' | 'carbon';
  readonly accent: 'mono' | 'cobalt' | 'iris' | 'vermilion';
  readonly typography: 'standard' | 'compact' | 'reading';
  readonly font: 'instrument' | 'geist';
  readonly weight: '400' | '500';
  readonly density: 'compact' | 'normal' | 'comfortable';
  readonly radius: 'none' | 'precise' | 'soft';
  readonly border: 'subtle' | 'defined';
  readonly elevation: 'flat' | 'lifted';
}

export const DEFAULT_CONFIGURATION: LabConfiguration = {
  appearance: 'light',
  highContrast: false,
  palette: 'graphite',
  accent: 'mono',
  typography: 'standard',
  font: 'instrument',
  weight: '400',
  density: 'compact',
  radius: 'precise',
  border: 'subtle',
  elevation: 'flat',
};

export const LAB_OPTIONS = {
  appearance: ['light', 'dark', 'system'],
  palette: ['graphite', 'carbon'],
  accent: ['mono', 'cobalt', 'iris', 'vermilion'],
  typography: ['standard', 'compact', 'reading'],
  font: ['instrument', 'geist'],
  weight: ['400', '500'],
  density: ['compact', 'normal', 'comfortable'],
  radius: ['none', 'precise', 'soft'],
  border: ['subtle', 'defined'],
  elevation: ['flat', 'lifted'],
} as const;

export const FOUNDATION_NAVIGATION = [
  { id: 'overview', index: '01', label: 'Overview' },
  { id: 'color', index: '02', label: 'Color & surfaces' },
  { id: 'typography', index: '03', label: 'Typography' },
  { id: 'geometry', index: '04', label: 'Scale & geometry' },
  { id: 'scope', index: '05', label: 'Scope & contrast' },
  { id: 'iconography', index: '06', label: 'Iconography' },
] as const;

export interface ExperimentalToken {
  readonly $type:
    | 'color'
    | 'dimension'
    | 'fontFamily'
    | 'fontWeight'
    | 'string';
  readonly $value:
    | string
    | number
    | readonly string[]
    | { readonly value: number; readonly unit: 'px' }
    | {
        readonly colorSpace: 'srgb';
        readonly components: readonly [number, number, number];
        readonly alpha: number;
      };
}

export type TokenGroup = Readonly<Record<string, ExperimentalToken>>;
export type ExperimentalTokens = Readonly<{
  primitive: TokenGroup;
  semantic: TokenGroup;
  component: TokenGroup;
}>;

export interface ContrastMeasurement {
  readonly label: string;
  readonly ratio: number;
  readonly minimum: number;
}
