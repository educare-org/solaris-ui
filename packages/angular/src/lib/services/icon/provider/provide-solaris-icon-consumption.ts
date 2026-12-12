import type { Provider } from '@angular/core';

import {
  SOLARIS_ICON_DIAGNOSTICS,
  SOLARIS_ICON_STRICT_RESOLUTION,
  type SolarisIconConsumptionConfig,
} from '../token/solaris-icon-consumption.tokens';

export function provideSolarisIconConsumption(
  config?: SolarisIconConsumptionConfig,
): Provider[] {
  return [
    {
      provide: SOLARIS_ICON_STRICT_RESOLUTION,
      useValue: config?.strict ?? false,
    },
    {
      provide: SOLARIS_ICON_DIAGNOSTICS,
      useValue: config?.onDiagnostic ?? undefined,
    },
  ];
}
