import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { provideSolarisTranslateTesting } from '@solaris-ui/angular';

import { flattenTestTranslations } from '../../../shared/testing/flatten-test-translations';
import { MotionLabPage } from '../component/motion-lab';
import { MOTION_LAB_EASINGS } from '../model/motion-lab.data';
import { MOTION_LAB_TRANSLATIONS } from '../translation';

const FLAT_LAB_TRANSLATIONS = {
  'en-US': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['en-US']),
  'pt-BR': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['pt-BR']),
  'es-419': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['es-419']),
};

async function flushFrames(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise<void>((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(() => resolve(), 0);
    }
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('MotionLabPage', () => {
  let fixture: ComponentFixture<MotionLabPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MotionLabPage],
      providers: [
        provideSolarisTranslateTesting({
          translations: FLAT_LAB_TRANSLATIONS,
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(MotionLabPage);
    fixture.detectChanges();
  });

  function labRoot(): HTMLElement {
    return fixture.debugElement.query(By.css('[data-testid="lab-root"]'))
      .nativeElement as HTMLElement;
  }

  function tabs(): HTMLElement[] {
    return fixture.debugElement
      .queryAll(By.css('solaris-tab'))
      .map((debug) => debug.nativeElement as HTMLElement);
  }

  function activeTab(): HTMLElement | undefined {
    return tabs().find((tab) => tab.getAttribute('aria-selected') === 'true');
  }

  function playButton(): HTMLElement | null {
    return labRoot().querySelector('[data-testid="play-motion"]');
  }

  it('keeps the three locales on identical keys', () => {
    const reference = Object.keys(FLAT_LAB_TRANSLATIONS['en-US']).sort();
    for (const locale of ['pt-BR', 'es-419'] as const) {
      expect(Object.keys(FLAT_LAB_TRANSLATIONS[locale]).sort()).toEqual(
        reference,
      );
    }
  });

  it('renders the breadcrumb, title and intro without an eyebrow', () => {
    expect(labRoot().querySelector('solaris-breadcrumb')).toBeTruthy();
    expect(labRoot().querySelector('h1')?.textContent).toContain('Motion Lab');
    expect(
      labRoot().querySelector('.motion-lab__badge')?.textContent,
    ).toContain('Experimental');
    expect(labRoot().querySelector('.motion-lab__eyebrow')).toBeNull();
  });

  it('renders the footer with the previous page navigation', () => {
    const footer = labRoot().querySelector('app-docs-page-footer');
    expect(footer).toBeTruthy();
    expect(footer?.querySelector('a[href="/services/translate"]')).toBeTruthy();
  });

  it('drives the studies through the real Solaris tabs', () => {
    expect(tabs()).toHaveLength(6);
    expect(activeTab()?.textContent).toContain('Easing');
    expect(
      labRoot().querySelectorAll('solaris-tab-panel[data-active="true"]')
        .length,
    ).toBe(1);
    tabs()[5].click();
    fixture.detectChanges();
    expect(activeTab()?.textContent).toContain('Brand');
    expect(
      labRoot().querySelector('[data-testid="orbital-symbol"]'),
    ).toBeTruthy();
  });

  it('wraps across tabs with arrow keys', () => {
    const brand = tabs()[5];
    brand.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    fixture.detectChanges();
    expect(activeTab()?.textContent).toContain('Profiles');
  });

  it('shows one study panel at a time with a labelled stage', () => {
    tabs()[0].click();
    fixture.detectChanges();
    const visible = labRoot().querySelectorAll(
      'solaris-tab-panel[data-active="true"]',
    );
    expect(visible.length).toBe(1);
    expect(visible[0].getAttribute('data-mode')).toBe('profiles');
    expect(
      labRoot().querySelector('.motion-lab__stage[data-mode="profiles"]'),
    ).toBeTruthy();
    expect(
      labRoot().querySelector('.motion-lab__stage[data-mode="easing"]'),
    ).toBeNull();
  });

  it('hides the transport play control for the interactions study', () => {
    expect(playButton()).toBeTruthy();
    tabs()[2].click();
    fixture.detectChanges();
    expect(playButton()).toBeNull();
  });

  it('labels the transport play control per study', () => {
    tabs()[5].click();
    fixture.detectChanges();
    expect(playButton()?.textContent).toContain('Rotate 180°');
    tabs()[4].click();
    fixture.detectChanges();
    expect(playButton()?.textContent).toContain('Toggle layout');
  });

  it('exposes the interaction studies in the stage subnav', () => {
    tabs()[2].click();
    fixture.detectChanges();
    const buttons = Array.from(
      labRoot().querySelectorAll(
        'solaris-tab-panel[data-active="true"] .motion-lab__subnav button',
      ),
    );
    expect(buttons).toHaveLength(3);
    (buttons[2] as HTMLElement).click();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('[data-testid="interaction-segmented"]'),
    ).toBeTruthy();
  });

  it('preserves disabled semantics on the interaction button study', () => {
    tabs()[2].click();
    fixture.detectChanges();
    const stateButtons = Array.from(
      labRoot().querySelectorAll(
        '.motion-lab__inspector .motion-lab__preset-grid button',
      ),
    );
    (stateButtons[1] as HTMLElement).click();
    fixture.detectChanges();
    const button = labRoot().querySelector(
      '[data-testid="interaction-button"]',
    );
    expect(button?.hasAttribute('disabled')).toBe(true);
  });

  it('samples production tokens and lab overrides into the inspector readout', async () => {
    tabs()[1].click();
    fixture.detectChanges();
    await flushFrames();
    fixture.detectChanges();
    const stateRows = labRoot().querySelectorAll(
      '[data-testid="motion-inspector-state"] > div',
    );
    expect(stateRows.length).toBeGreaterThan(0);
    const stateKinds = new Set(
      Array.from(stateRows).map(
        (row) => (row as HTMLElement).dataset['kind'] ?? '',
      ),
    );
    expect(stateKinds.has('override')).toBe(true);
    const technicalRows = labRoot().querySelectorAll(
      '[data-testid="motion-inspector-technical"] > div',
    );
    expect(technicalRows.length).toBeGreaterThan(0);
    const technicalKinds = new Set(
      Array.from(technicalRows).map(
        (row) => (row as HTMLElement).dataset['kind'] ?? '',
      ),
    );
    expect(technicalKinds.has('production')).toBe(true);
    expect(
      labRoot().querySelector(
        '[data-testid="inspector-technical"] .solaris-collapsible__trigger',
      ),
    ).toBeTruthy();
  });

  it('reports the interaction selection concisely', async () => {
    tabs()[2].click();
    fixture.detectChanges();
    const segmented = labRoot().querySelector(
      'solaris-tab-panel[data-active="true"] .motion-lab__subnav button:last-child',
    ) as HTMLElement;
    segmented.click();
    fixture.detectChanges();
    await flushFrames();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('[data-testid="motion-inspector"]')?.textContent,
    ).toContain('Segmented');
  });

  it('scales lab timing through the playback segmented control', () => {
    const control = labRoot().querySelector(
      '[data-testid="playback-speed"]',
    ) as HTMLElement;
    expect(control?.tagName).toBe('SOLARIS-SEGMENTED-CONTROL');
    const radios = Array.from(
      control.querySelectorAll('[role="radio"]'),
    ) as HTMLElement[];
    expect(radios).toHaveLength(3);
    radios[1].click();
    fixture.detectChanges();
    expect(radios[1].getAttribute('aria-checked')).toBe('true');
  });

  it('clamps custom curve coordinates into their editable ranges', () => {
    const presetButtons = Array.from(
      labRoot().querySelectorAll(
        '.motion-lab__inspector .motion-lab__preset-grid button',
      ),
    );
    (presetButtons[presetButtons.length - 1] as HTMLElement).click();
    fixture.detectChanges();
    const input = labRoot().querySelector(
      '.motion-lab__coordinate-grid input',
    ) as HTMLInputElement;
    input.value = '4';
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    const code =
      labRoot().querySelector('solaris-code-block')?.textContent ?? '';
    expect(code).toContain('cubic-bezier(1,');
  });

  it('restores the previous value for non-finite curve input', () => {
    const input = labRoot().querySelector(
      '.motion-lab__coordinate-grid input',
    ) as HTMLInputElement;
    input.value = 'not-a-number';
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(input.value).toBe('0.16');
  });

  it('exposes the curve handles as sliders with bounded ranges', () => {
    const handles = Array.from(
      labRoot().querySelectorAll('.motion-lab__curve-handle'),
    );
    expect(handles).toHaveLength(2);
    for (const handle of handles) {
      expect(handle.getAttribute('role')).toBe('slider');
      expect(handle.getAttribute('aria-valuemin')).toBe('0');
      expect(handle.getAttribute('aria-valuemax')).toBe('1');
      expect(handle.getAttribute('aria-valuenow')).not.toBeNull();
      expect(handle.getAttribute('aria-valuetext')).toContain('X');
    }
  });

  it('keeps the orbital symbol mounted across repeated replays', () => {
    tabs()[5].click();
    fixture.detectChanges();
    const before = labRoot().querySelector('[data-testid="orbital-symbol"]');
    expect(before).toBeTruthy();
    const replay = playButton() as HTMLElement;
    replay.click();
    fixture.detectChanges();
    replay.click();
    fixture.detectChanges();
    const after = labRoot().querySelector('[data-testid="orbital-symbol"]');
    expect(after).toBe(before);
    const arcs = labRoot().querySelector<HTMLElement>(
      '.motion-lab__orbital-arcs',
    );
    expect(arcs?.style.transform).toContain('rotate(360deg)');
  });

  it('resets the orbital accumulator on reset', () => {
    tabs()[5].click();
    fixture.detectChanges();
    (playButton() as HTMLElement).click();
    fixture.detectChanges();
    fixture.debugElement
      .query(By.css('[data-testid="reset-motion"]'))
      .nativeElement.click();
    fixture.detectChanges();
    const arcs = labRoot().querySelector<HTMLElement>(
      '.motion-lab__orbital-arcs',
    );
    expect(arcs?.style.transform).toBe('');
    (playButton() as HTMLElement).click();
    fixture.detectChanges();
    expect(arcs?.style.transform).toContain('rotate(180deg)');
  });

  it('resets expanded studies when switching tabs', () => {
    tabs()[4].click();
    fixture.detectChanges();
    (playButton() as HTMLElement).click();
    fixture.detectChanges();
    expect(
      labRoot()
        .querySelector('[data-testid="spatial-grid"]')
        ?.getAttribute('data-expanded'),
    ).toBe('true');
    tabs()[5].click();
    fixture.detectChanges();
    expect(labRoot().querySelector('[data-testid="spatial-grid"]')).toBeNull();
  });

  it('closes the presence expand demo with Escape', () => {
    tabs()[3].click();
    fixture.detectChanges();
    const subnav = Array.from(
      labRoot().querySelectorAll(
        'solaris-tab-panel[data-active="true"] .motion-lab__subnav button',
      ),
    );
    (subnav[1] as HTMLElement).click();
    fixture.detectChanges();
    const expand = fixture.debugElement.query(
      By.css('[data-testid="presence-expand"] button'),
    );
    expand.nativeElement.click();
    fixture.detectChanges();
    expect(
      labRoot()
        .querySelector('[data-testid="presence-expand"]')
        ?.querySelector('[aria-expanded="true"]'),
    ).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(
      labRoot()
        .querySelector('[data-testid="presence-expand"]')
        ?.querySelector('[aria-expanded="true"]'),
    ).toBeNull();
  });

  it('toggles the spatial resize study without unmounting the grid', () => {
    tabs()[4].click();
    fixture.detectChanges();
    const grid = labRoot().querySelector('[data-testid="spatial-grid"]');
    expect(grid).toBeTruthy();
    (playButton() as HTMLElement).click();
    fixture.detectChanges();
    expect(grid?.getAttribute('data-expanded')).toBe('true');
  });

  it('simulates reduced motion on the lab scope', () => {
    const toggle = fixture.debugElement.query(
      By.css('[data-testid="reduced-toggle"] input'),
    );
    toggle.nativeElement.click();
    fixture.detectChanges();
    expect(labRoot().getAttribute('data-reduced-motion')).toBe('true');
  });

  it('renders per-study notes and a visible implementation reference', () => {
    tabs()[5].click();
    fixture.detectChanges();
    const notes = labRoot().querySelector('[data-testid="study-notes"]');
    expect(notes?.textContent).toContain('Institutional motion');
    const reference = labRoot().querySelector(
      '[data-testid="implementation-reference"]',
    );
    expect(reference).toBeTruthy();
    expect(
      reference?.querySelector('#motion-lab-reference-title')?.textContent,
    ).toContain('Implementation reference');
    expect(reference?.querySelector('solaris-code-block')).toBeTruthy();
  });

  it('exposes the timeline scrubber with elapsed readout', () => {
    expect(
      labRoot().querySelector('[data-testid="lab-timeline"]'),
    ).toBeTruthy();
    const scrub = labRoot().querySelector('[data-testid="timeline-scrub"]');
    expect(scrub).toBeTruthy();
    expect(
      scrub?.querySelector('[role="slider"]')?.getAttribute('aria-label'),
    ).toContain('Animation time');
    expect(
      labRoot().querySelector('[data-testid="timeline-elapsed"]')?.textContent,
    ).toContain('0 / 400 ms');
    expect(labRoot().querySelector('[data-testid="pause-motion"]')).toBeNull();
  });

  it('shows the multitrack sequence for the stagger study', () => {
    tabs()[4].click();
    fixture.detectChanges();
    const subnav = Array.from(
      labRoot().querySelectorAll(
        'solaris-tab-panel[data-active="true"] .motion-lab__subnav button',
      ),
    );
    (subnav[1] as HTMLElement).click();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('[data-testid="timeline-multitrack"]'),
    ).toBeTruthy();
    expect(
      labRoot().querySelectorAll(
        '[data-testid="timeline-multitrack"] .motion-lab__time-row',
      ).length,
    ).toBe(6);
  });

  it('lists the four profile policies in a comparison table', () => {
    tabs()[0].click();
    fixture.detectChanges();
    const rows = labRoot().querySelectorAll(
      '[data-testid="profile-table"] tbody tr',
    );
    expect(rows.length).toBe(4);
    expect(labRoot().textContent).toContain('300');
    const headers = Array.from(
      labRoot().querySelectorAll('[data-testid="profile-table"] thead th'),
    ).map((header) => header.textContent?.trim() ?? '');
    expect(headers).toHaveLength(4);
    expect(headers[1]).toContain('Duration');
    expect(headers[2]).toContain('Distance');
    expect(headers[3]).toContain('Stagger');
  });

  it('exposes the study status through a semantic tone', () => {
    const status = labRoot().querySelector(
      '.motion-lab__status',
    ) as HTMLElement;
    expect(status?.getAttribute('data-tone')).toBe('neutral');
    expect(status?.querySelector('.motion-lab__status-dot')).toBeTruthy();
  });

  it('stages and restores a spatial resize override', () => {
    const select = fixture.debugElement.query(
      By.css('[data-testid="override-target"]'),
    );
    (
      select.componentInstance as {
        valueChange: { emit: (value: unknown) => void };
      }
    ).valueChange.emit('spatial-resize');
    fixture.detectChanges();
    (
      labRoot().querySelector('[data-testid="override-apply"]') as HTMLElement
    ).click();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('[data-testid="override-restore"]'),
    ).toBeTruthy();
    expect(
      labRoot().querySelector('[data-testid="override-status"]')?.textContent,
    ).toContain('Override staged');
    (
      labRoot().querySelector('[data-testid="override-restore"]') as HTMLElement
    ).click();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('[data-testid="override-restore"]'),
    ).toBeNull();
  });

  it('exports the reference with production and experimental values', async () => {
    (
      labRoot().querySelector(
        '[data-testid="export-production"]',
      ) as HTMLElement
    ).click();
    fixture.detectChanges();
    await flushFrames();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('[data-testid="implementation-reference"]')
        ?.textContent,
    ).toContain('var(--solaris-motion');
    (
      labRoot().querySelector(
        '[data-testid="export-experimental"]',
      ) as HTMLElement
    ).click();
    fixture.detectChanges();
    await flushFrames();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('[data-testid="implementation-reference"]')
        ?.textContent,
    ).toContain('ms');
  });

  it('adjusts duration through the slider keyboard path', () => {
    const thumb = labRoot().querySelector(
      '[data-testid="duration-slider"] [role="slider"]',
    ) as HTMLElement;
    expect(thumb).toBeTruthy();
    thumb.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    fixture.detectChanges();
    expect(
      labRoot().querySelector('.motion-lab__inspector-field output')
        ?.textContent,
    ).toContain('420');
  });

  it('offers six orbital sizes for the brand study', () => {
    tabs()[5].click();
    fixture.detectChanges();
    const sizes = Array.from(
      labRoot().querySelectorAll(
        '.motion-lab__inspector .motion-lab__preset-grid button',
      ),
    );
    expect(sizes).toHaveLength(6);
  });

  it('reseeds Custom from the selected preset without mutating presets', () => {
    const input = labRoot().querySelector(
      '.motion-lab__coordinate-grid solaris-form-field:first-child input',
    ) as HTMLInputElement;
    input.value = '0.5';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const customEasing = (): string =>
      labRoot()
        .querySelectorAll('.motion-lab__easing-mover')[4]
        ?.getAttribute('data-easing') ?? '';
    expect(customEasing()).toContain('0.5');
    const presets = Array.from(
      labRoot().querySelectorAll(
        '.motion-lab__inspector .motion-lab__preset-grid button',
      ),
    ) as HTMLElement[];
    presets[2].click();
    fixture.detectChanges();
    presets[4].click();
    fixture.detectChanges();
    expect(customEasing()).toBe('cubic-bezier(0.16, 1, 0.3, 1)');
    expect(MOTION_LAB_EASINGS[2].curve).toEqual([0.16, 1, 0.3, 1]);
  });

  it('clamps committed dials without touching other studies', async () => {
    const component = fixture.componentInstance as unknown as {
      duration: { set: (value: number) => void };
      journeyPct: { set: (value: number) => void };
      onDurationCommit: () => void;
      onJourneyCommit: () => void;
    };
    component.duration.set(900);
    component.onDurationCommit();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('.motion-lab__inspector-field output')
        ?.textContent,
    ).toContain('800');
    component.journeyPct.set(5);
    component.onJourneyCommit();
    fixture.detectChanges();
    await flushFrames();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('[data-testid="timeline-elapsed"]')?.textContent,
    ).toContain('/ 800 ms');
  });

  it('resets the timeline only for spatial override scopes', () => {
    const component = fixture.componentInstance as unknown as {
      timelineElapsed: { set: (value: number) => void };
      overrideTarget: { set: (value: unknown) => void };
      applyOverride: () => void;
    };
    const select = fixture.debugElement.query(
      By.css('[data-testid="override-target"]'),
    );
    component.timelineElapsed.set(200);
    component.overrideTarget.set('interactions-button');
    (
      labRoot().querySelector('[data-testid="override-apply"]') as HTMLElement
    ).click();
    fixture.detectChanges();
    (
      select.componentInstance as {
        valueChange: { emit: (value: unknown) => void };
      }
    ).valueChange.emit('spatial-stagger');
    fixture.detectChanges();
    (
      labRoot().querySelector('[data-testid="override-apply"]') as HTMLElement
    ).click();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('[data-testid="override-status"]')?.textContent,
    ).toContain('Override staged');
  });

  it('renders effective easing timing through the shared readout', async () => {
    await flushFrames();
    fixture.detectChanges();
    expect(
      labRoot().querySelector('[data-testid="motion-inspector"]')?.textContent,
    ).toContain('Running timing');
  });

  it('scales the spatial resize experimental duration exactly once per speed', () => {
    const component = fixture.componentInstance as unknown as {
      speed: { set: (value: number) => void };
      overrides: {
        set: (
          value: Partial<Record<string, { duration: number; easing: string }>>,
        ) => void;
      };
      reduced: { set: (value: boolean) => void };
      spatialResizeDuration: () => number;
    };
    expect(component.spatialResizeDuration()).toBe(320);
    component.speed.set(0.5);
    expect(component.spatialResizeDuration()).toBe(640);
    component.speed.set(0.25);
    expect(component.spatialResizeDuration()).toBe(1280);
    component.speed.set(1);
    component.overrides.set({
      'spatial-resize': { duration: 600, easing: 'linear' },
    });
    expect(component.spatialResizeDuration()).toBe(600);
    component.speed.set(0.5);
    expect(component.spatialResizeDuration()).toBe(1200);
    component.reduced.set(true);
    expect(component.spatialResizeDuration()).toBe(0);
  });

  it('reports the spatial resize experimental nominal beside production', async () => {
    tabs()[4].click();
    fixture.detectChanges();
    await flushFrames();
    fixture.detectChanges();
    const technical =
      labRoot().querySelector('[data-testid="motion-inspector-technical"]')
        ?.textContent ?? '';
    expect(technical).toContain('--solaris-motion-duration-spatial');
    expect(technical).toContain('320');
    expect(technical).toContain('cubic-bezier(0.16, 1, 0.3, 1)');
  });

  it('formats the spatial live readout with at most one decimal place', async () => {
    tabs()[4].click();
    fixture.detectChanges();
    await flushFrames();
    fixture.detectChanges();
    const grid = labRoot().querySelector(
      '[data-testid="spatial-grid"]',
    ) as unknown as {
      getAnimations: () => Array<{
        effect: { getTiming: () => { duration: number; easing: string } };
      }>;
    };
    const original = (grid as unknown as Record<string, unknown>)[
      'getAnimations'
    ];
    grid.getAnimations = () => [
      {
        effect: {
          getTiming: () => ({
            duration: 1274.4529116554136,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }),
        },
      },
    ];
    try {
      const component = fixture.componentInstance as unknown as {
        refreshInspector: () => void;
      };
      component.refreshInspector();
      fixture.detectChanges();
      const effective =
        labRoot().querySelector('[data-testid="motion-inspector"]')
          ?.textContent ?? '';
      expect(effective).toContain('cubic-bezier(0.16, 1, 0.3, 1)');
      expect(effective).not.toContain('1274.4529116554136');
      expect(effective).toMatch(/1[.,]274[.,]5? ms/);
    } finally {
      (grid as unknown as Record<string, unknown>)['getAnimations'] = original;
    }
  });
});
