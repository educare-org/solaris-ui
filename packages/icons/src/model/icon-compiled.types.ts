import type { SolarisIconCollectionMetadata } from './icon-collection.types';
import type {
  SolarisIconRootPresentation,
  SolarisIconSvgNode,
  SolarisIconViewBox,
} from './icon-geometry.types';
import type { SolarisIconSemanticsProvenance } from './icon-layer.types';
import type {
  SolarisIconVariant,
  SolarisIconVariantAvailability,
} from './icon-variant.types';

export interface SolarisIconVariantArtwork {
  readonly variant: SolarisIconVariant;
  readonly viewBox: SolarisIconViewBox;
  readonly rootPresentation: SolarisIconRootPresentation;
  readonly semanticsProvenance: SolarisIconSemanticsProvenance;
  readonly nodes: readonly SolarisIconSvgNode[];
}

export interface SolarisIconConcept {
  readonly name: string;
  readonly metadata: SolarisIconCollectionMetadata;
  readonly availability: SolarisIconVariantAvailability;
  readonly artworks: Partial<
    Readonly<Record<SolarisIconVariant, SolarisIconVariantArtwork>>
  >;
}
