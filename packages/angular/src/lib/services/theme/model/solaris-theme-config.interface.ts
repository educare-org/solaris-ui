import type { SolarisPreset } from './solaris-theme.types';

export interface SolarisThemeConfig {
  preset?: SolarisPreset;
  colorScheme?:
    | 'light'
    | 'dark'
    | 'system'
    | 'high-contrast'
    | 'high-contrast-dark';
  density?: 'compact' | 'normal' | 'comfortable';
  reducedMotion?: 'auto' | 'reduce' | 'no-preference';
}
