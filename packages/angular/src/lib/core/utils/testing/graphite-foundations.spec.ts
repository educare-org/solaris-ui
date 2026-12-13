describe('Solaris graphite preset foundations', () => {
  let graphiteScss = '';
  let presetScss = '';
  let themeScss = '';
  let colorIndexScss = '';
  let lightScss = '';

  function lowered(source: string): string {
    return source.toLowerCase();
  }

  function expectToken(source: string, token: string, value: string): void {
    expect(lowered(source)).toContain(`${token}: ${value}`);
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
  });

  it('keeps graphite achromatic neutrals at their recovered prototype values', () => {
    const lightStart = graphiteScss.indexOf('solaris-graphite-light-tokens');
    const darkStart = graphiteScss.indexOf('solaris-graphite-dark-tokens');
    const lightBody = graphiteScss.slice(lightStart, darkStart);
    expectToken(lightBody, '--solaris-neutral-sunken', '#f2f2f2');
    expectToken(lightBody, '--solaris-neutral-text-heading', '#141414');
    expectToken(lightBody, '--solaris-neutral-text-secondary', '#616161');
    expectToken(lightBody, '--solaris-neutral-border-subtle', '#d9d9d9');
    expectToken(lightBody, '--solaris-neutral-border-strong', '#6e6e6e');

    const darkBody = graphiteScss.slice(darkStart);
    expectToken(darkBody, '--solaris-neutral-page', '#141414');
    expectToken(darkBody, '--solaris-neutral-default', '#1f1f1f');
    expectToken(darkBody, '--solaris-neutral-overlay', '#1f1f1f');
    expectToken(darkBody, '--solaris-neutral-text-heading', '#fafafa');
    expectToken(darkBody, '--solaris-neutral-text-secondary', '#b8b8b8');
    expectToken(darkBody, '--solaris-neutral-border-strong', '#a3a3a3');
  });

  it('defines a monochromatic primary with full solid and soft states', () => {
    for (const [token, value] of [
      ['--solaris-primary-solid', '#000000'],
      ['--solaris-primary-solid-hover', '#2e2e2e'],
      ['--solaris-primary-solid-active', '#404040'],
      ['--solaris-primary-soft', '#f2f2f2'],
      ['--solaris-primary-border', '#d9d9d9'],
      ['--solaris-primary-foreground', '#141414'],
      ['--solaris-primary-on-solid', '#ffffff'],
      ['--solaris-focus-ring-color', '#000000'],
    ] as Array<[string, string]>) {
      expectToken(graphiteScss, token, value);
    }
    expectToken(graphiteScss, '--solaris-primary-solid', '#ffffff');
    expectToken(graphiteScss, '--solaris-primary-on-solid', '#000000');
    expectToken(graphiteScss, '--solaris-focus-ring-color', '#ffffff');
  });

  it('keeps high-contrast neutrals untouched and overrides only the primary', () => {
    const hcStart = graphiteScss.indexOf(
      'solaris-graphite-high-contrast-tokens',
    );
    const hcDarkStart = graphiteScss.indexOf(
      'solaris-graphite-high-contrast-dark-tokens',
    );
    expect(hcStart).toBeGreaterThan(-1);
    expect(hcDarkStart).toBeGreaterThan(hcStart);
    const hcBody = graphiteScss.slice(hcStart, hcDarkStart);
    const hcDarkBody = graphiteScss.slice(hcDarkStart);
    expect(hcBody).not.toContain('--solaris-neutral-text-body');
    expect(hcDarkBody).not.toContain('--solaris-neutral-text-body');
    expectToken(hcBody, '--solaris-primary-solid', '#000000');
    expectToken(hcBody, '--solaris-primary-border', '#404040');
    expectToken(hcDarkBody, '--solaris-primary-solid', '#ffffff');
    expectToken(hcDarkBody, '--solaris-primary-border', '#b8b8b8');
  });

  it('preserves every chromatic family by inheriting instead of redefining', () => {
    for (const family of [
      'success',
      'warning',
      'danger',
      'info',
      'accent',
      'violet',
      'cyan',
      'pink',
    ]) {
      expect(lowered(graphiteScss)).not.toContain(`--solaris-${family}-solid`);
    }
  });

  it('emits global and nested preset scopes for all four appearances', () => {
    for (const selector of [
      "[data-preset='graphite']:not([data-theme])",
      "[data-preset='graphite'][data-theme='light']",
      "[data-preset='graphite'][data-theme='dark']",
      "[data-preset='graphite'][data-theme='high-contrast']",
      "[data-preset='graphite'][data-theme='high-contrast-dark']",
      "[data-theme='dark'] [data-preset='graphite']:not([data-theme])",
      "[data-theme='high-contrast'] [data-preset='graphite']:not([data-theme])",
      '(prefers-contrast: high)',
      '@media (prefers-color-scheme: dark)',
      "[data-preset='obsidian']:not([data-theme])",
      "[data-preset='obsidian'][data-theme='dark']",
      "[data-preset='obsidian'][data-theme='high-contrast-dark']",
    ]) {
      expect(presetScss).toContain(selector);
    }
    expect(presetScss).toContain('solaris-graphite-light-tokens');
    expect(presetScss).toContain('solaris-graphite-dark-tokens');
    expect(presetScss).toContain('solaris-light-tokens');
    expect(presetScss).toContain('solaris-dark-tokens');
    expect(presetScss).toContain('color-scheme: light');
    expect(presetScss).toContain('color-scheme: dark');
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
