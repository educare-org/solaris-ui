export type SolarisIconVariant = 'outline' | 'solid' | 'duotone';

export type SolarisIconLayerRole = 'primary' | 'secondary';

export type SolarisIconDuotoneTreatment = 'fill' | 'dim';

export type SolarisIconArtworkAvailability =
  | 'dedicated'
  | 'synthetic'
  | 'absent';

export type SolarisIconVariantProvenance =
  | SolarisIconArtworkAvailability
  | 'fallback';

export interface SolarisIconVariantAvailability {
  readonly outline: 'dedicated';
  readonly solid: SolarisIconArtworkAvailability;
  readonly duotone: SolarisIconArtworkAvailability;
}
