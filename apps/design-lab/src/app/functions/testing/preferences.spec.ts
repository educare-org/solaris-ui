import { describe, expect, it } from 'vitest';

import {
  appearanceTheme,
  isLabAppearance,
  isLabLocale,
  resetCandidateConfiguration,
  restorePreferences,
} from '../preferences';
import {
  DEFAULT_CONFIGURATION,
  LAB_OPTIONS,
  type LabConfiguration,
} from '../../model/lab.model';
import {
  DEFAULT_PREFERENCES,
  type LabPreferences,
} from '../../model/preferences.model';

const optionKeys = Object.keys(LAB_OPTIONS) as (keyof typeof LAB_OPTIONS)[];
const customizedConfiguration: LabConfiguration = {
  appearance: 'system',
  highContrast: true,
  palette: 'carbon',
  accent: 'iris',
  typography: 'reading',
  font: 'geist',
  weight: '500',
  density: 'comfortable',
  radius: 'soft',
  border: 'defined',
  elevation: 'lifted',
};

describe('lab preference validation', () => {
  it.each(['en-US', 'pt-BR', 'es-419'])(
    'accepts the exact locale %s',
    (locale) => {
      expect(isLabLocale(locale)).toBe(true);
      expect(
        restorePreferences(JSON.stringify({ version: 1, locale })).locale,
      ).toBe(locale);
    },
  );

  it.each(
    [
      undefined,
      null,
      true,
      1,
      {},
      ['en-US'],
      '',
      'en',
      'en-us',
      'pt-br',
      'es',
      'es-ES',
      ' en-US ',
    ].map((locale) => ({ locale })),
  )('rejects an unsupported locale $locale', ({ locale }) => {
    expect(isLabLocale(locale)).toBe(false);
    expect(
      restorePreferences(JSON.stringify({ version: 1, locale })).locale,
    ).toBe('en-US');
  });

  it.each(['light', 'dark', 'system'])(
    'accepts the exact shell appearance %s',
    (shellAppearance) => {
      expect(isLabAppearance(shellAppearance)).toBe(true);
      expect(
        restorePreferences(JSON.stringify({ version: 1, shellAppearance }))
          .shellAppearance,
      ).toBe(shellAppearance);
    },
  );

  it.each(
    [undefined, null, true, 1, {}, ['dark'], '', 'DARK', ' dark '].map(
      (shellAppearance) => ({ shellAppearance }),
    ),
  )(
    'rejects an unsupported shell appearance $shellAppearance',
    ({ shellAppearance }) => {
      expect(isLabAppearance(shellAppearance)).toBe(false);
      expect(
        restorePreferences(JSON.stringify({ version: 1, shellAppearance }))
          .shellAppearance,
      ).toBe('light');
    },
  );
});

describe('restorePreferences', () => {
  it.each([null, '', '{', 'not JSON', '{"version":1,}'])(
    'falls back safely for missing or unreadable data %j',
    (serialized) => {
      expect(restorePreferences(serialized)).toEqual(DEFAULT_PREFERENCES);
    },
  );

  it.each(
    [
      null,
      [],
      [{ version: 1 }],
      'preferences',
      true,
      1,
      {},
      { version: '1' },
      { version: 0 },
      { version: 2 },
    ].map((payload) => ({ payload })),
  )('rejects an unsupported payload $payload', ({ payload }) => {
    expect(restorePreferences(JSON.stringify(payload))).toEqual(
      DEFAULT_PREFERENCES,
    );
  });

  it('restores a complete serialized preference set without losing independent contexts', () => {
    const preferences: LabPreferences = {
      version: 1,
      shellAppearance: 'dark',
      shellHighContrast: false,
      locale: 'pt-BR',
      configuration: customizedConfiguration,
      localOverride: false,
    };

    expect(restorePreferences(JSON.stringify(preferences))).toEqual(
      preferences,
    );
  });

  it('fills missing fields while preserving each valid partial choice', () => {
    expect(
      restorePreferences(
        JSON.stringify({
          version: 1,
          locale: 'es-419',
          shellHighContrast: true,
          configuration: { accent: 'cobalt', density: 'normal' },
          localOverride: false,
        }),
      ),
    ).toEqual({
      ...DEFAULT_PREFERENCES,
      locale: 'es-419',
      shellHighContrast: true,
      configuration: {
        ...DEFAULT_CONFIGURATION,
        accent: 'cobalt',
        density: 'normal',
      },
      localOverride: false,
    });
  });

  it.each(optionKeys)(
    'restores every supported configuration option for %s',
    (key) => {
      for (const value of LAB_OPTIONS[key]) {
        const restored = restorePreferences(
          JSON.stringify({ version: 1, configuration: { [key]: value } }),
        );

        expect(restored.configuration).toEqual({
          ...DEFAULT_CONFIGURATION,
          [key]: value,
        });
      }
    },
  );

  it.each(optionKeys)(
    'rejects invalid %s values without discarding valid sibling fields',
    (key) => {
      for (const invalid of [
        null,
        false,
        500,
        [],
        {},
        '',
        'unsupported',
        'DARK',
        ' dark ',
        '__proto__',
      ]) {
        const restored = restorePreferences(
          JSON.stringify({
            version: 1,
            locale: 'pt-BR',
            configuration: {
              ...customizedConfiguration,
              [key]: invalid,
            },
          }),
        );

        expect(restored.locale).toBe('pt-BR');
        expect(restored.configuration).toEqual({
          ...customizedConfiguration,
          [key]: DEFAULT_CONFIGURATION[key],
        });
      }
    },
  );

  it.each(
    [null, [], 'dark', true, 42].map((configuration) => ({ configuration })),
  )(
    'ignores an invalid configuration container $configuration without losing shell preferences',
    ({ configuration }) => {
      expect(
        restorePreferences(
          JSON.stringify({
            version: 1,
            shellAppearance: 'dark',
            locale: 'es-419',
            configuration,
          }),
        ),
      ).toEqual({
        ...DEFAULT_PREFERENCES,
        shellAppearance: 'dark',
        locale: 'es-419',
      });
    },
  );

  it.each([false, true])(
    'preserves explicit boolean choices %s including local override',
    (value) => {
      expect(
        restorePreferences(
          JSON.stringify({
            version: 1,
            shellHighContrast: value,
            configuration: { highContrast: value },
            localOverride: value,
          }),
        ),
      ).toEqual({
        ...DEFAULT_PREFERENCES,
        shellHighContrast: value,
        configuration: { ...DEFAULT_CONFIGURATION, highContrast: value },
        localOverride: value,
      });
    },
  );

  it.each([null, 'true', 'false', 0, 1, [], {}].map((value) => ({ value })))(
    'does not coerce invalid boolean choices $value',
    ({ value }) => {
      expect(
        restorePreferences(
          JSON.stringify({
            version: 1,
            shellHighContrast: value,
            configuration: { highContrast: value },
            localOverride: value,
          }),
        ),
      ).toEqual(DEFAULT_PREFERENCES);
    },
  );

  it('drops unknown payload and configuration fields', () => {
    const restored = restorePreferences(
      '{"version":1,"locale":"pt-BR","unknown":"discard",' +
        '"__proto__":{"polluted":true},' +
        '"configuration":{"accent":"iris","unknown":"discard",' +
        '"constructor":"discard","__proto__":{"polluted":true}}}',
    );

    expect(restored).toEqual({
      ...DEFAULT_PREFERENCES,
      locale: 'pt-BR',
      configuration: { ...DEFAULT_CONFIGURATION, accent: 'iris' },
    });
    expect(Object.keys(restored).sort()).toEqual(
      Object.keys(DEFAULT_PREFERENCES).sort(),
    );
    expect(Object.keys(restored.configuration).sort()).toEqual(
      Object.keys(DEFAULT_CONFIGURATION).sort(),
    );
    expect(Object.getPrototypeOf(restored.configuration)).toBe(
      Object.prototype,
    );
    expect(restored.configuration).not.toHaveProperty('polluted');
  });

  it('does not mutate the defaults while restoring successive experiments', () => {
    const defaults = JSON.stringify(DEFAULT_PREFERENCES);

    restorePreferences(
      JSON.stringify({
        version: 1,
        configuration: customizedConfiguration,
        shellHighContrast: true,
        locale: 'es-419',
        localOverride: false,
      }),
    );

    expect(JSON.stringify(DEFAULT_PREFERENCES)).toBe(defaults);
    expect(restorePreferences('{"version":1}')).toEqual(DEFAULT_PREFERENCES);
  });
});

describe('appearanceTheme', () => {
  it.each([
    ['light', false, false, 'light'],
    ['light', false, true, 'light'],
    ['light', true, false, 'high-contrast'],
    ['light', true, true, 'high-contrast'],
    ['dark', false, false, 'dark'],
    ['dark', false, true, 'dark'],
    ['dark', true, false, 'high-contrast-dark'],
    ['dark', true, true, 'high-contrast-dark'],
    ['system', false, false, 'light'],
    ['system', false, true, 'dark'],
    ['system', true, false, 'high-contrast'],
    ['system', true, true, 'high-contrast-dark'],
  ] as const)(
    'maps %s / HC=%s / system dark=%s to the Solaris theme %s',
    (appearance, highContrast, systemDark, theme) => {
      expect(appearanceTheme(appearance, highContrast, systemDark)).toBe(theme);
    },
  );
});

describe('resetCandidateConfiguration', () => {
  it.each(LAB_OPTIONS.appearance)(
    'preserves preview appearance %s and contrast while resetting experimental choices',
    (appearance) => {
      for (const highContrast of [false, true]) {
        const configuration = Object.freeze({
          ...customizedConfiguration,
          appearance,
          highContrast,
        });

        const reset = resetCandidateConfiguration(configuration);

        expect(reset).toEqual({
          ...DEFAULT_CONFIGURATION,
          appearance,
          highContrast,
        });
        expect(configuration).toEqual({
          ...customizedConfiguration,
          appearance,
          highContrast,
        });
      }
    },
  );
});
