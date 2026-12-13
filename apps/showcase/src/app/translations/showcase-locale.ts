// Exception: persist-key mirror — stored locale lives under the default key.
const SOLARIS_TRANSLATE_STORAGE_KEY = 'solaris:locale';

export const SHOWCASE_LOCALES = ['en-US', 'pt-BR', 'es-419'] as const;

export type ShowcaseLocale = (typeof SHOWCASE_LOCALES)[number];

export const SHOWCASE_DEFAULT_LOCALE: ShowcaseLocale = 'en-US';

export const SHOWCASE_FALLBACK_LOCALE: ShowcaseLocale = 'pt-BR';

function isShowcaseLocale(value: string): value is ShowcaseLocale {
  return (SHOWCASE_LOCALES as readonly string[]).includes(value);
}

function normalizeShowcaseLocale(raw: string): string {
  const base = raw.trim().toLowerCase().replace(/_/g, '-');
  if (base.startsWith('pt')) {
    return 'pt-BR';
  }
  if (base.startsWith('es')) {
    return 'es-419';
  }
  if (base.startsWith('en')) {
    return 'en-US';
  }
  return base || SHOWCASE_DEFAULT_LOCALE;
}

function readStoredShowcaseLocale(): ShowcaseLocale | null {
  try {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    const raw = localStorage.getItem(SOLARIS_TRANSLATE_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const normalized = normalizeShowcaseLocale(raw);
    return isShowcaseLocale(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

function resolveBrowserShowcaseLocale(): ShowcaseLocale | null {
  try {
    if (typeof navigator === 'undefined') {
      return null;
    }
    const candidates = [...(navigator.languages ?? []), navigator.language];
    for (const candidate of candidates) {
      if (typeof candidate !== 'string' || candidate.length === 0) {
        continue;
      }
      const normalized = normalizeShowcaseLocale(candidate);
      if (isShowcaseLocale(normalized)) {
        return normalized;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function resolveInitialShowcaseLocale(): ShowcaseLocale {
  return (
    readStoredShowcaseLocale() ??
    resolveBrowserShowcaseLocale() ??
    SHOWCASE_DEFAULT_LOCALE
  );
}

const loadedShowcaseLocales = new Set<string>();

export function markShowcaseLocaleLoaded(locale: string): void {
  loadedShowcaseLocales.add(locale);
}

export function isShowcaseLocaleLoaded(locale: string): boolean {
  return loadedShowcaseLocales.has(locale);
}

export async function ensureShowcaseLocalePack(
  locale: string,
  register: (target: string, dictionary: Record<string, string>) => void,
): Promise<void> {
  if (isShowcaseLocaleLoaded(locale)) {
    return;
  }
  const dictionary = await loadShowcaseLocalePack(locale);
  if (Object.keys(dictionary).length > 0) {
    register(locale, dictionary);
    markShowcaseLocaleLoaded(locale);
  }
}

export async function loadShowcaseLocalePack(
  locale: string,
): Promise<Record<string, string>> {
  switch (locale) {
    case 'en-US': {
      const pack = await import('./locales/en-US');
      return pack.EN_US_TRANSLATIONS;
    }
    case 'pt-BR': {
      const pack = await import('./locales/pt-BR');
      return pack.PT_BR_TRANSLATIONS;
    }
    case 'es-419': {
      const pack = await import('./locales/es-419');
      return pack.ES_419_TRANSLATIONS;
    }
    default: {
      return {};
    }
  }
}
