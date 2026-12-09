import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LabBrowserService } from '../lab-browser.service';
import { DEFAULT_CONFIGURATION } from '../../model/lab.model';
import {
  DEFAULT_PREFERENCES,
  LAB_PREFERENCES_KEY,
  type LabPreferences,
} from '../../model/preferences.model';
import { restorePreferences } from '../../functions/preferences';

describe('LabBrowserService', () => {
  function withBrowser(defaultView: object | null) {
    const documentElement = document.createElement('html');
    const browserDocument = {
      defaultView,
      documentElement,
      title: 'Existing document title',
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: DOCUMENT, useValue: browserDocument },
      ],
    });
    return {
      service: TestBed.inject(LabBrowserService),
      documentElement,
      browserDocument,
    };
  }

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  describe('clipboard', () => {
    function withClipboard(clipboard: unknown): LabBrowserService {
      return withBrowser({ navigator: { clipboard } }).service;
    }

    it('copies the exact exported text and reports success after the write completes', async () => {
      let complete: () => void = () => {
        throw new Error('Clipboard write has not started');
      };
      const writeText = vi.fn(
        () =>
          new Promise<void>((resolve) => {
            complete = resolve;
          }),
      );
      const service = withClipboard({ writeText });
      const text = '{\n  "kind": "solaris-foundations-experiment"\n}';
      let settled = false;
      const result = service.copyText(text).then((success) => {
        settled = true;
        return success;
      });

      expect(writeText).toHaveBeenCalledExactlyOnceWith(text);
      await Promise.resolve();
      expect(settled).toBe(false);

      complete();
      await expect(result).resolves.toBe(true);
      expect(settled).toBe(true);
    });

    it('reports a rejected clipboard write without propagating the error', async () => {
      const writeText = vi
        .fn()
        .mockRejectedValue(new Error('Permission denied'));
      const service = withClipboard({ writeText });

      await expect(service.copyText('candidate')).resolves.toBe(false);
      expect(writeText).toHaveBeenCalledExactlyOnceWith('candidate');
    });

    it('reports a synchronous clipboard error without propagating it', async () => {
      const writeText = vi.fn(() => {
        throw new Error('Clipboard unavailable');
      });
      const service = withClipboard({ writeText });

      await expect(service.copyText('candidate')).resolves.toBe(false);
      expect(writeText).toHaveBeenCalledOnce();
    });

    it.each([undefined, null])(
      'reports a missing clipboard %s as unavailable',
      async (clipboard) => {
        await expect(
          withClipboard(clipboard).copyText('candidate'),
        ).resolves.toBe(false);
      },
    );

    it('handles a clipboard getter denied by the browser', async () => {
      const { service } = withBrowser({
        navigator: {
          get clipboard() {
            throw new Error('Security policy denied clipboard access');
          },
        },
      });

      await expect(service.copyText('candidate')).resolves.toBe(false);
    });

    it('can be constructed and used with a server document without a window', async () => {
      TestBed.configureTestingModule({
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          { provide: DOCUMENT, useValue: { defaultView: null } },
        ],
      });
      const service = TestBed.inject(LabBrowserService);

      expect(service.systemDark()).toBe(false);
      expect(service.mobileLayout()).toBe(false);
      await expect(service.copyText('candidate')).resolves.toBe(false);
    });
  });

  describe('system appearance', () => {
    it.each([false, true])(
      'reads initial dark=%s synchronously, tracks changes and cleans up on destruction',
      (initialDark) => {
        let matches = initialDark;
        const events = new EventTarget();
        const addEventListener = vi.fn(
          (type: string, listener: EventListener) =>
            events.addEventListener(type, listener),
        );
        const removeEventListener = vi.fn(
          (type: string, listener: EventListener) =>
            events.removeEventListener(type, listener),
        );
        const query = {
          get matches() {
            return matches;
          },
          addEventListener,
          removeEventListener,
        };
        const matchMedia = vi.fn((media: string) =>
          media === '(prefers-color-scheme: dark)' ? query : undefined,
        );
        const { service } = withBrowser({ matchMedia });

        expect(matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
        expect(service.systemDark()).toBe(initialDark);
        expect(addEventListener).toHaveBeenCalledOnce();
        expect(addEventListener.mock.calls[0][0]).toBe('change');

        matches = !initialDark;
        events.dispatchEvent(new Event('change'));
        expect(service.systemDark()).toBe(!initialDark);

        TestBed.resetTestingModule();
        expect(removeEventListener).toHaveBeenCalledExactlyOnceWith(
          'change',
          addEventListener.mock.calls[0][1],
        );

        matches = initialDark;
        events.dispatchEvent(new Event('change'));
        expect(service.systemDark()).toBe(!initialDark);
      },
    );

    it('works without matchMedia and leaves system appearance light', () => {
      const { service } = withBrowser({});

      expect(service.systemDark()).toBe(false);
      expect(service.touchLayout()).toBe(false);
      expect(service.mobileLayout()).toBe(false);
    });
  });

  describe('touch layout', () => {
    it.each([false, true])(
      'reads initial touch layout=%s synchronously and removes its change listener',
      (initialTouch) => {
        let matches = initialTouch;
        const events = new EventTarget();
        const addEventListener = vi.fn(
          (type: string, listener: EventListener) =>
            events.addEventListener(type, listener),
        );
        const removeEventListener = vi.fn(
          (type: string, listener: EventListener) =>
            events.removeEventListener(type, listener),
        );
        const query = {
          get matches() {
            return matches;
          },
          addEventListener,
          removeEventListener,
        };
        const matchMedia = vi.fn((media: string) =>
          media === '(max-width: 900px), (pointer: coarse)' ? query : undefined,
        );
        const { service } = withBrowser({ matchMedia });

        expect(service.touchLayout()).toBe(initialTouch);
        expect(service.systemDark()).toBe(false);
        expect(service.mobileLayout()).toBe(false);
        expect(matchMedia).toHaveBeenCalledWith(
          '(max-width: 900px), (pointer: coarse)',
        );
        expect(addEventListener).toHaveBeenCalledOnce();
        expect(addEventListener.mock.calls[0][0]).toBe('change');

        matches = !initialTouch;
        events.dispatchEvent(new Event('change'));
        expect(service.touchLayout()).toBe(!initialTouch);

        TestBed.resetTestingModule();
        expect(removeEventListener).toHaveBeenCalledExactlyOnceWith(
          'change',
          addEventListener.mock.calls[0][1],
        );

        matches = initialTouch;
        events.dispatchEvent(new Event('change'));
        expect(service.touchLayout()).toBe(!initialTouch);
      },
    );
  });

  describe('independent media queries', () => {
    it.each([
      [901, false, false, false],
      [1200, true, true, false],
      [900, false, true, true],
      [600, true, true, true],
    ] as const)(
      'initializes and cleans up all three listeners at width=%s / coarse=%s / touch=%s / mobile=%s',
      (width, coarse, touch, mobile) => {
        function createQuery(matches: boolean) {
          const events = new EventTarget();
          return {
            matches,
            events,
            addEventListener: vi.fn((type: string, listener: EventListener) =>
              events.addEventListener(type, listener),
            ),
            removeEventListener: vi.fn(
              (type: string, listener: EventListener) =>
                events.removeEventListener(type, listener),
            ),
          };
        }

        const darkQuery = createQuery(false);
        const touchQuery = createQuery(width <= 900 || coarse);
        const mobileQuery = createQuery(width <= 900);
        const queries = new Map([
          ['(prefers-color-scheme: dark)', darkQuery],
          ['(max-width: 900px), (pointer: coarse)', touchQuery],
          ['(max-width: 900px)', mobileQuery],
        ]);
        const matchMedia = vi.fn((media: string) => queries.get(media));
        const { service } = withBrowser({ matchMedia });

        expect(matchMedia.mock.calls).toEqual([
          ['(prefers-color-scheme: dark)'],
          ['(max-width: 900px), (pointer: coarse)'],
          ['(max-width: 900px)'],
        ]);
        expect(service.systemDark()).toBe(false);
        expect(service.touchLayout()).toBe(touch);
        expect(service.mobileLayout()).toBe(mobile);
        for (const query of queries.values()) {
          expect(query.addEventListener).toHaveBeenCalledOnce();
          expect(query.addEventListener.mock.calls[0][0]).toBe('change');
        }

        darkQuery.matches = true;
        darkQuery.events.dispatchEvent(new Event('change'));
        expect(service.systemDark()).toBe(true);
        expect(service.touchLayout()).toBe(touch);
        expect(service.mobileLayout()).toBe(mobile);

        touchQuery.matches = !touch;
        touchQuery.events.dispatchEvent(new Event('change'));
        expect(service.systemDark()).toBe(true);
        expect(service.touchLayout()).toBe(!touch);
        expect(service.mobileLayout()).toBe(mobile);

        mobileQuery.matches = !mobile;
        mobileQuery.events.dispatchEvent(new Event('change'));
        expect(service.systemDark()).toBe(true);
        expect(service.touchLayout()).toBe(!touch);
        expect(service.mobileLayout()).toBe(!mobile);

        TestBed.resetTestingModule();
        for (const query of queries.values()) {
          expect(query.removeEventListener).toHaveBeenCalledExactlyOnceWith(
            'change',
            query.addEventListener.mock.calls[0][1],
          );
          query.matches = !query.matches;
          query.events.dispatchEvent(new Event('change'));
        }
        expect(service.systemDark()).toBe(true);
        expect(service.touchLayout()).toBe(!touch);
        expect(service.mobileLayout()).toBe(!mobile);
      },
    );
  });

  describe('preferences and lab context', () => {
    const preferences: LabPreferences = {
      version: 1,
      shellAppearance: 'system',
      shellHighContrast: true,
      locale: 'es-419',
      configuration: {
        ...DEFAULT_CONFIGURATION,
        appearance: 'light',
        palette: 'carbon',
        accent: 'iris',
      },
      localOverride: false,
    };

    it.each([false, true])(
      'restores preferences and applies the initial shell theme before rendering with dark=%s',
      (matches) => {
        const getItem = vi.fn(() => JSON.stringify(preferences));
        const setItem = vi.fn();
        const { service, documentElement } = withBrowser({
          localStorage: { getItem, setItem },
          matchMedia: (media: string) =>
            media === '(prefers-color-scheme: dark)'
              ? {
                  matches,
                  addEventListener: vi.fn(),
                  removeEventListener: vi.fn(),
                }
              : undefined,
        });

        expect(getItem).toHaveBeenCalledExactlyOnceWith(
          'solaris:design-lab:preferences:v1',
        );
        expect(service.initialPreferences).toEqual(preferences);
        expect(documentElement.dataset['theme']).toBe(
          matches ? 'high-contrast-dark' : 'high-contrast',
        );
        expect(documentElement.lang).toBe('es-419');
        expect(service.initialPreferences.configuration.appearance).toBe(
          'light',
        );
        expect(setItem).not.toHaveBeenCalled();
      },
    );

    it.each([null, '{', '[]', '{"version":2}', '{"version":"1"}'])(
      'falls back for missing or invalid stored data %j',
      (serialized) => {
        const getItem = vi.fn(() => serialized);
        const { service, documentElement } = withBrowser({
          localStorage: { getItem },
        });

        expect(service.initialPreferences).toEqual(DEFAULT_PREFERENCES);
        expect(documentElement.dataset['theme']).toBe('light');
        expect(documentElement.lang).toBe('en-US');
      },
    );

    it('restores valid partial preferences without accepting invalid sibling values', () => {
      const { service, documentElement } = withBrowser({
        localStorage: {
          getItem: () =>
            JSON.stringify({
              version: 1,
              shellAppearance: 'DARK',
              shellHighContrast: true,
              locale: 'pt-BR',
              configuration: { radius: 'soft', weight: 500, accent: 'iris' },
              localOverride: false,
              unexpected: 'discard',
            }),
        },
      });

      expect(service.initialPreferences).toEqual({
        ...DEFAULT_PREFERENCES,
        shellHighContrast: true,
        locale: 'pt-BR',
        configuration: {
          ...DEFAULT_CONFIGURATION,
          radius: 'soft',
          accent: 'iris',
        },
        localOverride: false,
      });
      expect(documentElement.dataset['theme']).toBe('high-contrast');
      expect(documentElement.lang).toBe('pt-BR');
    });

    it('falls back when the browser denies reading storage', () => {
      const getItem = vi.fn(() => {
        throw new Error('Storage access denied');
      });
      const { service } = withBrowser({ localStorage: { getItem } });

      expect(getItem).toHaveBeenCalledExactlyOnceWith(LAB_PREFERENCES_KEY);
      expect(service.initialPreferences).toEqual(DEFAULT_PREFERENCES);
    });

    it('survives storage getter failures for both reading and writing', () => {
      const { service } = withBrowser({
        get localStorage() {
          throw new Error('Storage access denied');
        },
      });

      expect(service.initialPreferences).toEqual(DEFAULT_PREFERENCES);
      expect(() => service.persistPreferences(preferences)).not.toThrow();
    });

    it('serializes every preference under the versioned key for a lossless restore', () => {
      const getItem = vi.fn(() => null);
      const setItem = vi.fn();
      const { service } = withBrowser({
        localStorage: { getItem, setItem },
      });

      service.persistPreferences(preferences);

      expect(setItem).toHaveBeenCalledExactlyOnceWith(
        'solaris:design-lab:preferences:v1',
        JSON.stringify(preferences),
      );
      expect(restorePreferences(setItem.mock.calls[0][1])).toEqual(preferences);
      expect(service.initialPreferences).toEqual(DEFAULT_PREFERENCES);
    });

    it('ignores a denied storage write without discarding the live context', () => {
      const setItem = vi.fn(() => {
        throw new Error('Quota exceeded');
      });
      const { service, documentElement } = withBrowser({
        localStorage: { getItem: () => null, setItem },
      });

      service.applyLabContext('high-contrast-dark', 'pt-BR');

      expect(() => service.persistPreferences(preferences)).not.toThrow();
      expect(setItem).toHaveBeenCalledExactlyOnceWith(
        LAB_PREFERENCES_KEY,
        JSON.stringify(preferences),
      );
      expect(documentElement.dataset['theme']).toBe('high-contrast-dark');
      expect(documentElement.lang).toBe('pt-BR');
    });

    it.each([
      ['light', 'en-US'],
      ['dark', 'pt-BR'],
      ['high-contrast', 'es-419'],
      ['high-contrast-dark', 'en-US'],
    ] as const)(
      'applies %s and %s to HTML without changing preview preferences',
      (theme, locale) => {
        const { service, documentElement } = withBrowser({});
        documentElement.dataset['unrelated'] = 'preserved';
        const initialPreferences = JSON.stringify(service.initialPreferences);

        service.applyLabContext(theme, locale);

        expect(documentElement.dataset['theme']).toBe(theme);
        expect(documentElement.lang).toBe(locale);
        expect(documentElement.dataset['unrelated']).toBe('preserved');
        expect(JSON.stringify(service.initialPreferences)).toBe(
          initialPreferences,
        );
        expect(service.initialPreferences.configuration).toEqual(
          DEFAULT_CONFIGURATION,
        );
      },
    );

    it.each([
      ['en-US', 'Solaris Design Lab — Foundations'],
      ['pt-BR', 'Solaris Design Lab — Fundamentos'],
      ['es-419', 'Solaris Design Lab — Fundamentos'],
    ] as const)(
      'applies the exact localized tab title for %s and preserves it when omitted',
      (locale, title) => {
        const { service, documentElement, browserDocument } = withBrowser({});
        expect(browserDocument.title).toBe('Existing document title');

        service.applyLabContext('high-contrast-dark', locale, title);

        expect(browserDocument.title).toBe(title);
        expect(documentElement.dataset['theme']).toBe('high-contrast-dark');
        expect(documentElement.lang).toBe(locale);

        service.applyLabContext('light', 'en-US');

        expect(browserDocument.title).toBe(title);
        expect(documentElement.dataset['theme']).toBe('light');
        expect(documentElement.lang).toBe('en-US');
      },
    );

    it('handles a browser document without a window', async () => {
      const { service } = withBrowser(null);

      expect(service.initialPreferences).toEqual(DEFAULT_PREFERENCES);
      expect(service.systemDark()).toBe(false);
      expect(service.touchLayout()).toBe(false);
      expect(service.mobileLayout()).toBe(false);
      expect(() => service.persistPreferences(preferences)).not.toThrow();
      await expect(service.copyText('candidate')).resolves.toBe(false);
    });

    it('never accesses browser APIs, storage or HTML on the server', async () => {
      const accessWindow = vi.fn(() => {
        throw new Error('Server must not access a window');
      });
      const accessHtml = vi.fn(() => {
        throw new Error('Server must not access HTML');
      });
      const readTitle = vi.fn(() => 'Existing server title');
      const writeTitle = vi.fn<(value: string) => void>();
      TestBed.configureTestingModule({
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          {
            provide: DOCUMENT,
            useValue: {
              get defaultView() {
                return accessWindow();
              },
              get documentElement() {
                return accessHtml();
              },
              get title() {
                return readTitle();
              },
              set title(value: string) {
                writeTitle(value);
              },
            },
          },
        ],
      });
      const service = TestBed.inject(LabBrowserService);

      expect(service.initialPreferences).toEqual(DEFAULT_PREFERENCES);
      expect(service.systemDark()).toBe(false);
      expect(service.touchLayout()).toBe(false);
      expect(service.mobileLayout()).toBe(false);
      expect(() => service.persistPreferences(preferences)).not.toThrow();
      expect(() =>
        service.applyLabContext(
          'high-contrast-dark',
          'pt-BR',
          'Solaris Design Lab — Fundamentos',
        ),
      ).not.toThrow();
      await expect(service.copyText('candidate')).resolves.toBe(false);
      TestBed.resetTestingModule();
      expect(accessWindow).not.toHaveBeenCalled();
      expect(accessHtml).not.toHaveBeenCalled();
      expect(readTitle).not.toHaveBeenCalled();
      expect(writeTitle).not.toHaveBeenCalled();
    });
  });
});
