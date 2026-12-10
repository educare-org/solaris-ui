import type { SolarisIconVariant } from './icon-variant.types';

export type SolarisIconDiagnosticSeverity =
  | 'error'
  | 'warning'
  | 'human-review';

export interface SolarisIconDiagnostic {
  readonly severity: SolarisIconDiagnosticSeverity;
  readonly rule: string;
  readonly concept: string;
  readonly variant?: SolarisIconVariant;
  readonly file?: string;
  readonly detail: string;
}
