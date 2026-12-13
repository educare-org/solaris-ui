export { provideSolarisThemeTesting } from './testing/solaris-theme-testing.provider';

export {
  SolarisThemeService,
  SOLARIS_DENSITY_DEFAULT_ATTRIBUTE,
  SOLARIS_PRESET_DEFAULT_ATTRIBUTE,
} from './service/solaris-theme.service';
export { SOLARIS_THEME_CONFIG } from './token/solaris-theme.tokens';

export type { SolarisThemeConfig } from './model/solaris-theme-config.interface';
export type {
  SolarisColorScheme,
  SolarisDensity,
  SolarisPreset,
  SolarisReducedMotionPreference,
} from './model/solaris-theme.types';
