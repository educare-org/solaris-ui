import type {
  SolarisIconVariant,
  SolarisIconVariantProvenance,
} from './icon-variant.types';

export type SolarisIconClass = 'fillable' | 'redrawable' | 'stroke-only';

export interface SolarisIconLegacyRecord {
  readonly class: SolarisIconClass;
  readonly viewBox: string;
  readonly availableVariants: readonly SolarisIconVariant[];
  readonly keywords: readonly string[];
}

export type SolarisIconSyntheticDerivation =
  | 'solid-from-outline'
  | 'duotone-background-layer';

export type SolarisIconRuntimeFallback =
  | 'rounded-square-knockout'
  | 'background-duotone-layer'
  | 'interior-detail'
  | 'outline-as-is';

export interface SolarisIconVariantResolution {
  readonly requested: SolarisIconVariant;
  readonly resolved: SolarisIconVariant;
  readonly provenance: SolarisIconVariantProvenance;
}
