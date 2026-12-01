import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { SolarisLineChartComponent } from '../component/line-chart.component';
import type { SolarisChartSeries } from '../../model/chart.types';

const SERIES: readonly SolarisChartSeries[] = [
  {
    id: 'usa',
    label: 'USA',
    points: [
      { x: 'Mon', y: 10 },
      { x: 'Tue', y: 20 },
      { x: 'Wed', y: null },
      { x: 'Thu', y: 15 },
    ],
  },
];

describe('SolarisLineChartComponent variants', () => {
  let fixture: ComponentFixture<SolarisLineChartComponent>;

  const waitForIdle = async (timeoutMs = 10000): Promise<void> => {
    const component = fixture.componentInstance as unknown as {
      transitionPhase: () => string;
    };
    const flush = (): void => {
      try {
        TestBed.flushEffects();
      } catch {
        // Exception: no-empty — best-effort flush between transitions.
      }
      try {
        fixture.detectChanges();
      } catch {
        // Exception: no-empty — fixture may be destroyed between transitions.
      }
    };
    for (let i = 0; i < 5; i += 1) {
      flush();
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
    const deadline = Date.now() + timeoutMs;
    let stable = 0;
    for (;;) {
      flush();
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      flush();
      if (component.transitionPhase() === 'idle') {
        stable += 1;
      } else {
        stable = 0;
      }
      if (stable >= 3) return;
      if (Date.now() > deadline) {
        throw new Error('line chart did not settle');
      }
    }
  };

  class MockResizeObserver {
    static instances: MockResizeObserver[] = [];
    constructor(private readonly callback: (entries: unknown[]) => void) {
      MockResizeObserver.instances.push(this);
    }
    observe(): void {
      // Exception: no-empty-function — ResizeObserver mock requires the observer interface; observation is manual via trigger().
    }
    unobserve(): void {
      // Exception: no-empty-function — ResizeObserver mock requires the observer interface; observation is manual via trigger().
    }
    disconnect(): void {
      // Exception: no-empty-function — ResizeObserver mock requires the observer interface.
    }
    trigger(width: number): void {
      this.callback([{ contentRect: { width } }]);
    }
  }

  const createFixture = (
    series: readonly SolarisChartSeries[] = SERIES,
  ): HTMLElement => {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(SolarisLineChartComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('series', series);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('renders an empty frame without series', async () => {
    const element = createFixture([]);
    await waitForIdle();
    fixture.detectChanges();
    expect(element.querySelector('svg')).not.toBeNull();
    expect(element.querySelectorAll('circle[data-dot]').length).toBe(0);
  });

  it('honors step interpolation and custom labels', async () => {
    createFixture();
    await waitForIdle();
    fixture.componentRef.setInput('step', true);
    fixture.componentRef.setInput('xLabels', ['A', 'B', 'C', 'D']);
    fixture.componentRef.setInput('yFormat', (value: number) => `${value}%`);
    fixture.componentRef.setInput('density', 'compact');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('svg')).not.toBeNull();
  });

  it('renders reference lines', async () => {
    createFixture();
    await waitForIdle();
    fixture.componentRef.setInput('referenceLines', [
      { value: 12, label: 'Target' },
    ]);
    fixture.detectChanges();
    await waitForIdle();
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Target');
  });

  it('remeasures when observed size changes', () => {
    MockResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    try {
      createFixture();
      expect(MockResizeObserver.instances.length).toBeGreaterThan(0);
      for (const observer of MockResizeObserver.instances) {
        observer.trigger(300);
      }
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('svg')).not.toBeNull();
      fixture.destroy();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
