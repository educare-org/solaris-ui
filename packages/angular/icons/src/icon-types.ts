// Entry-point-local render concept types.
//
// The icons secondary entrypoint must stay self-contained: ng-packagr
// compiles each entrypoint from its own root, so cross-entry type imports
// (even `import type`) break the published build. These declarations mirror
// `packages/angular/src/lib/services/icon/model/solaris-icon-render.types.ts`
// field-for-field; structural parity is enforced by
// `solaris-icon-entrypoint-types.spec.ts`. Do not evolve the two copies
// independently.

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
  readonly outline: 'dedicated';
  readonly solid: 'dedicated' | 'absent';
  readonly duotone: 'dedicated' | 'absent';
}

export interface SolarisIconRenderConcept {
  readonly name: string;
  readonly availability: SolarisIconRenderConceptAvailability;
  readonly artworks: {
    readonly outline: SolarisIconRenderArtwork;
    readonly solid?: SolarisIconRenderArtwork;
    readonly duotone?: SolarisIconRenderArtwork;
  };
}
