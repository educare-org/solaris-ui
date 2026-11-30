import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { Signal } from '@angular/core';

import { assertPresent } from '../../../../../testing/solaris-test-utilities';
import { SolarisChartShellComponent } from '../component/chart-shell.component';
import type { SolarisChartSeries } from '../../model/chart.types';

type ChartShellSeam = {
  onPeriodSelect: (value: string) => void;
  onDisplayModeSelect: (value: string) => void;
  period: Signal<unknown>;
  view: Signal<unknown>;
  displayMode: Signal<unknown>;
};

type OutputSink = {
  subscribe: (fn: (value: unknown) => void) => unknown;
};

const SERIES: readonly SolarisChartSeries[] = [
  {
    id: 'automation',
    label: 'Task Automation',
    points: [
      { x: 28, y: 180 },
      { x: 29, y: 210 },
    ],
  },
  {
    id: 'queries',
    label: 'User Queries',
    points: [{ x: 28, y: 60 }],
  },
];

describe('SolarisChartShellComponent adversarial', () => {
  let fixture: ComponentFixture<SolarisChartShellComponent>;

  const createFixture = () => {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(SolarisChartShellComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('series', SERIES);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  const seam = (): ChartShellSeam =>
    fixture.componentInstance as unknown as ChartShellSeam;

  const liveRegion = (el: HTMLElement): HTMLElement =>
    assertPresent(
      el.querySelector('span[aria-live="polite"]'),
      'live region',
    ) as HTMLElement;

  const legendButtons = (el: HTMLElement): readonly HTMLButtonElement[] =>
    Array.from(
      el.querySelectorAll<HTMLButtonElement>(
        '.solaris-chart-shell__legend-item',
      ),
    );

  it('replaces the canvas with the empty state when every series is hidden, keeping the legend', () => {
    const el = createFixture();
    expect(el.querySelector('[role="img"]')).toBeTruthy();
    expect(legendButtons(el).length).toBe(2);

    fixture.componentRef.setInput(
      'series',
      SERIES.map((s) => ({ ...s, hidden: true })),
    );
    fixture.detectChanges();

    expect(el.querySelector('[role="img"]')).toBeNull();
    expect(legendButtons(el).length).toBe(2);
  });

  it('restores the canvas when a series becomes visible again', () => {
    const el = createFixture();
    fixture.componentRef.setInput(
      'series',
      SERIES.map((s) => ({ ...s, hidden: true })),
    );
    fixture.detectChanges();
    expect(el.querySelector('[role="img"]')).toBeNull();

    fixture.componentRef.setInput('series', SERIES);
    fixture.detectChanges();

    expect(el.querySelector('[role="img"]')).toBeTruthy();
  });

  it('announces period changes in the live region', () => {
    const el = createFixture();
    expect(seam().period()).toBe('week');

    seam().onPeriodSelect('month');
    fixture.detectChanges();

    expect(seam().period()).toBe('month');
    expect(liveRegion(el).textContent?.length ?? 0).toBeGreaterThan(0);
  });

  it('sets the period without emitting rangeChange for year', () => {
    createFixture();
    const out = fixture.componentInstance as unknown as Record<
      string,
      OutputSink
    >;
    let rangeChanges = 0;
    out['rangeChange'].subscribe(() => rangeChanges++);

    seam().onPeriodSelect('year');
    fixture.detectChanges();

    expect(seam().period()).toBe('year');
    expect(rangeChanges).toBe(0);
  });

  it('flips display mode without touching the projected canvas', () => {
    const el = createFixture();
    const canvas = el.querySelector('[role="img"]');
    expect(canvas).toBeTruthy();

    seam().onDisplayModeSelect('list');
    fixture.detectChanges();

    expect(seam().displayMode()).toBe('list');
    expect(el.getAttribute('data-display-mode')).toBe('list');
    expect(el.querySelector('[role="img"]')).toBe(canvas);
  });

  it('prioritises loading over error when both are set', () => {
    const el = createFixture();
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('error', 'Boom');
    fixture.componentRef.setInput('series', []);
    fixture.detectChanges();

    expect(el.querySelector('[role="status"]')).toBeTruthy();
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  it('summarises the full dataset in the canvas label', () => {
    const el = createFixture();
    const canvas = assertPresent(
      el.querySelector('[role="img"]'),
      'canvas',
    ) as HTMLElement;
    const label = canvas.getAttribute('aria-label') ?? '';

    expect(label).toContain('Task Automation');
    expect(label).toContain('User Queries');
  });
});
