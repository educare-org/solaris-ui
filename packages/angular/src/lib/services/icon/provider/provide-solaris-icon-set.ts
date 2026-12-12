import type { Provider } from '@angular/core';

import { prepareRenderConcept } from '../runtime/icon-registry';

import type { SolarisIconRenderConcept } from '../model/solaris-icon-render.types';
import { SOLARIS_ICON_DEFINITIONS } from '../token/solaris-icon-definitions.tokens';

export function provideSolarisIconSet(
  icons: readonly SolarisIconRenderConcept[],
): Provider[] {
  const prepared = Object.freeze(
    [...icons].map((concept) => prepareRenderConcept(concept)),
  );
  return [
    {
      provide: SOLARIS_ICON_DEFINITIONS,
      useValue: prepared,
      multi: true,
    },
  ];
}
