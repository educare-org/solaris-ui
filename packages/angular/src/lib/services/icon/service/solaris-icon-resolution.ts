import {
  resolveIconVariant,
  resolveRegisteredIcon,
} from '../runtime/icon-resolution';
import type { SolarisRegisteredResolutionInput } from '../runtime/icon-resolution';
import type {
  SolarisIconResolution,
  SolarisIconResolutionOptions,
} from '../runtime/icon-resolution.types';
import type { SolarisIconVariant } from '../model/solaris-icon-variant.types';
import type { SolarisIconVariantAvailability } from '../model/solaris-icon-variant.types';

export type {
  SolarisIconDiagnosticCode,
  SolarisIconDiagnosticHandler,
  SolarisIconResolution,
  SolarisIconResolutionDiagnostic,
  SolarisIconResolutionOptions,
  SolarisIconResolutionProvenance,
  SolarisIconResolutionReason,
} from '../runtime/icon-resolution.types';
export {
  isKnownConceptName,
  resolveIconVariant,
  resolveRegisteredIcon,
} from '../runtime/icon-resolution';
export type { SolarisRegisteredResolutionInput } from '../runtime/icon-resolution';
export type { SolarisIconVariantAvailability } from '../model/solaris-icon-variant.types';

export type SolarisAngularResolutionInput = SolarisRegisteredResolutionInput;

export function resolveSolarisIconVariant(
  availability: SolarisIconVariantAvailability,
  requested: SolarisIconVariant,
  options?: SolarisIconResolutionOptions,
): SolarisIconResolution {
  return resolveIconVariant(availability, requested, options);
}

export function resolveSolarisRegisteredIcon(
  input: SolarisAngularResolutionInput,
): SolarisIconResolution {
  return resolveRegisteredIcon(input);
}
