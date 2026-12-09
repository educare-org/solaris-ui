import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  inject,
  Injectable,
  signal,
  PLATFORM_ID,
} from '@angular/core';
import { appearanceTheme, restorePreferences } from '../functions/preferences';
import {
  LAB_PREFERENCES_KEY,
  type LabLocale,
  type LabPreferences,
  type LabTheme,
} from '../model/preferences.model';

@Injectable({ providedIn: 'root' })
export class LabBrowserService {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly systemDark = signal(false);
  readonly touchLayout = signal(false);
  readonly mobileLayout = signal(false);
  readonly initialPreferences = this.readPreferences();

  constructor() {
    if (!this.isBrowser) return;
    const query = this.document.defaultView?.matchMedia?.(
      '(prefers-color-scheme: dark)',
    );
    if (query) {
      const update = (): void => this.systemDark.set(query.matches);
      update();
      query.addEventListener('change', update);
      this.destroyRef.onDestroy(() =>
        query.removeEventListener('change', update),
      );
    }
    const touchQuery = this.document.defaultView?.matchMedia?.(
      '(max-width: 900px), (pointer: coarse)',
    );
    if (touchQuery) {
      const update = (): void => this.touchLayout.set(touchQuery.matches);
      update();
      touchQuery.addEventListener('change', update);
      this.destroyRef.onDestroy(() =>
        touchQuery.removeEventListener('change', update),
      );
    }
    const mobileQuery =
      this.document.defaultView?.matchMedia?.('(max-width: 900px)');
    if (mobileQuery) {
      const update = (): void => this.mobileLayout.set(mobileQuery.matches);
      update();
      mobileQuery.addEventListener('change', update);
      this.destroyRef.onDestroy(() =>
        mobileQuery.removeEventListener('change', update),
      );
    }
    const preferences = this.initialPreferences;
    this.applyLabContext(
      appearanceTheme(
        preferences.shellAppearance,
        preferences.shellHighContrast,
        this.systemDark(),
      ),
      preferences.locale,
    );
  }

  private readPreferences(): LabPreferences {
    if (!this.isBrowser) return restorePreferences(null);
    try {
      return restorePreferences(
        this.document.defaultView?.localStorage.getItem(LAB_PREFERENCES_KEY) ??
          null,
      );
    } catch {
      return restorePreferences(null);
    }
  }

  persistPreferences(preferences: LabPreferences): void {
    if (!this.isBrowser) return;
    try {
      this.document.defaultView?.localStorage.setItem(
        LAB_PREFERENCES_KEY,
        JSON.stringify(preferences),
      );
    } catch {
      return;
    }
  }

  applyLabContext(theme: LabTheme, locale: LabLocale, title?: string): void {
    if (!this.isBrowser) return;
    this.document.documentElement.dataset['theme'] = theme;
    this.document.documentElement.lang = locale;
    if (title) this.document.title = title;
  }

  async copyText(value: string): Promise<boolean> {
    if (!this.isBrowser) return false;
    try {
      const clipboard = this.document.defaultView?.navigator.clipboard;
      if (!clipboard) return false;
      await clipboard.writeText(value);
      return true;
    } catch {
      return false;
    }
  }
}
