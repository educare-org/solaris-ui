import { InjectionToken } from '@angular/core';

import type { SolarisIconDiagnosticHandler } from '../service/solaris-icon-resolution';

export const SOLARIS_ICON_STRICT_RESOLUTION = new InjectionToken<boolean>(
  'SOLARIS_ICON_STRICT_RESOLUTION',
);

export const SOLARIS_ICON_DIAGNOSTICS =
  new InjectionToken<SolarisIconDiagnosticHandler>('SOLARIS_ICON_DIAGNOSTICS');

export interface SolarisIconConsumptionConfig {
  readonly strict?: boolean;
  readonly onDiagnostic?: SolarisIconDiagnosticHandler;
}
