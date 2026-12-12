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
import {
  SOLARIS_ICON_CALENDAR,
  SOLARIS_ICON_CHECK,
  SOLARIS_ICON_CHEVRON_DOWN,
  SOLARIS_ICON_DOWNLOAD,
  SOLARIS_ICON_FILE_TEXT,
  SOLARIS_ICON_FOLDER,
  SOLARIS_ICON_HEART,
  SOLARIS_ICON_HOME,
  SOLARIS_ICON_LOCK,
  SOLARIS_ICON_NOTIFICATION,
  SOLARIS_ICON_PLUS,
  SOLARIS_ICON_RIGHT_ARROW,
  SOLARIS_ICON_SEARCH,
  SOLARIS_ICON_SECURITY,
  SOLARIS_ICON_SETTINGS,
  SOLARIS_ICON_TRASH,
  SOLARIS_ICON_USER,
  SOLARIS_ICON_X,
} from '@educarehq/solaris-ui/icons';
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
    provideSolarisIcons({
      icons: [
        SOLARIS_ICON_CALENDAR,
        SOLARIS_ICON_CHECK,
        SOLARIS_ICON_CHEVRON_DOWN,
        SOLARIS_ICON_DOWNLOAD,
        SOLARIS_ICON_FILE_TEXT,
        SOLARIS_ICON_FOLDER,
        SOLARIS_ICON_HEART,
        SOLARIS_ICON_HOME,
        SOLARIS_ICON_LOCK,
        SOLARIS_ICON_NOTIFICATION,
        SOLARIS_ICON_PLUS,
        SOLARIS_ICON_RIGHT_ARROW,
        SOLARIS_ICON_SEARCH,
        SOLARIS_ICON_SECURITY,
        SOLARIS_ICON_SETTINGS,
        SOLARIS_ICON_TRASH,
        SOLARIS_ICON_USER,
        SOLARIS_ICON_X,
      ],
    }),
  ],
}).catch((error: unknown) => console.error(error));
