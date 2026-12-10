import type { SolarisIconDuotoneTreatment } from './icon-variant.types';

export type SolarisIconNodeSemantics =
  | { readonly role: 'primary' }
  | {
      readonly role: 'secondary';
      readonly treatment: SolarisIconDuotoneTreatment;
    };

export type SolarisIconSemanticsProvenance = 'authored' | 'legacy-unconfirmed';
