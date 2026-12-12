export type {
  SolarisIconDiagnosticCode,
  SolarisIconDiagnosticHandler,
  SolarisIconResolution,
  SolarisIconResolutionOptions,
  SolarisIconResolutionProvenance,
  SolarisIconResolutionReason,
  SolarisIconResolutionDiagnostic,
} from './icon-resolution.types';
export {
  isKnownConceptName,
  resolveIconVariant,
  resolveRegisteredIcon,
} from './icon-resolution';
export type { SolarisRegisteredResolutionInput } from './icon-resolution';
export { SolarisIconRenderRegistry } from './icon-registry';
export type { SolarisIconRegistryConcept } from './icon-registry';
export {
  deepFreezeRenderConcept,
  isPreparedRenderConcept,
  prepareRenderConcept,
} from './icon-registry';
