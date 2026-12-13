describe('Solaris graphite preset foundations', () => {
  let graphiteScss = '';
  let prototypesScss = '';
  let presetScss = '';
  let themeScss = '';
  let colorIndexScss = '';
  let lightScss = '';
  let darkScss = '';
  let highContrastScss = '';

  function lowered(source: string): string {
    return source.toLowerCase();
  }

  function parseTokenMap(source: string, mapName: string): Map<string, string> {
    const marker = `$${mapName}: (`;
    const start = source.indexOf(marker);
    if (start < 0) {
      throw new Error(`map $${mapName} not found`);
    }
    const open = source.indexOf('(', start);
    let depth = 0;
    for (let index = open; index < source.length; index += 1) {
      if (source[index] === '(') {
        depth += 1;
      } else if (source[index] === ')') {
        depth -= 1;
        if (depth === 0) {
          const body = source.slice(open + 1, index);
          const entries = new Map<string, string>();
          const pattern = /'([\w-]+)'\s*:\s*([^,;]+)[,;]/g;
          let match: RegExpExecArray | null;
          while ((match = pattern.exec(body)) !== null) {
            entries.set(`--solaris-${match[1]}`, match[2].trim());
          }
          return entries;
        }
      }
    }
    throw new Error(`unbalanced map $${mapName}`);
  }

  function parseMixin(source: string, mixinName: string): Map<string, string> {
    const marker = `@mixin ${mixinName}`;
    const start = source.indexOf(marker);
    if (start < 0) {
      throw new Error(`mixin ${mixinName} not found`);
    }
    let depth = 0;
    let opened = false;
    for (let index = start; index < source.length; index += 1) {
      if (source[index] === '{') {
        depth += 1;
        opened = true;
      } else if (source[index] === '}') {
        depth -= 1;
        if (opened && depth === 0) {
          const body = source.slice(start, index + 1);
          const entries = new Map<string, string>();
          const pattern = /--([\w-]+)\s*:\s*([^;]+);/g;
          let match: RegExpExecArray | null;
          while ((match = pattern.exec(body)) !== null) {
            entries.set(`--${match[1]}`, match[2].trim());
          }
          return entries;
        }
      }
    }
    throw new Error(`unbalanced braces in ${mixinName}`);
  }

  function parseStringList(source: string, listName: string): Array<string> {
    const marker = `$${listName}: (`;
    const start = source.indexOf(marker);
    if (start < 0) {
      throw new Error(`list $${listName} not found`);
    }
    const open = source.indexOf('(', start);
    let depth = 0;
    for (let index = open; index < source.length; index += 1) {
      if (source[index] === '(') {
        depth += 1;
      } else if (source[index] === ')') {
        depth -= 1;
        if (depth === 0) {
          const body = source.slice(open + 1, index);
          const names: Array<string> = [];
          const pattern = /'([\w-]+)'/g;
          let match: RegExpExecArray | null;
          while ((match = pattern.exec(body)) !== null) {
            names.push(match[1]);
          }
          return names;
        }
      }
    }
    throw new Error(`unbalanced list $${listName}`);
  }

  beforeAll(async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const styles = resolve(
      process.cwd(),
      'packages/angular/src/lib/core/utils/testing',
      '../../../../styles',
    );
    graphiteScss = readFileSync(
      resolve(styles, 'token/color/_graphite.scss'),
      'utf8',
    );
    prototypesScss = readFileSync(
      resolve(styles, 'token/color/_preset-prototypes.scss'),
      'utf8',
    );
    presetScss = readFileSync(resolve(styles, '_preset-graphite.scss'), 'utf8');
    themeScss = readFileSync(resolve(styles, '_theme.scss'), 'utf8');
    colorIndexScss = readFileSync(
      resolve(styles, 'token/color/_index.scss'),
      'utf8',
    );
    lightScss = readFileSync(
      resolve(styles, 'token/color/_light.scss'),
      'utf8',
    );
    darkScss = readFileSync(resolve(styles, 'token/color/_dark.scss'), 'utf8');
    highContrastScss = readFileSync(
      resolve(styles, 'token/color/_high-contrast.scss'),
      'utf8',
    );
  });

  it('keeps graphite achromatic neutrals at their recovered prototype values', () => {
    const light = parseTokenMap(graphiteScss, 'graphite-light-tokens');
    expect(light.get('--solaris-neutral-sunken')).toBe('#f2f2f2');
    expect(light.get('--solaris-neutral-text-heading')).toBe('#141414');
    expect(light.get('--solaris-neutral-text-secondary')).toBe('#616161');
    expect(light.get('--solaris-neutral-border-subtle')).toBe('#d9d9d9');
    expect(light.get('--solaris-neutral-border-strong')).toBe('#6e6e6e');

    const dark = parseTokenMap(graphiteScss, 'graphite-dark-tokens');
    expect(dark.get('--solaris-neutral-page')).toBe('#141414');
    expect(dark.get('--solaris-neutral-default')).toBe('#1f1f1f');
    expect(dark.get('--solaris-neutral-overlay')).toBe('#1f1f1f');
    expect(dark.get('--solaris-neutral-text-heading')).toBe('#fafafa');
    expect(dark.get('--solaris-neutral-text-secondary')).toBe('#b8b8b8');
    expect(dark.get('--solaris-neutral-border-strong')).toBe('#a3a3a3');
  });

  it('defines a monochromatic primary with full solid and soft states', () => {
    const light = parseTokenMap(graphiteScss, 'graphite-light-tokens');
    expect(light.get('--solaris-primary-solid')).toBe('#000000');
    expect(light.get('--solaris-primary-solid-hover')).toBe('#2e2e2e');
    expect(light.get('--solaris-primary-solid-active')).toBe('#404040');
    expect(light.get('--solaris-primary-soft')).toBe('#f2f2f2');
    expect(light.get('--solaris-primary-border')).toBe('#d9d9d9');
    expect(light.get('--solaris-primary-foreground')).toBe('#141414');
    expect(light.get('--solaris-primary-on-solid')).toBe('#ffffff');
    expect(light.get('--solaris-focus-ring-color')).toBe('#000000');

    const dark = parseTokenMap(graphiteScss, 'graphite-dark-tokens');
    expect(dark.get('--solaris-primary-solid')).toBe('#ffffff');
    expect(dark.get('--solaris-primary-on-solid')).toBe('#000000');
    expect(dark.get('--solaris-focus-ring-color')).toBe('#ffffff');
  });

  it('keeps graphite non-deltas identical to the base theme', () => {
    const lightBase = parseMixin(lightScss, 'solaris-light-tokens');
    const cases: Array<[string, string, Map<string, string>]> = [
      ['graphite-light-tokens', 'graphite-light-deltas', lightBase],
      [
        'graphite-dark-tokens',
        'graphite-dark-deltas',
        parseMixin(darkScss, 'solaris-dark-tokens'),
      ],
      [
        'graphite-high-contrast-tokens',
        'graphite-high-contrast-deltas',
        parseMixin(highContrastScss, 'solaris-high-contrast-tokens'),
      ],
      [
        'graphite-high-contrast-dark-tokens',
        'graphite-high-contrast-dark-deltas',
        parseMixin(highContrastScss, 'solaris-high-contrast-dark-tokens'),
      ],
    ];
    for (const [mapName, deltasName, baseTokens] of cases) {
      const deltas = new Set(parseStringList(graphiteScss, deltasName));
      const total = parseTokenMap(graphiteScss, mapName);
      expect(total.size).toBe(57);
      for (const [token, value] of total) {
        const short = token.replace('--solaris-', '');
        if (deltas.has(short)) {
          continue;
        }
        const expected = baseTokens.get(token) ?? lightBase.get(token);
        expect(expected).toBeDefined();
        expect(value).toBe(expected);
      }
    }
  });

  it('keeps the delta mixins as the tooling contract over a total map', () => {
    for (const [deltas, map] of [
      ['graphite-light-deltas', 'graphite-light-tokens'],
      ['graphite-dark-deltas', 'graphite-dark-tokens'],
      ['graphite-high-contrast-deltas', 'graphite-high-contrast-tokens'],
      [
        'graphite-high-contrast-dark-deltas',
        'graphite-high-contrast-dark-tokens',
      ],
    ]) {
      const names = parseStringList(graphiteScss, deltas);
      const total = parseTokenMap(graphiteScss, map);
      expect(names.length).toBeGreaterThan(0);
      for (const name of names) {
        expect(total.has(`--solaris-${name}`)).toBe(true);
      }
      expect(graphiteScss).toContain(`@each $name in $${deltas}`);
    }
    expect(graphiteScss).toContain('@mixin solaris-graphite-light-tokens');
    expect(graphiteScss).toContain('@mixin solaris-graphite-dark-tokens');
    expect(graphiteScss).toContain(
      '@mixin solaris-graphite-high-contrast-tokens',
    );
    expect(graphiteScss).toContain(
      '@mixin solaris-graphite-high-contrast-dark-tokens',
    );
  });

  it('drives the success, warning and danger families with graphite ramps', () => {
    const light = parseTokenMap(graphiteScss, 'graphite-light-tokens');
    expect(light.get('--solaris-success-solid')).toBe('#19734a');
    expect(light.get('--solaris-success-solid-hover')).toBe('#155f3e');
    expect(light.get('--solaris-success-solid-active')).toBe('#114e33');
    expect(light.get('--solaris-success-soft')).toBe('#e7f4ec');
    expect(light.get('--solaris-success-border')).toBe('#9ed4ae');
    expect(light.get('--solaris-success-foreground')).toBe('#14532d');
    expect(light.get('--solaris-success-on-solid')).toBe('#ffffff');
    expect(light.get('--solaris-warning-solid')).toBe('#facc15');
    expect(light.get('--solaris-warning-foreground')).toBe('#5f4d06');
    expect(light.get('--solaris-warning-on-solid')).toBe('#141414');
    expect(light.get('--solaris-danger-solid')).toBe('#b92b37');
    expect(light.get('--solaris-danger-solid-deep')).toBe('#6e1420');
    expect(light.get('--solaris-danger-foreground')).toBe('#8f1d24');
    expect(light.get('--solaris-danger-on-solid')).toBe('#ffffff');

    const dark = parseTokenMap(graphiteScss, 'graphite-dark-tokens');
    expect(dark.get('--solaris-success-solid')).toBe('#4dd990');
    expect(dark.get('--solaris-success-soft')).toBe('#123f1e');
    expect(dark.get('--solaris-success-foreground')).toBe('#d9fbe3');
    expect(dark.get('--solaris-warning-solid')).toBe('#f5bc3d');
    expect(dark.get('--solaris-warning-foreground')).toBe('#fde9b8');
    expect(dark.get('--solaris-warning-on-solid')).toBe('#1a1503');
    expect(dark.get('--solaris-danger-solid')).toBe('#ff7885');
    expect(dark.get('--solaris-danger-soft')).toBe('#4c0a0e');
    expect(dark.get('--solaris-danger-foreground')).toBe('#ffc9c9');
    expect(dark.get('--solaris-danger-on-solid')).toBe('#000000');
  });

  it('preserves the remaining chromatic families by inheriting instead of redefining', () => {
    for (const family of ['info', 'accent', 'violet', 'cyan', 'pink']) {
      expect(lowered(graphiteScss)).not.toContain(`'${family}-solid'`);
      expect(lowered(prototypesScss)).not.toContain(`'${family}-solid'`);
      expect(lowered(presetScss)).not.toContain(`--solaris-${family}-solid`);
    }
  });

  it('never encodes the theme through distant ancestor selectors', () => {
    expect(presetScss).not.toContain("[data-theme='dark'] [data-preset=");
    expect(presetScss).not.toContain("[data-theme='light'] [data-preset=");
    expect(presetScss).not.toContain(
      "[data-theme='high-contrast'] [data-preset=",
    );
    expect(presetScss).not.toContain(
      "[data-theme='high-contrast-dark'] [data-preset=",
    );
  });

  it('publishes per-theme prototypes for both presets and the system default', () => {
    for (const selector of [
      'preset-prototypes(',
      'graphite.$graphite-light-tokens',
      'graphite.$graphite-dark-tokens',
      'graphite.$graphite-high-contrast-tokens',
      'graphite.$graphite-high-contrast-dark-tokens',
      'prototypes.$obsidian-light',
      'prototypes.$obsidian-dark',
      'prototypes.$obsidian-high-contrast',
      'prototypes.$obsidian-high-contrast-dark',
      '@media (prefers-color-scheme: dark)',
      '@media (prefers-contrast: more)',
      ':root:not([data-theme])',
      '[data-theme=',
      'color-scheme: light',
      'color-scheme: dark',
    ]) {
      expect(presetScss).toContain(selector);
    }
    expect(prototypesScss).toContain('--solaris-graphite-#{$name}');
    expect(prototypesScss).toContain('--solaris-obsidian-#{$name}');
    expect(presetScss).not.toContain('preset-graphite');
  });

  it('aliases every driven token on roots and theme scopes so the closest theme wins', () => {
    expect(prototypesScss).toContain('@mixin preset-aliases');
    expect(prototypesScss).toContain(
      '--solaris-#{$name}: var(--solaris-#{$preset}-#{$name})',
    );
    const aliasUses = presetScss.match(/preset-aliases\('/g) ?? [];
    expect(aliasUses.length).toBe(4);
    expect(presetScss).toContain("[data-preset='graphite']");
    expect(presetScss).toContain("[data-preset='obsidian']");
    expect(presetScss).toContain(':where([data-preset=');
    expect(presetScss).toContain('Plain descendants inherit');
    for (const token of [
      'neutral-page',
      'neutral-text-body',
      'primary-solid',
      'primary-soft',
      'focus-ring-color',
      'success-solid',
      'warning-solid',
      'danger-solid',
    ]) {
      const graphite = parseTokenMap(graphiteScss, 'graphite-light-tokens');
      expect(graphite.has(`--solaris-${token}`)).toBe(true);
    }
  });

  it('restores a coherent obsidian base before any delta', () => {
    const lightBase = parseMixin(lightScss, 'solaris-light-tokens');
    const darkBase = parseMixin(darkScss, 'solaris-dark-tokens');
    const hcBase = parseMixin(highContrastScss, 'solaris-high-contrast-tokens');
    const hcDarkBase = parseMixin(
      highContrastScss,
      'solaris-high-contrast-dark-tokens',
    );
    const cases: Array<[string, Map<string, string>]> = [
      ['obsidian-light', lightBase],
      ['obsidian-dark', darkBase],
      ['obsidian-high-contrast', hcBase],
      ['obsidian-high-contrast-dark', hcDarkBase],
    ];
    const hcLightInheritedFallbacks: Record<string, Record<string, string>> = {
      'obsidian-light': {
        'primary-light': '#798eda',
        'primary-dark': '#2c418d',
      },
      'obsidian-dark': {
        'primary-light': '#8096e0',
        'primary-dark': '#334a94',
      },
      'obsidian-high-contrast': {
        'primary-light': '#798eda',
        'primary-dark': '#2c418d',
        'success-light': '#70bf81',
        'success-dark': '#247335',
        'warning-light': '#f5de52',
        'warning-dark': '#a99206',
        'danger-light': '#e7666c',
        'danger-dark': '#9a1a20',
      },
      'obsidian-high-contrast-dark': {
        'primary-light': '#b1c2ff',
        'primary-dark': '#6476b3',
      },
    };
    const focusExpectations: Record<string, string> = {
      'obsidian-light': '#3f5dca',
      'obsidian-dark': '#467ae3',
      'obsidian-high-contrast': '#000000',
      'obsidian-high-contrast-dark': '#ffffff',
    };
    for (const [mapName, baseTokens] of cases) {
      const prototypes = parseTokenMap(prototypesScss, mapName);
      expect(prototypes.size).toBe(57);
      for (const [token, value] of prototypes) {
        const baseName = token.replace('--solaris-obsidian-', '--solaris-');
        const short = baseName.replace('--solaris-', '');
        if (short === 'focus-ring-color') {
          expect(value).toBe(focusExpectations[mapName]);
          continue;
        }
        const expected =
          baseTokens.get(baseName) ??
          hcLightInheritedFallbacks[mapName]?.[short];
        expect(expected).toBeDefined();
        expect(value).toBe(expected);
      }
    }
  });

  it('adapts graphite geometry and typography without touching the scales', () => {
    expect(presetScss).toContain('--solaris-radius-control: 4px');
    expect(presetScss).toContain('--solaris-radius-control: 6px');
    expect(presetScss).toContain("'Instrument Sans'");
    expect(presetScss).toContain("'IBM Plex Mono'");
    expect(presetScss).toContain("'Geist Sans'");
    expect(presetScss).toContain("'Geist Mono'");
    expect(lowered(presetScss)).not.toContain('--solaris-radius-sm:');
    expect(lowered(presetScss)).not.toContain('--solaris-font-size-');
  });

  it('records the configured preset default without changing other defaults', () => {
    expect(themeScss).toContain('--solaris-preset-default');
    expect(themeScss).toContain('$preset');
    expect(themeScss).toContain('preset: null');
    expect(themeScss).toContain('--solaris-density-default');
    expect(themeScss).not.toContain('preset-graphite');
  });

  it('keeps the graphite entry opt-in instead of forwarding it globally', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const entry = readFileSync(
      resolve(
        process.cwd(),
        'packages/angular/src/lib/core/utils/testing',
        '../../../../styles/_index.scss',
      ),
      'utf8',
    );
    expect(entry).not.toContain('preset-graphite');
  });

  it('exposes graphite through the color barrel without touching light', () => {
    expect(colorIndexScss).toContain("@forward 'graphite'");
    expect(lightScss).toContain('--solaris-primary-solid: #3f5dca');
  });
});
