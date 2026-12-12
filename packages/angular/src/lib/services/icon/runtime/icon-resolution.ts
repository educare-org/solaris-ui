import type {
  SolarisIconVariant,
  SolarisIconVariantAvailability,
} from '../model/solaris-icon-variant.types';
import type {
  SolarisIconDiagnosticHandler,
  SolarisIconResolution,
  SolarisIconResolutionOptions,
} from './icon-resolution.types';

const NAME_RE = /^[a-z0-9-]+$/;

export function isKnownConceptName(
  name: string,
  knownNames: ReadonlySet<string>,
): boolean {
  return NAME_RE.test(name) && knownNames.has(name);
}

export function resolveIconVariant(
  availability: SolarisIconVariantAvailability,
  requested: SolarisIconVariant,
  options?: SolarisIconResolutionOptions,
): SolarisIconResolution {
  if (availability[requested] === 'dedicated') {
    return {
      requested,
      resolved: requested,
      provenance: 'dedicated',
      fallback: false,
      available: true,
      reason: 'dedicated',
    };
  }
  if (options?.strict === true) {
    return {
      requested,
      resolved: null,
      provenance: 'unavailable',
      fallback: false,
      available: false,
      reason: 'strict-unavailable',
    };
  }
  return {
    requested,
    resolved: 'outline',
    provenance: 'fallback',
    fallback: true,
    available: true,
    reason: 'fallback-outline',
  };
}

export interface SolarisRegisteredResolutionInput {
  readonly knownNames: ReadonlySet<string>;
  readonly availabilityByName: ReadonlyMap<
    string,
    SolarisIconVariantAvailability
  >;
  readonly name: string;
  readonly requested: SolarisIconVariant;
  readonly options?: SolarisIconResolutionOptions;
  readonly onDiagnostic?: SolarisIconDiagnosticHandler;
}

export function resolveRegisteredIcon(
  input: SolarisRegisteredResolutionInput,
): SolarisIconResolution {
  const { availabilityByName, knownNames, name, requested } = input;
  const strict = input.options?.strict === true;
  const availability = availabilityByName.get(name);
  if (availability !== undefined) {
    const resolution = resolveIconVariant(
      availability,
      requested,
      input.options,
    );
    if (resolution.reason === 'fallback-outline') {
      input.onDiagnostic?.({
        code: 'solaris.icon.variant-fallback',
        concept: name,
        requested,
        resolved: resolution.resolved,
        strict,
      });
    } else if (resolution.reason === 'strict-unavailable') {
      input.onDiagnostic?.({
        code: 'solaris.icon.variant-unavailable',
        concept: name,
        requested,
        resolved: null,
        strict,
      });
    }
    return resolution;
  }
  if (!isKnownConceptName(name, knownNames)) {
    input.onDiagnostic?.({
      code: 'solaris.icon.unknown-concept',
      concept: name,
      requested,
      resolved: null,
      strict,
    });
    return {
      requested,
      resolved: null,
      provenance: 'unavailable',
      fallback: false,
      available: false,
      reason: 'unknown-concept',
    };
  }
  input.onDiagnostic?.({
    code: 'solaris.icon.unregistered-concept',
    concept: name,
    requested,
    resolved: null,
    strict,
  });
  return {
    requested,
    resolved: null,
    provenance: 'unavailable',
    fallback: false,
    available: false,
    reason: 'unregistered-concept',
  };
}
