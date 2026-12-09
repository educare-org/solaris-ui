import {
  DEFAULT_CONFIGURATION,
  LAB_OPTIONS,
  type LabConfiguration,
} from '../model/lab.model';
import {
  DEFAULT_PREFERENCES,
  LAB_LOCALES,
  type LabAppearance,
  type LabLocale,
  type LabPreferences,
  type LabTheme,
} from '../model/preferences.model';
import { updateConfiguration } from './foundations';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isLabLocale(value: unknown): value is LabLocale {
  return (
    typeof value === 'string' && LAB_LOCALES.some((locale) => locale === value)
  );
}

export function isLabAppearance(value: unknown): value is LabAppearance {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function restorePreferences(serialized: string | null): LabPreferences {
  if (!serialized) return DEFAULT_PREFERENCES;
  try {
    const stored: unknown = JSON.parse(serialized);
    if (!isRecord(stored) || stored['version'] !== 1)
      return DEFAULT_PREFERENCES;
    let configuration = DEFAULT_CONFIGURATION;
    const candidate = stored['configuration'];
    if (isRecord(candidate)) {
      for (const key of Object.keys(
        LAB_OPTIONS,
      ) as (keyof typeof LAB_OPTIONS)[]) {
        const value = candidate[key];
        if (typeof value === 'string')
          configuration = updateConfiguration(configuration, key, value);
      }
      if (typeof candidate['highContrast'] === 'boolean') {
        configuration = {
          ...configuration,
          highContrast: candidate['highContrast'],
        };
      }
    }
    return {
      version: 1,
      shellAppearance: isLabAppearance(stored['shellAppearance'])
        ? stored['shellAppearance']
        : DEFAULT_PREFERENCES.shellAppearance,
      shellHighContrast:
        typeof stored['shellHighContrast'] === 'boolean'
          ? stored['shellHighContrast']
          : false,
      locale: isLabLocale(stored['locale']) ? stored['locale'] : 'en-US',
      configuration,
      localOverride:
        typeof stored['localOverride'] === 'boolean'
          ? stored['localOverride']
          : true,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function appearanceTheme(
  appearance: LabAppearance,
  highContrast: boolean,
  systemDark: boolean,
): LabTheme {
  const dark = appearance === 'system' ? systemDark : appearance === 'dark';
  return highContrast
    ? dark
      ? 'high-contrast-dark'
      : 'high-contrast'
    : dark
      ? 'dark'
      : 'light';
}

export function resetCandidateConfiguration(
  configuration: LabConfiguration,
): LabConfiguration {
  return {
    ...DEFAULT_CONFIGURATION,
    appearance: configuration.appearance,
    highContrast: configuration.highContrast,
  };
}
