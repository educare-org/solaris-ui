import { bootstrapApplication } from '@angular/platform-browser';

import {
  SOLARIS_TRANSLATE_CONFIG,
  type SolarisTranslateConfig,
} from '@solaris-ui/angular';

import { appConfig } from './app/app.config';
import { App } from './app/app';
import {
  SHOWCASE_DEFAULT_LOCALE,
  SHOWCASE_FALLBACK_LOCALE,
  SHOWCASE_LOCALES,
  loadShowcaseLocalePack,
  markShowcaseLocaleLoaded,
  resolveInitialShowcaseLocale,
} from './app/translations/showcase-locale';

const initialLocale = resolveInitialShowcaseLocale();
// Exception: preload chain — the service resolves locale → fallback → canonical.
const localesToPreload = new Set([
  initialLocale,
  SHOWCASE_FALLBACK_LOCALE,
  SHOWCASE_DEFAULT_LOCALE,
]);
const translations: Record<string, Record<string, string>> = {};
const entries = await Promise.all(
  [...localesToPreload].map(async (locale) => {
    try {
      const dictionary = await loadShowcaseLocalePack(locale);
      return [locale, dictionary] as const;
    } catch {
      // Exception: resilient bootstrap — a failed pack never blocks bootstrap.
      return [locale, {}] as const;
    }
  }),
);
for (const [locale, dictionary] of entries) {
  if (Object.keys(dictionary).length > 0) {
    translations[locale] = dictionary;
    markShowcaseLocaleLoaded(locale);
  }
}

const translateConfig: SolarisTranslateConfig = {
  locale: initialLocale,
  fallbackLocale: SHOWCASE_FALLBACK_LOCALE,
  useBrowserLocale: true,
  availableLocales: [...SHOWCASE_LOCALES],
  translations,
};

bootstrapApplication(App, {
  ...appConfig,
  providers: [
    ...(appConfig.providers ?? []),
    { provide: SOLARIS_TRANSLATE_CONFIG, useValue: translateConfig },
  ],
}).catch((err) => console.error(err));
