import type { SolarisIconLegacyRecord } from './icon-legacy.types';

export type SolarisIconLocale = 'en-US' | 'pt-BR' | 'es-419';

export type SolarisLocalizedText = Record<SolarisIconLocale, string>;

export type SolarisLocalizedKeywords = Record<
  SolarisIconLocale,
  readonly string[]
>;

export interface SolarisIconCollectionMetadata {
  readonly categories: readonly string[];
  readonly description: SolarisLocalizedText;
  readonly keywords: SolarisLocalizedKeywords;
  readonly provenance: string;
  readonly aliases?: readonly string[];
  readonly artworkNotes?: string;
  readonly deprecated?: boolean;
  readonly replacement?: string;
  readonly legacy: SolarisIconLegacyRecord;
}
