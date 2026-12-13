import { signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  provideSolarisTesting,
  SolarisSelectComponent,
  SolarisTranslateService,
} from '@solaris-ui/angular';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from 'vitest';

import { DesignLab } from '../design-lab';
import { DEFAULT_CONFIGURATION } from '../../model/lab.model';
import { LabBrowserService } from '../../service/lab-browser.service';
import {
  DEFAULT_PREFERENCES,
  LAB_PREFERENCES_KEY,
  type LabLocale,
  type LabPreferences,
  type LabTheme,
} from '../../model/preferences.model';
import { LAB_TRANSLATIONS } from '../../translation';

describe('DesignLab', () => {
  let fixture: ComponentFixture<DesignLab>;
  let root: HTMLElement;
  let globalState: string;
  let exportGeometryInstalled: boolean;
  let browser: {
    systemDark: WritableSignal<boolean>;
    touchLayout: WritableSignal<boolean>;
    mobileLayout: WritableSignal<boolean>;
    initialPreferences: LabPreferences;
    applyLabContext: Mock<
      (theme: LabTheme, locale: LabLocale, title?: string) => void
    >;
    persistPreferences: Mock<(preferences: LabPreferences) => void>;
    copyText: Mock<(value: string) => Promise<boolean>>;
  };

  function readGlobalState(): string {
    return JSON.stringify({
      html: document.documentElement
        .getAttributeNames()
        .map((name) => [name, document.documentElement.getAttribute(name)]),
      body: document.body
        .getAttributeNames()
        .map((name) => [name, document.body.getAttribute(name)]),
      title: document.title,
      persistedTheme: localStorage.getItem('solaris-theme'),
      persistedContrast: localStorage.getItem('solaris-high-contrast'),
      persistedLocale: localStorage.getItem('solaris:locale'),
      persistedLab: localStorage.getItem(LAB_PREFERENCES_KEY),
    });
  }

  function element<T extends HTMLElement = HTMLElement>(selector: string): T {
    const found = root.querySelector<T>(selector);
    if (!found) throw new Error(`Missing test element: ${selector}`);
    return found;
  }

  function selectComponent(id: string): SolarisSelectComponent {
    const control = fixture.debugElement
      .queryAll(By.directive(SolarisSelectComponent))
      .find((item) => item.nativeElement.id === id);
    if (!control) throw new Error(`Missing select: ${id}`);
    return control.componentInstance as SolarisSelectComponent;
  }

  function select(id: string, value: string): void {
    selectComponent(id).valueChange.emit(value);
    fixture.detectChanges();
    const label = TestBed.inject(SolarisTranslateService).translate(
      `design-lab.${id === 'lab-language' ? 'locale' : 'option'}.${value}`,
    );
    expect(selectedLabel(id)).toBe(label);
  }

  function selectedLabel(id: string): string {
    return (
      element(`#${id} .solaris-select__value-text`).textContent?.trim() ?? ''
    );
  }

  function inspectorOrder(): string[] {
    return Array.from(
      root.querySelectorAll<HTMLElement>(
        'main.lab__main, #experiment-controls',
      ),
      (region) => region.id,
    );
  }

  function click(selector: string): void {
    element(selector).click();
    fixture.detectChanges();
  }

  function openExport(): void {
    if (root.querySelector('.export-panel')) return;
    if (!exportGeometryInstalled) {
      const getClientRects = Element.prototype.getClientRects;
      // Exception: browser workaround — provide jsdom geometry before rendering triggers CDK auto-capture.
      vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(
        function (this: Element) {
          return this.matches('.export-panel #experiment-json')
            ? ([new DOMRect(0, 0, 240, 160)] as unknown as DOMRectList)
            : getClientRects.call(this);
        },
      );
      exportGeometryInstalled = true;
    }
    click('.intro__bottom button');
  }

  function exportSnapshot() {
    openExport();
    return JSON.parse(element<HTMLTextAreaElement>('#experiment-json').value);
  }

  beforeEach(async () => {
    exportGeometryInstalled = false;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('offline in unit tests');
      }),
    );
    browser = {
      systemDark: signal(false),
      touchLayout: signal(false),
      mobileLayout: signal(false),
      initialPreferences: DEFAULT_PREFERENCES,
      applyLabContext: vi.fn(),
      persistPreferences: vi.fn(),
      copyText: vi
        .fn<(value: string) => Promise<boolean>>()
        .mockResolvedValue(true),
    };
    await TestBed.configureTestingModule({
      imports: [DesignLab],
      providers: [
        provideSolarisTesting({
          theme: { density: 'compact' },
          translate: {
            locale: 'en-US',
            fallbackLocale: 'en-US',
            useBrowserLocale: false,
            persistKey: false,
            availableLocales: ['en-US', 'pt-BR', 'es-419'],
            translations: LAB_TRANSLATIONS,
          },
        }),
        { provide: LabBrowserService, useValue: browser },
      ],
    }).compileComponents();
    globalState = readGlobalState();
    fixture = TestBed.createComponent(DesignLab);
    root = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    expect(readGlobalState()).toBe(globalState);
    vi.restoreAllMocks();
  });

  it('renders matching specimens with unique label and hint associations', () => {
    expect(element('h1').textContent).toBe('Foundations, in focus.');
    expect(root.querySelectorAll('app-foundation-specimen')).toHaveLength(2);
    expect(element<HTMLAnchorElement>('.skip-link').getAttribute('href')).toBe(
      '#overview',
    );
    expect(element('nav').getAttribute('aria-label')).toBe(
      'Foundation sections',
    );

    for (const id of ['current', 'candidate']) {
      const input = element<HTMLInputElement>(`#${id}-name`);
      expect(input.value).toBe('Orbital workspace');
      expect(element<HTMLLabelElement>(`label[for="${id}-name"]`).control).toBe(
        input,
      );
      expect(input.getAttribute('aria-describedby')).toBe(`${id}-hint`);
      expect(element(`#${id}-hint`).textContent).toBe(
        'Visible to everyone in your workspace.',
      );
    }
    const ids = Array.from(root.querySelectorAll('[id]'), (node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const link of root.querySelectorAll<HTMLAnchorElement>('nav a')) {
      expect(
        root.querySelector(link.getAttribute('href') ?? ''),
      ).not.toBeNull();
    }
  });

  it('uses labelled, focusable Solaris controls instead of native inspector selects', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    expect(root.querySelectorAll('.inspector select')).toHaveLength(0);
    const selects = root.querySelectorAll<HTMLElement>(
      '.inspector solaris-select',
    );
    expect(selects).toHaveLength(10);
    for (const [id, labelId, name] of [
      ['preview-appearance', 'preview-appearance-label', 'Preview appearance'],
      ['palette', 'palette-label', 'Neutral palette'],
      ['accent', 'accent-label', 'Contextual accent'],
      ['font', 'font-label', 'Interface typeface'],
      ['type-scale', 'typography-label', 'Type scale'],
      ['weight', 'weight-label', 'Body weight'],
      ['density', 'density-label', 'Density'],
      ['radius', 'radius-label', 'Corner geometry'],
      ['border', 'border-label', 'Borders'],
      ['elevation', 'elevation-label', 'Elevation'],
    ]) {
      const control = element(`.inspector solaris-select#${id}`);
      const trigger = element(`#${id} [role="combobox"]`);
      const label = element(`#${labelId}`);
      expect(label.matches('span.inspector__label')).toBe(true);
      expect(control.contains(label)).toBe(false);
      expect(trigger.getAttribute('aria-labelledby'), id).toBe(labelId);
      expect(document.getElementById(labelId)).toBe(label);
      expect(label.textContent?.trim()).toBe(name);
      expect(trigger.tabIndex).toBe(0);
      expect(trigger.getAttribute('aria-disabled')).not.toBe('true');
      trigger.focus();
      expect(document.activeElement).toBe(trigger);
    }
    for (const [id, labelId, name] of [
      ['lab-language', 'lab-language-label', 'Language'],
      ['lab-appearance', 'lab-appearance-label', 'Lab appearance'],
    ]) {
      const trigger = element(`#${id} [role="combobox"]`);
      const label = element(`#${labelId}`);
      expect(label.matches('span.visually-hidden')).toBe(true);
      expect(trigger.getAttribute('aria-labelledby'), id).toBe(labelId);
      expect(document.getElementById(labelId)).toBe(label);
      expect(label.textContent?.trim()).toBe(name);
      expect(trigger.tabIndex).toBe(0);
      trigger.focus();
      expect(document.activeElement).toBe(trigger);
    }
    expect(
      root.querySelectorAll('solaris-checkbox span.lab-checkbox-label'),
    ).toHaveLength(3);
    for (const checkbox of root.querySelectorAll<HTMLInputElement>(
      'solaris-checkbox input',
    )) {
      expect(checkbox.type).toBe('checkbox');
      expect(checkbox.disabled).toBe(false);
      expect(checkbox.labels).toHaveLength(1);
      expect(checkbox.labels?.[0].textContent?.trim()).not.toBe('');
      expect(checkbox.labels?.[0].control).toBe(checkbox);
      const projectedLabel = checkbox
        .closest('solaris-checkbox')
        ?.querySelector('span.lab-checkbox-label');
      if (!projectedLabel) throw new Error('Missing projected checkbox label');
      expect(checkbox.labels?.[0].contains(projectedLabel)).toBe(true);
      expect(projectedLabel.textContent?.trim()).not.toBe('');
      checkbox.focus();
      expect(document.activeElement).toBe(checkbox);
    }
  });

  it('renders every default selection, including non-first radius and type-scale options', () => {
    const selections = {
      'lab-language': 'English',
      'lab-appearance': 'Light',
      'preview-appearance': 'Light',
      palette: 'Graphite',
      accent: 'Monochrome',
      font: 'Instrument Sans',
      'type-scale': 'Standard',
      weight: '400',
      density: 'Compact',
      radius: 'Precise',
      border: 'Subtle',
      elevation: 'Flat',
    };

    for (const [id, value] of Object.entries(selections)) {
      expect(selectedLabel(id), id).toBe(value);
      const trigger = element(`#${id} [role="combobox"]`);
      trigger.click();
      fixture.detectChanges();
      const panel = document.getElementById(
        trigger.getAttribute('aria-controls') ?? '',
      );
      if (!panel) throw new Error(`Missing option panel for ${id}`);
      expect(
        Array.from(
          panel.querySelectorAll('[role="option"][aria-selected="true"]'),
          (option) => option.textContent?.trim(),
        ),
        id,
      ).toEqual([value]);
      trigger.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      fixture.detectChanges();
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    }
  });

  it('changes a candidate option by keyboard and restores focus after Escape', () => {
    const trigger = element('#radius [role="combobox"]');
    const key = (value: string): void => {
      trigger.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: value,
          bubbles: true,
          cancelable: true,
        }),
      );
      fixture.detectChanges();
    };
    trigger.focus();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    key('Enter');

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const listbox = document.getElementById(
      trigger.getAttribute('aria-controls') ?? '',
    );
    expect(listbox?.getAttribute('role')).toBe('listbox');
    expect(
      Array.from(listbox?.querySelectorAll('[role="option"]') ?? [], (option) =>
        option.textContent?.trim(),
      ),
    ).toEqual(['None', 'Precise', 'Soft']);
    key('End');
    const activeOption = document.getElementById(
      trigger.getAttribute('aria-activedescendant') ?? '',
    );
    expect(activeOption?.textContent?.trim()).toBe('Soft');
    key('Enter');

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    expect(selectedLabel('radius')).toBe('Soft');
    expect(
      element('.candidate-foundations').style.getPropertyValue(
        '--solaris-lab-radius',
      ),
    ).toBe('8px');

    key('Enter');
    key('Home');
    key('Escape');

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    expect(selectedLabel('radius')).toBe('Soft');
    expect(exportSnapshot().configuration.radius).toBe('soft');
  });

  it.each([false, true])(
    'restores every saved context including local override=%s before rendering',
    (localOverride) => {
      fixture.destroy();
      const preferences: LabPreferences = {
        version: 1,
        shellAppearance: 'dark',
        shellHighContrast: true,
        locale: 'es-419',
        configuration: {
          appearance: 'system',
          highContrast: false,
          palette: 'carbon',
          accent: 'iris',
          typography: 'reading',
          font: 'geist',
          weight: '500',
          density: 'comfortable',
          radius: 'soft',
          border: 'defined',
          elevation: 'lifted',
        },
        localOverride,
      };
      browser.initialPreferences = preferences;
      browser.persistPreferences.mockClear();
      fixture = TestBed.createComponent(DesignLab);
      expect(browser.applyLabContext).toHaveBeenLastCalledWith(
        'high-contrast-dark',
        'es-419',
        'Solaris Design Lab — Fundamentos',
      );
      root = fixture.nativeElement as HTMLElement;
      fixture.detectChanges();

      expect(element('h1').textContent).toBe('Fundamentos en foco.');
      expect(selectedLabel('lab-language')).toBe('Español');
      expect(selectedLabel('lab-appearance')).toBe('Oscuro');
      expect(selectedLabel('preview-appearance')).toBe('Sistema');
      expect(selectedLabel('palette')).toBe('Carbono');
      expect(selectedLabel('accent')).toBe('Iris');
      expect(selectedLabel('font')).toBe('Geist Sans');
      expect(selectedLabel('type-scale')).toBe('Lectura');
      expect(selectedLabel('weight')).toBe('500');
      expect(selectedLabel('density')).toBe('Cómodo');
      expect(selectedLabel('radius')).toBe('Suave');
      expect(selectedLabel('border')).toBe('Definido');
      expect(selectedLabel('elevation')).toBe('Elevado');
      expect(element<HTMLInputElement>('.header-contrast input').checked).toBe(
        true,
      );
      expect(element<HTMLInputElement>('.inspector input').checked).toBe(false);
      expect(element<HTMLInputElement>('.scope-toggle input').checked).toBe(
        localOverride,
      );
      expect(element('.current-foundations').getAttribute('data-theme')).toBe(
        'light',
      );
      expect(element('.lab').getAttribute('data-lab-appearance')).toBe('dark');
      expect(browser.applyLabContext).toHaveBeenLastCalledWith(
        'high-contrast-dark',
        'es-419',
        'Solaris Design Lab — Fundamentos',
      );
      expect(browser.persistPreferences).toHaveBeenLastCalledWith(preferences);
      expect(exportSnapshot().configuration).toEqual(preferences.configuration);
      expect(exportSnapshot().instanceOverrides).toEqual(
        localOverride
          ? {
              'button-bg': '{semantic.accent}',
              'button-ink': '{semantic.on-accent}',
              'button-radius': '{primitive.radius-8}',
            }
          : {},
      );
    },
  );

  it('persists all user preferences without persisting transient panels', () => {
    select('lab-language', 'pt-BR');
    select('lab-appearance', 'system');
    click('.header-contrast input');
    select('preview-appearance', 'dark');
    click('.inspector input[type="checkbox"]');
    select('palette', 'carbon');
    select('accent', 'cobalt');
    select('font', 'geist');
    select('type-scale', 'reading');
    select('weight', '500');
    select('density', 'comfortable');
    select('radius', 'soft');
    select('border', 'defined');
    select('elevation', 'lifted');
    click('.scope-toggle input');

    expect(browser.persistPreferences).toHaveBeenLastCalledWith({
      version: 1,
      shellAppearance: 'system',
      shellHighContrast: true,
      locale: 'pt-BR',
      configuration: {
        appearance: 'dark',
        highContrast: true,
        palette: 'carbon',
        accent: 'cobalt',
        typography: 'reading',
        font: 'geist',
        weight: '500',
        density: 'comfortable',
        radius: 'soft',
        border: 'defined',
        elevation: 'lifted',
      },
      localOverride: false,
    });
    const writes = browser.persistPreferences.mock.calls.length;

    click('.mobile-toolbar button');
    exportSnapshot();
    click('.export-panel__heading button');

    expect(browser.persistPreferences).toHaveBeenCalledTimes(writes);
  });

  it.each([
    ['lab-language', null],
    ['lab-language', 'pt-br'],
    ['lab-language', 'es-ES'],
    ['lab-language', ['pt-BR']],
    ['lab-appearance', true],
    ['lab-appearance', 'DARK'],
    ['lab-appearance', {}],
    ['radius', undefined],
    ['radius', 8],
    ['radius', 'unsupported'],
    ['weight', 500],
  ])('ignores unsupported %s output %j', (id, value) => {
    const preferences = browser.persistPreferences.mock.lastCall?.[0];
    const label = selectedLabel(id);
    selectComponent(id).valueChange.emit(value);
    fixture.detectChanges();

    expect(selectedLabel(id)).toBe(label);
    expect(browser.persistPreferences.mock.lastCall?.[0]).toEqual(preferences);
    expect(exportSnapshot().configuration).toEqual(DEFAULT_CONFIGURATION);
    expect(element('h1').textContent).toBe('Foundations, in focus.');
    expect(element('.lab').getAttribute('data-lab-appearance')).toBe('light');
  });

  it.each([
    [
      'pt-BR',
      'Fundamentos em foco.',
      'Controles do experimento',
      'Geometria dos cantos',
      'Suave',
      'Alto contraste',
      'Um lugar para trabalhar bem.',
      'Configuração copiada.',
      'Texto / superfície',
      'Solaris Design Lab — Fundamentos',
    ],
    [
      'es-419',
      'Fundamentos en foco.',
      'Controles del experimento',
      'Geometría de las esquinas',
      'Suave',
      'Alto contraste',
      'Un lugar para trabajar bien.',
      'Configuración copiada.',
      'Texto / superficie',
      'Solaris Design Lab — Fundamentos',
    ],
    [
      'en-US',
      'Foundations, in focus.',
      'Experiment controls',
      'Corner geometry',
      'Soft',
      'High contrast',
      'A place for good work.',
      'Configuration copied.',
      'Body / surface',
      'Solaris Design Lab — Foundations',
    ],
  ] as const)(
    'updates controls, specimens and live feedback together for %s',
    async (
      locale,
      title,
      inspector,
      radiusLabel,
      radiusValue,
      contrastLabel,
      specimenTitle,
      copied,
      tokenPair,
      documentTitle,
    ) => {
      select('radius', 'soft');
      exportSnapshot();
      click('.export-panel__actions button');
      await fixture.whenStable();
      fixture.detectChanges();
      expect(element('.export-panel [role="status"]').textContent).toBe(
        'Configuration copied.',
      );

      const textarea = element<HTMLTextAreaElement>('#experiment-json');
      const exported = textarea.value;
      textarea.focus();
      TestBed.inject(SolarisTranslateService).setLocale(locale);
      fixture.detectChanges();

      expect(element('h1').textContent).toBe(title);
      expect(element('.inspector h2').textContent).toBe(inspector);
      expect(element('#radius-label').textContent?.trim()).toBe(radiusLabel);
      expect(
        element('#radius [role="combobox"]').getAttribute('aria-labelledby'),
      ).toBe('radius-label');
      expect(selectedLabel('radius')).toBe(radiusValue);
      expect(
        element('.inspector solaris-checkbox label').textContent?.trim(),
      ).toBe(contrastLabel);
      expect(element('.contrast-study tbody th').textContent).toBe(tokenPair);
      expect(element('.contrast-study tbody td').textContent).toBe(
        `${new Intl.NumberFormat(locale, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(18.42)}:1`,
      );
      expect(element('.export-panel [role="status"]').textContent).toBe(copied);
      expect(element('.inspector [role="status"]').textContent).toBe(copied);
      expect(document.activeElement).toBe(textarea);
      expect(textarea.value).toBe(exported);
      for (const specimen of root.querySelectorAll('app-foundation-specimen')) {
        expect(specimen.querySelector('h3')?.textContent).toBe(specimenTitle);
      }
      expect(root.textContent).not.toContain('design-lab.');
      expect(browser.applyLabContext).toHaveBeenLastCalledWith(
        'light',
        locale,
        documentTitle,
      );
      expect(browser.persistPreferences.mock.lastCall?.[0]).toMatchObject({
        locale,
        configuration: { ...DEFAULT_CONFIGURATION, radius: 'soft' },
      });
      expect(exportSnapshot().configuration.radius).toBe('soft');
    },
  );

  it('uses comfortable production controls on touch layouts without changing preview density', () => {
    browser.touchLayout.set(true);
    fixture.detectChanges();

    expect(browser.mobileLayout()).toBe(false);
    expect(inspectorOrder()).toEqual(['main', 'experiment-controls']);
    const controls = Array.from(
      root.querySelectorAll(
        'solaris-select, solaris-checkbox, button[solaris-button]',
      ),
    ).filter((control) => control.closest('.integration__sizes') === null);
    expect(controls.length).toBeGreaterThan(10);
    for (const control of controls) {
      expect(control.getAttribute('data-density')).toBe('comfortable');
    }
    expect(element('.current-foundations').getAttribute('data-density')).toBe(
      'compact',
    );
    expect(
      element('.candidate-foundations').style.getPropertyValue(
        '--solaris-lab-control-height',
      ),
    ).toBe('28px');
    expect(exportSnapshot().configuration.density).toBe('compact');
  });

  it.each([false, true])(
    'renders one inspector in reading order for initial mobile layout=%s',
    (mobile) => {
      fixture.destroy();
      browser.mobileLayout.set(mobile);
      browser.touchLayout.set(mobile);
      fixture = TestBed.createComponent(DesignLab);
      root = fixture.nativeElement as HTMLElement;
      fixture.detectChanges();

      expect(inspectorOrder()).toEqual(
        mobile
          ? ['experiment-controls', 'main']
          : ['main', 'experiment-controls'],
      );
      expect(root.querySelectorAll('.inspector')).toHaveLength(1);
      expect(root.querySelectorAll('#experiment-controls')).toHaveLength(1);
      expect(root.querySelectorAll('.inspector solaris-select')).toHaveLength(
        10,
      );
      const ids = Array.from(root.querySelectorAll('[id]'), (node) => node.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(selectedLabel('radius')).toBe('Precise');
      expect(selectedLabel('type-scale')).toBe('Standard');
    },
  );

  it('reorders a single inspector at the mobile breakpoint without losing configuration', () => {
    expect(inspectorOrder()).toEqual(['main', 'experiment-controls']);
    select('radius', 'soft');
    select('type-scale', 'reading');
    select('palette', 'carbon');
    click('.inspector input[type="checkbox"]');
    click('.scope-toggle input');
    const preferences = browser.persistPreferences.mock.lastCall?.[0];
    if (!preferences) throw new Error('Missing saved preferences');
    const candidateStyles = element('.candidate-foundations').getAttribute(
      'style',
    );

    for (const mobile of [true, false, true]) {
      browser.touchLayout.set(mobile);
      browser.mobileLayout.set(mobile);
      fixture.detectChanges();

      expect(inspectorOrder()).toEqual(
        mobile
          ? ['experiment-controls', 'main']
          : ['main', 'experiment-controls'],
      );
      expect(root.querySelectorAll('.inspector')).toHaveLength(1);
      expect(root.querySelectorAll('#experiment-controls')).toHaveLength(1);
      expect(root.querySelectorAll('.inspector solaris-select')).toHaveLength(
        10,
      );
      const ids = Array.from(root.querySelectorAll('[id]'), (node) => node.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(selectedLabel('radius')).toBe('Soft');
      expect(selectedLabel('type-scale')).toBe('Reading');
      expect(selectedLabel('palette')).toBe('Carbon');
      expect(
        element<HTMLInputElement>('.inspector input[type="checkbox"]').checked,
      ).toBe(true);
      expect(element<HTMLInputElement>('.scope-toggle input').checked).toBe(
        false,
      );
      expect(element('.candidate-foundations').getAttribute('style')).toBe(
        candidateStyles,
      );
      expect(browser.persistPreferences).toHaveBeenLastCalledWith(preferences);
    }

    expect(exportSnapshot().configuration).toEqual(preferences.configuration);
    expect(exportSnapshot().instanceOverrides).toEqual({});
  });

  it('exposes collapsed mobile controls and toggles them without discarding choices', () => {
    const toggle = element<HTMLButtonElement>('.mobile-toolbar button');
    const inspector = element('#experiment-controls');

    expect(toggle.getAttribute('aria-controls')).toBe(inspector.id);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(inspector.getAttribute('data-controls-open')).toBe('false');
    toggle.focus();
    click('.mobile-toolbar button');

    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(inspector.getAttribute('data-controls-open')).toBe('true');
    expect(document.activeElement).toBe(toggle);

    select('radius', 'soft');
    click('.mobile-toolbar button');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(inspector.getAttribute('data-controls-open')).toBe('false');

    click('.mobile-toolbar button');
    expect(selectedLabel('radius')).toBe('Soft');
    expect(exportSnapshot().configuration.radius).toBe('soft');
  });

  it.each([
    ['palette', 'carbon', '--solaris-lab-page', '#f2f2f2', 'palette'],
    ['font', 'geist', '--solaris-lab-font', '"Geist Sans", sans-serif', 'font'],
    ['type-scale', 'reading', '--solaris-lab-font-size', '16px', 'typography'],
    ['weight', '500', '--solaris-lab-weight', '500', 'weight'],
    ['radius', 'soft', '--solaris-lab-radius', '8px', 'radius'],
    ['border', 'defined', '--solaris-lab-border-width', '2px', 'border'],
    [
      'elevation',
      'lifted',
      '--solaris-lab-shadow',
      '0 8px 24px #00000014, 0 1px 3px #0000000d',
      'elevation',
    ],
  ])(
    'applies %s only within candidate scopes',
    (id, value, variable, expected, key) => {
      const baseline = element('.current-foundations');
      const baselineAttributes = baseline
        .getAttributeNames()
        .map((name) => [name, baseline.getAttribute(name)]);
      const shellAttributes = element('.lab')
        .getAttributeNames()
        .map((name) => [name, element('.lab').getAttribute(name)]);

      select(id, value);

      const candidates = root.querySelectorAll<HTMLElement>(
        '.candidate-foundations',
      );
      expect(candidates).toHaveLength(2);
      for (const candidate of candidates) {
        expect(candidate.style.getPropertyValue(variable)).toBe(expected);
      }
      expect(
        baseline
          .getAttributeNames()
          .map((name) => [name, baseline.getAttribute(name)]),
      ).toEqual(baselineAttributes);
      expect(
        element('.lab')
          .getAttributeNames()
          .map((name) => [name, element('.lab').getAttribute(name)]),
      ).toEqual(shellAttributes);
      expect(exportSnapshot().configuration[key]).toBe(value);
    },
  );

  it('changes contextual accent without recoloring inherited primary actions', () => {
    const baseline = element('.current-foundations').outerHTML;
    const candidate = element('.candidate-foundations');
    const primaryFill = candidate.style.getPropertyValue(
      '--solaris-lab-button-bg',
    );

    select('accent', 'cobalt');

    expect(selectedLabel('accent')).toBe('Cobalt');
    expect(candidate.style.getPropertyValue('--solaris-lab-accent')).toBe(
      '#2956de',
    );
    expect(candidate.style.getPropertyValue('--solaris-lab-button-bg')).toBe(
      primaryFill,
    );
    expect(element('.current-foundations').outerHTML).toBe(baseline);
    expect(exportSnapshot().configuration.accent).toBe('cobalt');
  });

  it('shares density with the baseline while keeping candidate dimensions local', () => {
    select('density', 'comfortable');

    expect(element('.current-foundations').getAttribute('data-density')).toBe(
      'comfortable',
    );
    expect(
      element('.current-foundations').style.getPropertyValue(
        '--solaris-lab-control-height',
      ),
    ).toBe('');
    expect(
      element('.candidate-foundations').style.getPropertyValue(
        '--solaris-lab-control-height',
      ),
    ).toBe('40px');
    expect(element('.lab').getAttribute('data-density')).toBeNull();
    expect(exportSnapshot().configuration.density).toBe('comfortable');
  });

  it('keeps shell appearance independent from both preview appearances', () => {
    const candidateStyles = element('.candidate-foundations').getAttribute(
      'style',
    );

    select('lab-appearance', 'dark');

    expect(element('.lab').getAttribute('data-lab-appearance')).toBe('dark');
    expect(selectedLabel('lab-appearance')).toBe('Dark');
    expect(browser.applyLabContext).toHaveBeenLastCalledWith(
      'dark',
      'en-US',
      'Solaris Design Lab — Foundations',
    );
    expect(element('.brand img').getAttribute('src')).toBe(
      'brand/lockup-horizontal-on-dark.svg',
    );
    expect(element('.current-foundations').getAttribute('data-theme')).toBe(
      'light',
    );
    expect(
      element('.candidate-foundations').getAttribute('data-preview-appearance'),
    ).toBe('light');
    expect(element('.candidate-foundations').getAttribute('style')).toBe(
      candidateStyles,
    );
    expect(exportSnapshot().configuration.appearance).toBe('light');

    select('preview-appearance', 'dark');

    expect(element('.current-foundations').getAttribute('data-theme')).toBe(
      'dark',
    );
    expect(
      element('.candidate-foundations').getAttribute('data-preview-appearance'),
    ).toBe('dark');
    expect(exportSnapshot().resolvedAppearance).toBe('dark');
    select('lab-appearance', 'light');
    expect(element('.lab').getAttribute('data-lab-appearance')).toBe('light');
    expect(
      element('.candidate-foundations').getAttribute('data-preview-appearance'),
    ).toBe('dark');
  });

  it('follows media changes only in system appearance and composes high contrast', () => {
    select('preview-appearance', 'system');
    expect(element('.inspector').textContent).toContain(
      'System follows your device · Light',
    );

    browser.systemDark.set(true);
    fixture.detectChanges();

    expect(element('.inspector').textContent).toContain(
      'System follows your device · Dark',
    );
    expect(element('.current-foundations').getAttribute('data-theme')).toBe(
      'dark',
    );
    expect(
      element('.candidate-foundations').getAttribute('data-preview-appearance'),
    ).toBe('dark');
    expect(exportSnapshot().configuration.appearance).toBe('system');
    expect(exportSnapshot().resolvedAppearance).toBe('dark');
    expect(browser.applyLabContext).toHaveBeenLastCalledWith(
      'light',
      'en-US',
      'Solaris Design Lab — Foundations',
    );

    click('.inspector input[type="checkbox"]');
    expect(element('.current-foundations').getAttribute('data-theme')).toBe(
      'high-contrast-dark',
    );
    expect(
      element('.candidate-foundations').style.getPropertyValue(
        '--solaris-lab-focus-width',
      ),
    ).toBe('3px');

    browser.systemDark.set(false);
    fixture.detectChanges();
    expect(element('.current-foundations').getAttribute('data-theme')).toBe(
      'high-contrast',
    );
    expect(exportSnapshot().resolvedAppearance).toBe('light');

    select('preview-appearance', 'dark');
    expect(element('.current-foundations').getAttribute('data-theme')).toBe(
      'high-contrast-dark',
    );
    expect(element('.inspector').textContent).not.toContain(
      'System follows your device',
    );
    browser.systemDark.set(true);
    fixture.detectChanges();
    expect(element('.current-foundations').getAttribute('data-theme')).toBe(
      'high-contrast-dark',
    );
  });

  it('tracks system shell appearance and contrast without changing explicit preview choices', () => {
    select('preview-appearance', 'dark');
    const candidateStyles = element('.candidate-foundations').getAttribute(
      'style',
    );
    select('lab-appearance', 'system');

    expect(element('.lab').getAttribute('data-lab-appearance')).toBe('light');
    expect(browser.applyLabContext).toHaveBeenLastCalledWith(
      'light',
      'en-US',
      'Solaris Design Lab — Foundations',
    );
    browser.systemDark.set(true);
    fixture.detectChanges();

    expect(element('.lab').getAttribute('data-lab-appearance')).toBe('dark');
    expect(browser.applyLabContext).toHaveBeenLastCalledWith(
      'dark',
      'en-US',
      'Solaris Design Lab — Foundations',
    );
    click('.header-contrast input');
    expect(browser.applyLabContext).toHaveBeenLastCalledWith(
      'high-contrast-dark',
      'en-US',
      'Solaris Design Lab — Foundations',
    );
    expect(element('.lab').getAttribute('data-lab-contrast')).toBe('high');
    browser.systemDark.set(false);
    fixture.detectChanges();

    expect(element('.lab').getAttribute('data-lab-appearance')).toBe('light');
    expect(browser.applyLabContext).toHaveBeenLastCalledWith(
      'high-contrast',
      'en-US',
      'Solaris Design Lab — Foundations',
    );
    expect(element('.current-foundations').getAttribute('data-theme')).toBe(
      'dark',
    );
    expect(element('.candidate-foundations').getAttribute('style')).toBe(
      candidateStyles,
    );
    expect(exportSnapshot().configuration).toEqual({
      ...DEFAULT_CONFIGURATION,
      appearance: 'dark',
    });
    select('lab-appearance', 'light');
    browser.systemDark.set(true);
    fixture.detectChanges();

    expect(element('.lab').getAttribute('data-lab-appearance')).toBe('light');
    expect(browser.applyLabContext).toHaveBeenLastCalledWith(
      'high-contrast',
      'en-US',
      'Solaris Design Lab — Foundations',
    );
  });

  it('toggles only the instance override and exports its scope explicitly', () => {
    const inherited = element('.scope-study > :first-child');
    const candidate = element('.candidate-foundations').getAttribute('style');
    const baseline = element('.current-foundations').outerHTML;

    expect(
      element('[data-testid="local-scope"]').getAttribute(
        'data-instance-override',
      ),
    ).toBe('true');
    expect(inherited.getAttribute('data-instance-override')).toBeNull();
    expect(exportSnapshot().instanceOverrides).toEqual({
      'button-bg': '{semantic.accent}',
      'button-ink': '{semantic.on-accent}',
      'button-radius': '{primitive.radius-8}',
    });

    click('.scope-toggle input');

    expect(
      element('[data-testid="local-scope"]').getAttribute(
        'data-instance-override',
      ),
    ).toBe('false');
    expect(inherited.getAttribute('data-instance-override')).toBeNull();
    expect(element('.candidate-foundations').getAttribute('style')).toBe(
      candidate,
    );
    expect(element('.current-foundations').outerHTML).toBe(baseline);
    expect(exportSnapshot().instanceOverrides).toEqual({});
    expect(exportSnapshot().tokens.component['button-bg'].$value).toBe(
      '{semantic.action}',
    );

    click('.scope-toggle input');
    expect(
      element('[data-testid="local-scope"]').getAttribute(
        'data-instance-override',
      ),
    ).toBe('true');
  });

  it('resets experimental choices and local scope while preserving preview, shell and language', () => {
    select('preview-appearance', 'dark');
    select('palette', 'carbon');
    select('font', 'geist');
    select('type-scale', 'reading');
    select('weight', '500');
    select('density', 'comfortable');
    select('radius', 'soft');
    select('border', 'defined');
    select('elevation', 'lifted');
    select('accent', 'iris');
    click('.inspector input[type="checkbox"]');
    click('.scope-toggle input');
    select('lab-appearance', 'system');
    browser.systemDark.set(true);
    fixture.detectChanges();
    click('.header-contrast input');
    select('lab-language', 'pt-BR');
    click('.inspector__reset');

    expect(exportSnapshot().configuration).toEqual({
      ...DEFAULT_CONFIGURATION,
      appearance: 'dark',
      highContrast: true,
    });
    expect(exportSnapshot().resolvedAppearance).toBe('dark');
    expect(selectedLabel('preview-appearance')).toBe('Escuro');
    expect(selectedLabel('density')).toBe('Compacto');
    expect(selectedLabel('accent')).toBe('Monocromático');
    expect(
      element<HTMLInputElement>('.inspector input[type="checkbox"]').checked,
    ).toBe(true);
    expect(element<HTMLInputElement>('.scope-toggle input').checked).toBe(true);
    expect(
      element('.candidate-foundations').style.getPropertyValue(
        '--solaris-lab-control-height',
      ),
    ).toBe('28px');
    expect(element('.current-foundations').getAttribute('data-theme')).toBe(
      'high-contrast-dark',
    );
    expect(element('.lab').getAttribute('data-lab-appearance')).toBe('dark');
    expect(selectedLabel('lab-appearance')).toBe('Sistema');
    expect(selectedLabel('lab-language')).toBe('Português');
    expect(element<HTMLInputElement>('.header-contrast input').checked).toBe(
      true,
    );
    expect(browser.applyLabContext).toHaveBeenLastCalledWith(
      'high-contrast-dark',
      'pt-BR',
      'Solaris Design Lab — Fundamentos',
    );
    expect(element('.inspector [role="status"]').textContent).toBe(
      'Experimento redefinido.',
    );

    select('radius', 'none');
    expect(element('.inspector [role="status"]').textContent).toBe('');
  });

  it('keeps save and preview interactions independent between specimens', () => {
    click(
      '.candidate-foundations app-foundation-specimen .specimen__actions button:first-child',
    );
    click('.current-foundations .specimen__actions button:nth-child(2)');

    expect(
      element('.candidate-foundations .specimen__feedback').textContent?.trim(),
    ).toBe('Changes saved');
    expect(
      element(
        '.candidate-foundations .specimen__actions button:nth-child(2)',
      ).getAttribute('aria-pressed'),
    ).toBe('false');
    expect(
      element('.current-foundations .specimen__feedback').textContent,
    ).toContain('not a production component');
    expect(
      element(
        '.current-foundations .specimen__actions button:first-child',
      ).textContent?.trim(),
    ).toBe('Save changes');
    expect(exportSnapshot().configuration).toEqual(DEFAULT_CONFIGURATION);
  });

  it.each([
    [true, 'Configuration copied.'],
    [false, 'Clipboard unavailable. Select and copy the JSON below.'],
  ] as const)(
    'announces clipboard success=%s and preserves manual export access',
    async (success, message) => {
      browser.copyText.mockResolvedValue(success);
      select('radius', 'soft');
      exportSnapshot();
      const textarea = element<HTMLTextAreaElement>('#experiment-json');

      expect(textarea.readOnly).toBe(true);
      expect(
        element<HTMLLabelElement>('label[for="experiment-json"]').control,
      ).toBe(textarea);
      textarea.focus();
      textarea.select();
      expect(document.activeElement).toBe(textarea);
      expect(textarea.selectionEnd).toBe(textarea.value.length);
      click('.export-panel__actions button');
      await fixture.whenStable();
      fixture.detectChanges();

      expect(browser.copyText).toHaveBeenCalledExactlyOnceWith(textarea.value);
      expect(element('.export-panel [role="status"]').textContent).toBe(
        message,
      );
      expect(element('.inspector [role="status"]').textContent).toBe(message);
      expect(JSON.parse(textarea.value).configuration.radius).toBe('soft');

      click('.export-panel__heading button');
      expect(root.querySelector('.export-panel')).toBeNull();
      expect(selectedLabel('radius')).toBe('Soft');
    },
  );

  it('captures initial dialog focus and restores the trigger after Escape', async () => {
    const trigger = element<HTMLButtonElement>('.intro__bottom button');
    trigger.focus();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('[role="dialog"]')).toBeNull();
    openExport();

    const dialog = element('[role="dialog"]');
    const textarea = element<HTMLTextAreaElement>('#experiment-json');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(dialog.id).toBe(trigger.getAttribute('aria-controls'));
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-label')).toBe(
      'Take the experiment with you.',
    );
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(textarea);

    textarea.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    fixture.detectChanges();
    await fixture.whenStable();

    expect(root.querySelector('[role="dialog"]')).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('renders scoped, non-color-only contrast results and raises HC text targets', () => {
    const rows = root.querySelectorAll<HTMLTableRowElement>(
      '.contrast-study tbody tr',
    );
    expect(rows).toHaveLength(6);
    expect(
      Array.from(rows, (row) => row.querySelector('th')?.getAttribute('scope')),
    ).toEqual(Array(6).fill('row'));
    for (const row of rows) {
      expect(row.cells[1].textContent?.trim()).toMatch(/^\d+\.\d{2}:1$/);
      expect(row.cells[3].textContent?.trim()).toMatch(/^(Pass|Review)$/);
    }
    expect(rows[0].cells[2].textContent).toBe('4.5:1');
    expect(rows[4].cells[2].textContent).toBe('3:1');

    click('.inspector input[type="checkbox"]');
    expect(rows[0].cells[2].textContent).toBe('7:1');
    expect(rows[4].cells[2].textContent).toBe('3:1');
  });
});
