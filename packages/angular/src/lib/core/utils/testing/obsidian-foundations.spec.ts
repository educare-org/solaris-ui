describe('Solaris obsidian foundations', () => {
  let lightScss = '';
  let darkScss = '';
  let highContrastScss = '';
  let shadowScss = '';
  let themeScss = '';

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
    lightScss = readFileSync(
      resolve(styles, 'token/color/_light.scss'),
      'utf8',
    );
    darkScss = readFileSync(resolve(styles, 'token/color/_dark.scss'), 'utf8');
    highContrastScss = readFileSync(
      resolve(styles, 'token/color/_high-contrast.scss'),
      'utf8',
    );
    shadowScss = readFileSync(
      resolve(styles, 'token/shadow/_shadow.scss'),
      'utf8',
    );
    themeScss = readFileSync(resolve(styles, '_theme.scss'), 'utf8');
  });

  it('keeps the seven fundamental neutral roles at their approved values', () => {
    const lightRoles: Array<[string, string]> = [
      ['--solaris-neutral-page', '#fafafa'],
      ['--solaris-neutral-sunken', '#f5f5f5'],
      ['--solaris-neutral-default', '#ffffff'],
      ['--solaris-neutral-overlay', '#ffffff'],
      ['--solaris-neutral-border-subtle', '#e0e0e0'],
      ['--solaris-neutral-text-heading', '#171717'],
      ['--solaris-neutral-text-secondary', '#666666'],
    ];
    for (const [token, value] of lightRoles) {
      expectToken(lightScss, token, value);
    }

    const darkRoles: Array<[string, string]> = [
      ['--solaris-neutral-page', '#070808'],
      ['--solaris-neutral-sunken', '#080808'],
      ['--solaris-neutral-default', '#141414'],
      ['--solaris-neutral-overlay', '#1b1b1b'],
      ['--solaris-neutral-border-subtle', '#2b2b2b'],
      ['--solaris-neutral-text-heading', '#f5f5f5'],
      ['--solaris-neutral-text-secondary', '#a1a1a1'],
    ];
    for (const [token, value] of darkRoles) {
      expectToken(darkScss, token, value);
    }
  });

  it('defines --solaris-neutral-selected with exact values in all four theme sources', () => {
    expectToken(lightScss, '--solaris-neutral-selected', '#ebebeb');
    expectToken(darkScss, '--solaris-neutral-selected', '#2b2b2b');

    const hcDarkStart = highContrastScss.indexOf(
      'solaris-high-contrast-dark-tokens',
    );
    expect(hcDarkStart).toBeGreaterThan(-1);
    const hcLightBody = highContrastScss.slice(0, hcDarkStart);
    const hcDarkBody = highContrastScss.slice(hcDarkStart);
    expectToken(hcLightBody, '--solaris-neutral-selected', '#d4d4d4');
    expectToken(hcDarkBody, '--solaris-neutral-selected', '#3a3a3a');
  });

  it('ships a light focus-ring color in the HC-dark mixin (pre-existing defect fix)', () => {
    const hcDarkStart = highContrastScss.indexOf(
      'solaris-high-contrast-dark-tokens',
    );
    expect(hcDarkStart).toBeGreaterThan(-1);
    const hcDarkBody = highContrastScss.slice(hcDarkStart);
    const focusAt = lowered(hcDarkBody).indexOf('--solaris-focus-ring-color:');
    expect(focusAt).toBeGreaterThan(-1);
    const declaration = lowered(hcDarkBody).slice(focusAt, focusAt + 80);
    expect(declaration).toContain('#ffffff');
    expect(declaration).not.toContain('#000000');
  });

  describe('shadow R2 mapping', () => {
    function block(source: string, start: string, end: string): string {
      const from = source.indexOf(start);
      expect(from).toBeGreaterThan(-1);
      const stop = source.indexOf(end, from + start.length);
      return stop === -1 ? source.slice(from) : source.slice(from, stop);
    }

    it('maps lg and xl per scheme while keeping every scale present', () => {
      const lightBlock = block(
        lowered(shadowScss),
        ':root {',
        "[data-theme='dark']",
      );
      expect(lightBlock).toContain('--solaris-shadow-lg: 0 3px 12px');
      expect(lightBlock).toContain('--solaris-shadow-xl: 0 12px 32px');

      const darkBlock = block(
        lowered(shadowScss),
        "[data-theme='dark']",
        "[data-theme='high-contrast']",
      );
      expect(darkBlock).toContain('--solaris-shadow-lg: 0 5px 16px');
      expect(darkBlock).toContain('--solaris-shadow-xl: 0 12px 32px');

      for (const scope of [lightBlock, darkBlock]) {
        for (const scale of ['xs', 'sm', 'md', 'lg', 'xl', '2xl']) {
          expect(scope).toContain(`--solaris-shadow-${scale}`);
        }
      }
    });

    it('leaves high-contrast shadows as single-layer #00000080 values', () => {
      const hcBlock = block(
        lowered(shadowScss),
        "[data-theme='high-contrast']",
        '@media',
      );
      for (const [scale, value] of [
        ['xs', '0 1px 2px #00000080'],
        ['sm', '0 1px 3px #00000080'],
        ['md', '0 4px 6px #00000080'],
        ['lg', '0 10px 15px #00000080'],
        ['xl', '0 20px 25px #00000080'],
        ['2xl', '0 25px 50px #00000080'],
      ]) {
        expect(hcBlock).toContain(`--solaris-shadow-${scale}: ${value}`);
      }
      const declarations = hcBlock
        .split('\n')
        .filter((line) => line.includes('--solaris-shadow-'));
      expect(declarations).toHaveLength(6);
      for (const declaration of declarations) {
        expect(declaration).toContain('#00000080');
        expect(declaration.split(',')).toHaveLength(1);
      }
    });
  });

  describe('overlay radius wiring', () => {
    let lib = '';
    let dialogContainerScss = '';
    let popoverPanelScss = '';

    beforeAll(async () => {
      const { readFileSync } = await import('node:fs');
      const { resolve } = await import('node:path');
      lib = resolve(
        process.cwd(),
        'packages/angular/src/lib/core/utils/testing',
        '../../../../lib',
      );
      dialogContainerScss = readFileSync(
        resolve(
          lib,
          'components/overlay/dialog/components/container/component/dialog-container.component.scss',
        ),
        'utf8',
      );
      popoverPanelScss = readFileSync(
        resolve(
          lib,
          'components/interaction/popover/component/popover-panel.component.scss',
        ),
        'utf8',
      );
    });

    it('elevates the dialog panel on the xl shadow and dialog radius tokens', () => {
      expect(dialogContainerScss).toContain(
        '--solaris-dialog-panel-shadow: var(--solaris-shadow-xl)',
      );
      expect(dialogContainerScss).toContain(
        '--solaris-dialog-panel-radius: var(--solaris-radius-dialog)',
      );
    });

    it('keeps the dialog radius override block for data-radius dialog', () => {
      expect(dialogContainerScss).toContain(":host([data-radius='dialog'])");
      const start = dialogContainerScss.indexOf(
        ":host([data-radius='dialog'])",
      );
      const blockBody = dialogContainerScss.slice(start, start + 200);
      expect(blockBody).toContain('var(--solaris-radius-dialog)');
    });

    it('rounds the popover panel on the lg radius token', () => {
      expect(popoverPanelScss).toContain(
        '--solaris-popover-radius: var(--solaris-radius-lg)',
      );
    });
  });

  it('accepts control and dialog in the theme radius gate', () => {
    const gateStart = themeScss.indexOf('$radius ==');
    expect(gateStart).toBeGreaterThan(-1);
    const gateEnd = themeScss.indexOf('--solaris-radius-default', gateStart);
    expect(gateEnd).toBeGreaterThan(gateStart);
    const gate = themeScss.slice(gateStart, gateEnd);
    for (const radius of [
      'none',
      'sm',
      'control',
      'lg',
      'dialog',
      'xl',
      '2xl',
      'full',
    ]) {
      expect(gate).toContain(radius);
    }
  });

  describe('representative token reconciliations', () => {
    let lib = '';
    let readSync: (path: string, encoding: 'utf8') => string = () => '';
    let resolveSync: (...parts: Array<string>) => string = () => '';

    function readLib(relative: string): string {
      return readSync(resolveSync(lib, relative), 'utf8');
    }

    beforeAll(async () => {
      const path = await import('node:path');
      const fs = await import('node:fs');
      readSync = fs.readFileSync as typeof readSync;
      resolveSync = path.resolve;
      lib = resolveSync(
        process.cwd(),
        'packages/angular/src/lib/core/utils/testing',
        '../../../../lib',
      );
    });

    it('rests the switch track on neutral-subtle with a secondary off thumb', () => {
      const switchScss = readLib(
        'components/forms/switch/component/switch.component.scss',
      );
      expect(switchScss).toContain(
        '--solaris-switch-track-background: var(--solaris-neutral-subtle)',
      );
      const offAt = switchScss.indexOf(':host(:not([data-checked]))');
      expect(offAt).toBeGreaterThan(-1);
      const offBody = switchScss.slice(offAt, offAt + 400);
      expect(offBody).toContain(
        '--solaris-switch-thumb-background: var(--solaris-neutral-text-secondary)',
      );
    });

    it('paints the segmented indicator with neutral-selected', () => {
      const segmentedScss = readLib(
        'components/navigation/segmented-control/component/segmented-control.component.scss',
      );
      expect(segmentedScss).toContain(
        '--solaris-segmented-indicator-background: var(--solaris-neutral-selected)',
      );
    });

    it('rests the slider track on neutral-subtle', () => {
      const sliderScss = readLib(
        'components/forms/slider/component/slider.component.scss',
      );
      expect(sliderScss).toContain(
        '--solaris-slider-track-color: var(--solaris-neutral-subtle)',
      );
    });

    it('outlines the form-field control with the strong neutral border', () => {
      const formFieldScss = readLib(
        'components/forms/form-field/component/form-field.component.scss',
      );
      expect(formFieldScss).toContain('--solaris-neutral-border-strong');
      const controlAt = formFieldScss.indexOf(
        '--solaris-form-field-control-border-color: var(',
      );
      expect(controlAt).toBeGreaterThan(-1);
      const controlBody = formFieldScss.slice(controlAt, controlAt + 120);
      expect(controlBody).toContain('--solaris-neutral-border-strong');
    });

    it('paints selected options with neutral-selected', () => {
      const optionScss = readLib(
        'components/forms/option/component/option.component.scss',
      );
      expect(optionScss).toContain(
        '--solaris-option-selected-background: var(--solaris-neutral-selected)',
      );
    });

    it('shows the focus background on focused dropdown menu items', () => {
      const itemScss = readLib(
        'components/interaction/dropdown-menu/component/dropdown-menu-item.component.scss',
      );
      const focusAt = itemScss.indexOf(':host(:focus-visible)');
      expect(focusAt).toBeGreaterThan(-1);
      const focusBody = itemScss.slice(focusAt, focusAt + 300);
      expect(focusBody).toContain(
        'var(--solaris-dropdown-menu-item-focus-background)',
      );
    });
  });
});
