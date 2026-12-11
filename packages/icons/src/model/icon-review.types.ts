import type { SolarisIconVariant } from './icon-variant.types';

export type SolarisIconReviewState =
  | 'legacy'
  | 'unreviewed'
  | 'reviewed'
  | 'review-required';

export interface SolarisIconVariantApproval {
  readonly identity: string;
}

export interface SolarisIconConceptApproval {
  readonly variants: Readonly<Record<string, SolarisIconVariantApproval>>;
  readonly approvedVariants: readonly SolarisIconVariant[];
}

export interface SolarisIconReviewRegistry {
  readonly version: 1;
  readonly algorithm: string;
  readonly standard: string;
  readonly standardRevision: string;
  readonly baselineCheckpoint: string;
  readonly pilotCommit: string;
  readonly baseline: readonly string[];
  readonly approvals: Readonly<Record<string, SolarisIconConceptApproval>>;
}

export interface SolarisIconVariantReview {
  readonly artwork: 'dedicated' | 'synthetic' | 'absent';
  readonly identity?: string;
  readonly approved: boolean;
}

export interface SolarisIconConceptReview {
  readonly name: string;
  readonly state: SolarisIconReviewState;
  readonly approvedVariants: readonly SolarisIconVariant[];
  readonly variants: Readonly<
    Record<SolarisIconVariant, SolarisIconVariantReview>
  >;
}
