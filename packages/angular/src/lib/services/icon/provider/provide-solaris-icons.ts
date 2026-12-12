import type { Provider } from '@angular/core';

import type { SolarisIconsConfig } from '../token/solaris-icon.tokens';
import { SOLARIS_ICON_CATALOG } from '../token/solaris-icon-definitions.tokens';
import { SOLARIS_ICONS_CONFIG } from '../token/solaris-icon.tokens';
import { SOLARIS_ICON_CATALOG_DATA } from '@educarehq/solaris-ui/icons';
import { customDefinitionToRenderConcept } from '../service/solaris-icon-render';
import { isValidSolarisIconDefinition } from '../service/solaris-icon-registry.service';
import { provideSolarisIconSet } from './provide-solaris-icon-set';

export function provideSolarisIcons(config?: SolarisIconsConfig): Provider[] {
  const { extraIcons, icons, ...defaults } = config ?? {};
  const validExtraIcons = (extraIcons ?? []).filter(
    isValidSolarisIconDefinition,
  );
  return [
    {
      provide: SOLARIS_ICONS_CONFIG,
      useValue: { extraIcons: validExtraIcons, ...defaults },
    },
    {
      provide: SOLARIS_ICON_CATALOG,
      useValue: SOLARIS_ICON_CATALOG_DATA,
    },
    ...(icons?.length ? provideSolarisIconSet(icons) : []),
    ...(validExtraIcons.length
      ? provideSolarisIconSet(
          validExtraIcons.map((definition) =>
            customDefinitionToRenderConcept(definition),
          ),
        )
      : []),
  ];
}
