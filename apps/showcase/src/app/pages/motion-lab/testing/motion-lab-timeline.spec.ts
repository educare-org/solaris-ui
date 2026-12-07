import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import {
  provideSolarisTranslateTesting,
  SolarisSegmentedControlComponent,
  SolarisSliderComponent,
  SolarisSwitchComponent,
} from '@solaris-ui/angular';

import { flattenTestTranslations } from '../../../shared/testing/flatten-test-translations';
import { MotionLabTimeline } from '../component/motion-lab-timeline';
import { MOTION_LAB_TRANSLATIONS } from '../translation';

const FLAT_LAB_TRANSLATIONS = {
  'en-US': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['en-US']),
  'pt-BR': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['pt-BR']),
  'es-419': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['es-419']),
};

async function setup(
  overrides: Partial<{
    timelineVisible: boolean;
    elapsed: number;
    total: number;
    playing: boolean;
    motionReduced: boolean;
    reduced: boolean;
    showPlay: boolean;
    speed: number;
    staggerVisible: boolean;
    staggerStep: number;
    staggerDuration: number;
  }> = {},
): Promise<ComponentFixture<MotionLabTimeline>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [MotionLabTimeline],
    providers: [
      provideSolarisTranslateTesting({
        translations: FLAT_LAB_TRANSLATIONS,
      }),
    ],
  }).compileComponents();
  const fixture = TestBed.createComponent(MotionLabTimeline);
  fixture.componentRef.setInput(
    'timelineVisible',
    overrides.timelineVisible ?? true,
  );
  fixture.componentRef.setInput('elapsed', overrides.elapsed ?? 0);
  fixture.componentRef.setInput('total', overrides.total ?? 400);
  fixture.componentRef.setInput('elapsedLabel', '0 / 400 ms');
  fixture.componentRef.setInput('timeTitle', 'Animation time');
  fixture.componentRef.setInput(
    'staggerVisible',
    overrides.staggerVisible ?? false,
  );
  fixture.componentRef.setInput('staggerItems', [0, 1, 2, 3, 4, 5]);
  fixture.componentRef.setInput('staggerStep', overrides.staggerStep ?? 40);
  fixture.componentRef.setInput(
    'staggerDuration',
    overrides.staggerDuration ?? 400,
  );
  fixture.componentRef.setInput('playing', overrides.playing ?? false);
  fixture.componentRef.setInput(
    'motionReduced',
    overrides.motionReduced ?? false,
  );
  fixture.componentRef.setInput('reduced', overrides.reduced ?? false);
  fixture.componentRef.setInput('showPlay', overrides.showPlay ?? true);
  fixture.componentRef.setInput('playLabelKey', 'motion-lab.action.play');
  fixture.componentRef.setInput('speed', overrides.speed ?? 1);
  fixture.componentRef.setInput('speedOptions', [
    { value: 0.25, label: '0.25×' },
    { value: 0.5, label: '0.5×' },
    { value: 1, label: '1×' },
  ]);
  fixture.detectChanges();
  return fixture;
}

function percent(element: HTMLElement, property: 'left' | 'width'): number {
  return Number.parseFloat(element.style[property].replace('%', ''));
}

describe('MotionLabTimeline', () => {
  it('renders the elapsed readout and a bounded scrubber', async () => {
    const fixture = await setup({ elapsed: 200, total: 800 });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[data-testid="lab-timeline"]')).toBeTruthy();
    expect(
      root.querySelector('[data-testid="timeline-elapsed"]')?.textContent,
    ).toContain('0 / 400 ms');
    const scrub = fixture.debugElement.query(
      By.directive(SolarisSliderComponent),
    );
    expect(scrub.componentInstance.max()).toBe(800);
    expect(scrub.componentInstance.value()).toBe(200);
  });

  it('emits play, pause, reset and reduced intents', async () => {
    const fixture = await setup({ playing: true });
    const component = fixture.componentInstance;
    const played: unknown[][] = [];
    const paused: unknown[][] = [];
    const reset: unknown[][] = [];
    const reduced: boolean[] = [];
    component.playRequested.subscribe(() => played.push([]));
    component.pauseRequested.subscribe(() => paused.push([]));
    component.resetRequested.subscribe(() => reset.push([]));
    component.reducedChange.subscribe((value) => reduced.push(value));
    const root = fixture.nativeElement as HTMLElement;
    (root.querySelector('[data-testid="play-motion"]') as HTMLElement).click();
    (root.querySelector('[data-testid="pause-motion"]') as HTMLElement).click();
    (root.querySelector('[data-testid="reset-motion"]') as HTMLElement).click();
    fixture.debugElement
      .query(By.directive(SolarisSwitchComponent))
      .componentInstance.checkedChange.emit(true);
    expect(played).toHaveLength(1);
    expect(paused).toHaveLength(1);
    expect(reset).toHaveLength(1);
    expect(reduced).toEqual([true]);
  });

  it('hides the play control for studies without playback and pause while idle', async () => {
    const hidden = await setup({ showPlay: false, playing: false });
    expect(
      (hidden.nativeElement as HTMLElement).querySelector(
        '[data-testid="play-motion"]',
      ),
    ).toBeNull();
    const idle = await setup({ showPlay: true, playing: false });
    expect(
      (idle.nativeElement as HTMLElement).querySelector(
        '[data-testid="play-motion"]',
      ),
    ).toBeTruthy();
    expect(
      (idle.nativeElement as HTMLElement).querySelector(
        '[data-testid="pause-motion"]',
      ),
    ).toBeNull();
  });

  it('hides the whole timeline section when the study has no timeline', async () => {
    const fixture = await setup({ timelineVisible: false });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[data-testid="lab-timeline"]')).toBeNull();
    expect(root.querySelector('[data-testid="play-motion"]')).toBeTruthy();
    expect(root.querySelector('[data-testid="reset-motion"]')).toBeTruthy();
  });

  it('forwards scrub seeks without owning the clock', async () => {
    const fixture = await setup({ elapsed: 100, total: 400 });
    const sought: number[] = [];
    fixture.componentInstance.seekRequested.subscribe((value) =>
      sought.push(value),
    );
    const thumb = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="timeline-scrub"] [role="slider"]',
    ) as HTMLElement;
    thumb.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    fixture.detectChanges();
    expect(sought).toEqual([101]);
    expect(fixture.componentInstance.elapsed()).toBe(100);
  });

  it('disables scrubbing under reduced motion', async () => {
    const fixture = await setup({ motionReduced: true });
    const thumb = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="timeline-scrub"] [role="slider"]',
    ) as HTMLElement;
    expect(thumb.getAttribute('aria-disabled')).toBe('true');
  });

  it('forwards playback speed changes through the public segmented control', async () => {
    const fixture = await setup({ speed: 1 });
    const changed: number[] = [];
    fixture.componentInstance.speedChange.subscribe((value) =>
      changed.push(value),
    );
    const control = fixture.debugElement.query(
      By.directive(SolarisSegmentedControlComponent),
    );
    expect(control.nativeElement.tagName).toBe('SOLARIS-SEGMENTED-CONTROL');
    expect(control.nativeElement.getAttribute('appearance')).toBe('plain');
    expect(control.nativeElement.getAttribute('distribution')).toBe('uniform');
    const radios = Array.from(
      control.nativeElement.querySelectorAll('[role="radio"]'),
    ) as HTMLElement[];
    expect(radios).toHaveLength(3);
    radios[1].click();
    fixture.detectChanges();
    expect(radios[1].getAttribute('aria-checked')).toBe('true');
    expect(changed).toEqual([0.5]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      '0.5×',
    );
  });

  it('renders the stagger multitrack with delay offsets', async () => {
    const fixture = await setup({
      staggerVisible: true,
      elapsed: 200,
      total: 600,
      staggerStep: 40,
      staggerDuration: 400,
    });
    const root = fixture.nativeElement as HTMLElement;
    const rows = root.querySelectorAll(
      '[data-testid="timeline-multitrack"] .motion-lab__time-row',
    );
    expect(rows.length).toBe(6);
    const firstBar = rows[0].querySelector(
      '.motion-lab__time-bar',
    ) as HTMLElement;
    expect(percent(firstBar, 'left')).toBeCloseTo(0, 5);
    expect(percent(firstBar, 'width')).toBeCloseTo((400 * 100) / 600, 5);
    const firstFill = rows[0].querySelector(
      '.motion-lab__time-fill',
    ) as HTMLElement;
    expect(percent(firstFill, 'width')).toBeCloseTo(50, 5);
    const lastBar = rows[5].querySelector(
      '.motion-lab__time-bar',
    ) as HTMLElement;
    expect(percent(lastBar, 'left')).toBeCloseTo((5 * 40 * 100) / 600, 5);
    const cursor = root.querySelector(
      '.motion-lab__time-cursor',
    ) as HTMLElement;
    expect(percent(cursor, 'left')).toBeCloseTo((200 * 100) / 600, 5);
  });

  it('hides the multitrack outside the stagger study', async () => {
    const fixture = await setup({ staggerVisible: false });
    expect(
      (fixture.nativeElement as HTMLElement).querySelector(
        '[data-testid="timeline-multitrack"]',
      ),
    ).toBeNull();
  });

  it('clamps bars and cursor at the temporal limits', async () => {
    const fixture = await setup({
      staggerVisible: true,
      elapsed: 0,
      total: 0,
      staggerStep: 40,
      staggerDuration: 400,
    });
    const root = fixture.nativeElement as HTMLElement;
    const bar = root.querySelector('.motion-lab__time-bar') as HTMLElement;
    const fill = root.querySelector('.motion-lab__time-fill') as HTMLElement;
    const cursor = root.querySelector(
      '.motion-lab__time-cursor',
    ) as HTMLElement;
    for (const [element, property] of [
      [bar, 'left'],
      [bar, 'width'],
      [fill, 'width'],
      [cursor, 'left'],
    ] as const) {
      expect(Number.isFinite(percent(element, property))).toBe(true);
      expect(percent(element, property)).toBe(0);
    }
  });

  it('reflects dynamic totals without a second state machine', async () => {
    const fixture = await setup({ elapsed: 0, total: 400 });
    fixture.componentRef.setInput('total', 800);
    fixture.componentRef.setInput('elapsed', 800);
    fixture.detectChanges();
    const scrub = fixture.debugElement.query(
      By.directive(SolarisSliderComponent),
    );
    expect(scrub.componentInstance.max()).toBe(800);
    expect(scrub.componentInstance.value()).toBe(800);
  });

  it('destroys without orphaned listeners', async () => {
    const fixture = await setup();
    expect(() => fixture.destroy()).not.toThrow();
  });
});
