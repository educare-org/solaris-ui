import type { SolarisIconConcept, SolarisIconVariantArtwork } from '../model';

export type SolarisIconRenderArtwork = SolarisIconVariantArtwork;

export type SolarisIconRenderConcept = Pick<
  SolarisIconConcept,
  'name' | 'availability' | 'artworks'
>;

export function toRenderConcept(
  concept: SolarisIconConcept,
): SolarisIconRenderConcept {
  return {
    name: concept.name,
    availability: concept.availability,
    artworks: concept.artworks,
  };
}
