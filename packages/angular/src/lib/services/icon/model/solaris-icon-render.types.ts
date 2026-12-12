export type SolarisIconRenderNodeTag =
  | 'g'
  | 'mask'
  | 'path'
  | 'circle'
  | 'rect'
  | 'line'
  | 'polyline'
  | 'polygon'
  | 'ellipse';

export type SolarisIconRenderNodeSemantics =
  | { role: 'primary' }
  | { role: 'secondary'; treatment: 'fill' | 'dim' };

export interface SolarisIconRenderNode {
  tag: SolarisIconRenderNodeTag;
  attrs: Record<string, string | number>;
  children: SolarisIconRenderNode[];
  semantics?: SolarisIconRenderNodeSemantics;
}

export type SolarisIconRenderSemanticsProvenance =
  | 'authored'
  | 'legacy-unconfirmed';

export interface SolarisIconRenderArtwork {
  viewBox: string;
  root: Record<string, string | number>;
  semanticsProvenance: SolarisIconRenderSemanticsProvenance;
  nodes: SolarisIconRenderNode[];
}

export interface SolarisIconRenderConceptAvailability {
  outline: 'dedicated';
  solid: 'dedicated' | 'absent';
  duotone: 'dedicated' | 'absent';
}

export interface SolarisIconRenderConcept {
  readonly name: string;
  availability: SolarisIconRenderConceptAvailability;
  artworks: {
    outline: SolarisIconRenderArtwork;
    solid?: SolarisIconRenderArtwork;
    duotone?: SolarisIconRenderArtwork;
  };
}
