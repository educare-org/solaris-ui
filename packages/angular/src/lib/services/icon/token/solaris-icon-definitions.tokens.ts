import { InjectionToken } from '@angular/core';

import type { SolarisIconRenderConcept } from '../model/solaris-icon-render.types';

export const SOLARIS_ICON_DEFINITIONS = new InjectionToken<
  readonly (readonly SolarisIconRenderConcept[])[]
>('SOLARIS_ICON_DEFINITIONS');

export const SOLARIS_ICON_CATALOG = new InjectionToken<readonly string[]>(
  'SOLARIS_ICON_CATALOG',
);
