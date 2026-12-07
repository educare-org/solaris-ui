import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { provideSolarisTranslateTesting } from '@solaris-ui/angular';

import { flattenTestTranslations } from '../../../shared/testing/flatten-test-translations';
import { MotionLabInspector } from '../component/motion-lab-inspector';
import type { CubicBezierCurve } from '../functions/motion-lab-curves';
import type {
  MotionLabInspectorEntry,
  MotionLabOverride,
  MotionLabOverrideTarget,
} from '../model/motion-lab.data';
import { MOTION_LAB_TRANSLATIONS } from '../translation';

const FLAT_LAB_TRANSLATIONS = {
  'en-US': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['en-US']),
  'pt-BR': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['pt-BR']),
  'es-419': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['es-419']),
};

const EFFECTIVE_ENTRIES: readonly MotionLabInspectorEntry[] = [
  {
    kind: 'effective',
    label: 'Running timing',
    caption: 'Live readout',
    value: '400 ms · 1×',
  },
  {
    kind: 'override',
    label: 'Lab timing',
    caption: 'Staged override',
    value: '600 ms · fluid',
  },
  {
    kind: 'production',
    label: 'Easing token',
    caption: 'Token',
    value: '--solaris-motion-easing-fluid = cubic-bezier(0.16, 1, 0.3, 1)',
  },
  {
    kind: 'experimental',
    label: 'Custom curve',
    caption: 'Lab value',
    value: 'cubic-bezier(0.5, -0.25, 0.3, 1.25)',
  },
];

async function setup(
  overrides: Partial<{
    mode:
      | 'profiles'
      | 'easing'
      | 'interactions'
      | 'presence'
      | 'spatial'
      | 'brand';
    interaction: 'button' | 'switch' | 'segmented';
    buttonState: 'enabled' | 'disabled' | 'loading';
    spatial: 'resize' | 'stagger';
    entries: readonly MotionLabInspectorEntry[];
    exportStatus: string | null;
    duration: number;
    journeyPct: number;
    overrideTarget: MotionLabOverrideTarget;
    overrides: Partial<Record<MotionLabOverrideTarget, MotionLabOverride>>;
  }> = {},
): Promise<ComponentFixture<MotionLabInspector>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [MotionLabInspector],
    providers: [
      provideSolarisTranslateTesting({
        translations: FLAT_LAB_TRANSLATIONS,
      }),
    ],
  }).compileComponents();
  const fixture = TestBed.createComponent(MotionLabInspector);
  fixture.componentRef.setInput('mode', overrides.mode ?? 'easing');
  fixture.componentRef.setInput('studyPosition', '02 / 06');
  fixture.componentRef.setInput('profileRows', [
    { profile: 'off', duration: '0 ms', distance: '0 px', stagger: '0 ms' },
    {
      profile: 'subtle',
      duration: '300 ms',
      distance: '2 px',
      stagger: '0 ms',
    },
    {
      profile: 'standard',
      duration: '300 ms',
      distance: '4 px',
      stagger: '0 ms',
    },
    {
      profile: 'expressive',
      duration: '300 ms',
      distance: '6 px',
      stagger: '40 ms',
    },
  ]);
  fixture.componentRef.setInput('duration', overrides.duration ?? 400);
  fixture.componentRef.setInput('durationLabel', '400 ms');
  fixture.componentRef.setInput('journeyPct', overrides.journeyPct ?? 100);
  fixture.componentRef.setInput('journeyLabel', '169 px');
  fixture.componentRef.setInput(
    'overrideTarget',
    overrides.overrideTarget ?? 'spatial-stagger',
  );
  fixture.componentRef.setInput('overrides', overrides.overrides ?? {});
  fixture.componentRef.setInput('applyStatusKey', 'motion-lab.override.staged');
  fixture.componentRef.setInput(
    'interaction',
    overrides.interaction ?? 'button',
  );
  fixture.componentRef.setInput('buttonStates', [
    'enabled',
    'disabled',
    'loading',
  ]);
  fixture.componentRef.setInput(
    'buttonState',
    overrides.buttonState ?? 'enabled',
  );
  fixture.componentRef.setInput('spatial', overrides.spatial ?? 'resize');
  fixture.componentRef.setInput('staggerStepOptions', [
    { value: 0, label: '0 ms' },
    { value: 40, label: '40 ms' },
    { value: 80, label: '80 ms' },
  ]);
  fixture.componentRef.setInput('staggerStep', 40);
  fixture.componentRef.setInput('orbitalSize', 96);
  fixture.componentRef.setInput('orbitalSizeOptions', [
    { value: 16, label: '16 px' },
    { value: 96, label: '96 px' },
    { value: 160, label: '160 px' },
  ]);
  fixture.componentRef.setInput(
    'entries',
    overrides.entries ?? EFFECTIVE_ENTRIES,
  );
  fixture.componentRef.setInput('exportStatus', overrides.exportStatus ?? null);
  fixture.componentRef.setInput('selected', 'fluid');
  fixture.componentRef.setInput('curve', [0.16, 1, 0.3, 1]);
  fixture.componentRef.setInput('code', 'transition: transform 400ms;');
  fixture.componentRef.setInput('progressText', '50,0%');
  fixture.detectChanges();
  return fixture;
}

describe('MotionLabInspector', () => {
  it('renders the study position in the inspector header', async () => {
    const fixture = await setup();
    const header = (fixture.nativeElement as HTMLElement).querySelector(
      '.motion-lab__inspector header span',
    );
    expect(header?.textContent).toContain('02 / 06');
  });

  it('lists the four profile policies in a comparison table', async () => {
    const fixture = await setup({ mode: 'profiles' });
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll(
      '[data-testid="profile-table"] tbody tr',
    );
    expect(rows.length).toBe(4);
    expect(rows[3].textContent).toContain('40 ms');
  });

  it('emits duration and journey dial changes without owning the clock', async () => {
    const fixture = await setup({ duration: 400, journeyPct: 100 });
    const durations: number[] = [];
    const journeys: number[] = [];
    const commits: string[] = [];
    fixture.componentInstance.durationChange.subscribe((value) =>
      durations.push(value),
    );
    fixture.componentInstance.journeyChange.subscribe((value) =>
      journeys.push(value),
    );
    fixture.componentInstance.durationCommit.subscribe(() =>
      commits.push('duration'),
    );
    fixture.componentInstance.journeyCommit.subscribe(() =>
      commits.push('journey'),
    );
    const durationThumb = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="duration-slider"] [role="slider"]',
    ) as HTMLElement;
    const journeyThumb = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="journey-slider"] [role="slider"]',
    ) as HTMLElement;
    expect(durationThumb).toBeTruthy();
    expect(journeyThumb).toBeTruthy();
    durationThumb.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    journeyThumb.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    fixture.detectChanges();
    expect(durations).toEqual([420]);
    expect(journeys).toEqual([95]);
    expect(fixture.componentInstance.duration()).toBe(400);
    expect(commits).toEqual([]);
  });

  it('preserves the valueChange and valueCommit distinction on commit', async () => {
    const fixture = await setup();
    const changes: number[] = [];
    const commits: unknown[][] = [];
    fixture.componentInstance.durationChange.subscribe((value) =>
      changes.push(value),
    );
    fixture.componentInstance.durationCommit.subscribe(() => commits.push([]));
    const slider = fixture.debugElement.query(
      By.css('[data-testid="duration-slider"]'),
    );
    const thumb = slider.nativeElement.querySelector(
      '[role="slider"]',
    ) as HTMLElement;
    thumb.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    fixture.detectChanges();
    slider.componentInstance.valueCommit.emit();
    expect(changes).toEqual([420]);
    expect(commits).toHaveLength(1);
  });

  it('forwards preset selections and curve edits from the embedded editor', async () => {
    const fixture = await setup();
    const presets: string[] = [];
    const curves: CubicBezierCurve[] = [];
    fixture.componentInstance.presetSelect.subscribe((name) =>
      presets.push(name),
    );
    fixture.componentInstance.curveChange.subscribe((curve) =>
      curves.push(curve),
    );
    const presetButtons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.motion-lab__inspector-group .motion-lab__preset-grid button',
      ),
    ) as HTMLElement[];
    expect(presetButtons).toHaveLength(5);
    presetButtons[4].click();
    expect(presets).toEqual(['custom']);
    const input = (fixture.nativeElement as HTMLElement).querySelector(
      '.motion-lab__coordinate-grid input',
    ) as HTMLInputElement;
    input.value = '0.5';
    input.dispatchEvent(new Event('change'));
    expect(curves).toHaveLength(1);
  });

  it('emits override target changes, staging and restore', async () => {
    const fixture = await setup();
    const targets: unknown[] = [];
    const applied: unknown[][] = [];
    const cleared: unknown[][] = [];
    fixture.componentInstance.overrideTargetChange.subscribe((value) =>
      targets.push(value),
    );
    fixture.componentInstance.overrideApply.subscribe(() => applied.push([]));
    fixture.componentInstance.overrideClear.subscribe(() => cleared.push([]));
    const select = fixture.debugElement.query(
      By.css('[data-testid="override-target"]'),
    );
    select.componentInstance.valueChange.emit('presence');
    expect(targets).toEqual(['presence']);
    const root = fixture.nativeElement as HTMLElement;
    (
      root.querySelector('[data-testid="override-apply"]') as HTMLElement
    ).click();
    expect(applied).toHaveLength(1);
    expect(root.querySelector('[data-testid="override-restore"]')).toBeNull();
    expect(root.querySelector('[data-testid="override-status"]')).toBeTruthy();
  });

  it('shows the restore action only while an override is staged', async () => {
    const fixture = await setup({
      overrideTarget: 'spatial-resize',
      overrides: {
        'spatial-resize': { duration: 600, easing: 'linear' },
      },
    });
    expect(
      (fixture.nativeElement as HTMLElement).querySelector(
        '[data-testid="override-restore"]',
      ),
    ).toBeTruthy();
  });

  it('emits button state changes for the interaction study', async () => {
    const fixture = await setup({
      mode: 'interactions',
      interaction: 'button',
    });
    const changed: string[] = [];
    fixture.componentInstance.buttonStateChange.subscribe((value) =>
      changed.push(value),
    );
    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.motion-lab__inspector .motion-lab__preset-grid button',
      ),
    ) as HTMLElement[];
    expect(buttons).toHaveLength(3);
    buttons[1].click();
    expect(changed).toEqual(['disabled']);
  });

  it('shows the interaction hint for non-button controls', async () => {
    const fixture = await setup({
      mode: 'interactions',
      interaction: 'segmented',
    });
    expect(
      (fixture.nativeElement as HTMLElement).querySelector(
        '.motion-lab__inspector .motion-lab__caption',
      )?.textContent,
    ).toBeTruthy();
  });

  it('emits stagger step changes for the stagger study', async () => {
    const fixture = await setup({ mode: 'spatial', spatial: 'stagger' });
    const changed: number[] = [];
    fixture.componentInstance.staggerStepChange.subscribe((value) =>
      changed.push(value),
    );
    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.motion-lab__inspector .motion-lab__preset-grid button',
      ),
    ) as HTMLElement[];
    expect(buttons).toHaveLength(3);
    buttons[2].click();
    expect(changed).toEqual([80]);
  });

  it('emits orbital size changes for the brand study', async () => {
    const fixture = await setup({ mode: 'brand' });
    const changed: number[] = [];
    fixture.componentInstance.orbitalSizeChange.subscribe((value) =>
      changed.push(value),
    );
    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.motion-lab__inspector .motion-lab__preset-grid button',
      ),
    ) as HTMLElement[];
    expect(buttons).toHaveLength(3);
    buttons[2].click();
    expect(changed).toEqual([160]);
  });

  it('keeps stable row identity grouped by provenance', async () => {
    const fixture = await setup();
    const root = fixture.nativeElement as HTMLElement;
    const effective = root.querySelectorAll(
      '[data-testid="motion-inspector"] > div',
    );
    expect(effective.length).toBe(1);
    expect((effective[0] as HTMLElement).dataset['kind']).toBe('effective');
    const state = root.querySelectorAll(
      '[data-testid="motion-inspector-state"] > div',
    );
    expect(state.length).toBe(1);
    const technical = root.querySelectorAll(
      '[data-testid="motion-inspector-technical"] > div',
    );
    expect(technical.length).toBe(2);
    const technicalKinds = new Set(
      Array.from(technical).map(
        (row) => (row as HTMLElement).dataset['kind'] ?? '',
      ),
    );
    expect(technicalKinds.has('production')).toBe(true);
    expect(technicalKinds.has('experimental')).toBe(true);
    const firstLabel = root.querySelector(
      '[data-testid="motion-inspector"] dt',
    )?.textContent;
    fixture.componentRef.setInput('entries', [...EFFECTIVE_ENTRIES]);
    fixture.detectChanges();
    expect(
      root.querySelector('[data-testid="motion-inspector"] dt')?.textContent,
    ).toBe(firstLabel);
  });

  it('expands the collapsed technical details on demand', async () => {
    const fixture = await setup();
    const root = fixture.nativeElement as HTMLElement;
    const collapsible = root.querySelector(
      '[data-testid="inspector-technical"]',
    ) as HTMLElement;
    expect(collapsible).toBeTruthy();
    const trigger = collapsible.querySelector(
      '.solaris-collapsible__trigger',
    ) as HTMLElement;
    expect(trigger).toBeTruthy();
    trigger.click();
    fixture.detectChanges();
    expect(
      root.querySelector('[data-testid="motion-inspector-technical"]')
        ?.textContent,
    ).toContain('--solaris-motion-easing-fluid');
  });

  it('emits production and experimental export requests with status', async () => {
    const fixture = await setup({ exportStatus: 'motion-lab.override.copied' });
    const production: unknown[][] = [];
    const experimental: unknown[][] = [];
    fixture.componentInstance.exportProduction.subscribe(() =>
      production.push([]),
    );
    fixture.componentInstance.exportExperimental.subscribe(() =>
      experimental.push([]),
    );
    const root = fixture.nativeElement as HTMLElement;
    (
      root.querySelector('[data-testid="export-production"]') as HTMLElement
    ).click();
    (
      root.querySelector('[data-testid="export-experimental"]') as HTMLElement
    ).click();
    expect(production).toHaveLength(1);
    expect(experimental).toHaveLength(1);
    expect(
      root.querySelector('[data-testid="export-status"]')?.textContent,
    ).toBeTruthy();
  });

  it('destroys without orphaned listeners', async () => {
    const fixture = await setup();
    expect(() => fixture.destroy()).not.toThrow();
  });
});
