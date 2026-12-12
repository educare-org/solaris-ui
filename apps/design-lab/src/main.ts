import { bootstrapApplication } from '@angular/platform-browser';
import { inject, provideAppInitializer } from '@angular/core';
import {
  SOLARIS_THEME_CONFIG,
  SOLARIS_TRANSLATE_CONFIG,
  SolarisTranslateService,
  provideSolarisIcons,
  type SolarisThemeConfig,
  type SolarisTranslateConfig,
} from '@solaris-ui/angular';
import { SOLARIS_FULL_ICON_SET } from '@educarehq/solaris-ui/icons';
import { DesignLab } from './app/component/design-lab';
import { LAB_TRANSLATIONS } from './app/translation';
import { LabBrowserService } from './app/service/lab-browser.service';

bootstrapApplication(DesignLab, {
  providers: [
    {
      provide: SOLARIS_THEME_CONFIG,
      useValue: {
        density: 'compact',
        colorScheme: 'light',
      } satisfies SolarisThemeConfig,
    },
    {
      provide: SOLARIS_TRANSLATE_CONFIG,
      useValue: {
        locale: 'en-US',
        fallbackLocale: 'en-US',
        useBrowserLocale: false,
        persistKey: false,
        availableLocales: ['en-US', 'pt-BR', 'es-419'],
        translations: LAB_TRANSLATIONS,
      } satisfies SolarisTranslateConfig,
    },
    provideAppInitializer(() => {
      const browser = inject(LabBrowserService);
      inject(SolarisTranslateService).setLocale(
        browser.initialPreferences.locale,
      );
    }),
    provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET }),
  ],
}).catch((error: unknown) => console.error(error));
