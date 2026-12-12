import type { SolarisIconVariant } from '../model/solaris-icon-variant.types';

export interface SolarisIconResolutionOptions {
  readonly strict?: boolean;
}

export type SolarisIconResolutionProvenance =
  | 'dedicated'
  | 'fallback'
  | 'unavailable';

export type SolarisIconResolutionReason =
  | 'dedicated'
  | 'fallback-outline'
  | 'strict-unavailable'
  | 'unknown-concept'
  | 'unregistered-concept';

export interface SolarisIconResolution {
  readonly requested: SolarisIconVariant;
  readonly resolved: SolarisIconVariant | null;
  readonly provenance: SolarisIconResolutionProvenance;
  readonly fallback: boolean;
  readonly available: boolean;
  readonly reason: SolarisIconResolutionReason;
}

export type SolarisIconDiagnosticCode =
  | 'solaris.icon.unknown-concept'
  | 'solaris.icon.unregistered-concept'
  | 'solaris.icon.variant-fallback'
  | 'solaris.icon.variant-unavailable';

export interface SolarisIconResolutionDiagnostic {
  readonly code: SolarisIconDiagnosticCode;
  readonly concept: string;
  readonly requested: SolarisIconVariant;
  readonly resolved: SolarisIconVariant | null;
  readonly strict: boolean;
}

export type SolarisIconDiagnosticHandler = (
  event: SolarisIconResolutionDiagnostic,
) => void;
