import type { SolarisIconSvgNode } from '@solaris-ui/angular';

export type CandidateVariant = 'outline' | 'solid' | 'duotone';

export const CANDIDATE_VARIANTS: readonly CandidateVariant[] = [
  'outline',
  'solid',
  'duotone',
];

export interface OrderedArtLayer {
  readonly node: SolarisIconSvgNode;
  readonly secondary: boolean;
  readonly dim: boolean;
}

export interface CandidateArtwork {
  readonly fileStroke: number | null;
  readonly primary: readonly SolarisIconSvgNode[];
  readonly secondary: readonly SolarisIconSvgNode[];
  readonly ordered: readonly OrderedArtLayer[];
}

export type IconCandidateTreatment =
  | 'preserved'
  | 'refined'
  | 'redesigned'
  | 'new';

export interface IconCandidateNotes {
  readonly concept: string;
  readonly secondary?: string;
  readonly notes: string;
  readonly provenance: string;
  readonly treatment?: IconCandidateTreatment;
  readonly variants: readonly CandidateVariant[];
}

export interface IconCandidate extends IconCandidateNotes {
  readonly id: string;
  readonly outline: CandidateArtwork;
  readonly solid?: CandidateArtwork;
  readonly duotone?: CandidateArtwork;
}

export type CurrentArtworkStatus = 'dedicated' | 'fallback' | 'absent';

export type DuotoneMode = 'mono' | 'bicolor';

export interface IconographyPreferences {
  readonly version: 1;
  readonly size: number;
  readonly strokeWidth: number;
  readonly duotoneMode: DuotoneMode;
  readonly secondaryColor: string;
  readonly secondaryOpacity: number;
  readonly showGrid: boolean;
}
