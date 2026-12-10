import { DEFAULT_CONFIGURATION, type LabConfiguration } from './lab.model';

export type LabLocale = 'en-US' | 'pt-BR' | 'es-419';
export type LabAppearance = LabConfiguration['appearance'];
export type LabTheme =
  | 'light'
  | 'dark'
  | 'high-contrast'
  | 'high-contrast-dark';

export interface LabPreferences {
  readonly version: 1;
  readonly shellAppearance: LabAppearance;
  readonly shellHighContrast: boolean;
  readonly locale: LabLocale;
  readonly configuration: LabConfiguration;
  readonly localOverride: boolean;
}

export const LAB_PREFERENCES_KEY = 'solaris:design-lab:preferences:v1';
export const LAB_LOCALES: readonly LabLocale[] = ['en-US', 'pt-BR', 'es-419'];
export const DEFAULT_PREFERENCES: LabPreferences = {
  version: 1,
  shellAppearance: 'light',
  shellHighContrast: false,
  locale: 'en-US',
  configuration: DEFAULT_CONFIGURATION,
  localOverride: true,
};

export const INSPECTOR_GROUPS = [
  {
    label: 'colorGroup',
    fields: [
      { key: 'palette', label: 'palette' },
      { key: 'accent', label: 'accent' },
    ],
  },
  {
    label: 'typographyGroup',
    fields: [
      { key: 'font', label: 'font' },
      { key: 'typography', label: 'typography' },
      { key: 'weight', label: 'weight' },
    ],
  },
  {
    label: 'geometryGroup',
    fields: [
      { key: 'density', label: 'density' },
      { key: 'radius', label: 'radius' },
      { key: 'border', label: 'border' },
      { key: 'elevation', label: 'elevation' },
    ],
  },
] as const;

export const NAVIGATION_TRANSLATIONS: Readonly<Record<string, string>> = {
  overview: 'navigationOverview',
  color: 'navigationColor',
  typography: 'navigationTypography',
  geometry: 'navigationGeometry',
  scope: 'navigationScope',
  iconography: 'navigationIconography',
};

export const CONTRAST_TRANSLATIONS: Readonly<Record<string, string>> = {
  'Body / surface': 'contrastBody',
  'Secondary / surface': 'contrastSecondary',
  'Accent / surface': 'contrastAccent',
  'Action label / fill': 'contrastAction',
  'Focus / surface': 'contrastFocus',
  'Field border / surface': 'contrastBorder',
};
