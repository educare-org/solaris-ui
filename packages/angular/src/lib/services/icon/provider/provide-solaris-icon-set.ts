import type { Provider } from '@angular/core';

import { deepFreezeRenderConcept } from '../runtime/icon-registry';

import type { SolarisIconRenderConcept } from '../model/solaris-icon-render.types';
import { SOLARIS_ICON_DEFINITIONS } from '../token/solaris-icon-definitions.tokens';

export function provideSolarisIconSet(
  icons: readonly SolarisIconRenderConcept[],
): Provider[] {
  const frozen = Object.freeze(
    [...icons].map((concept) =>
      deepFreezeRenderConcept(structuredClone(concept)),
    ),
  );
  return [
    {
      provide: SOLARIS_ICON_DEFINITIONS,
      useValue: frozen,
      multi: true,
    },
  ];
}
