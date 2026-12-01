import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { SolarisBarChartComponent } from '../component/bar-chart.component';
import type { SolarisChartSeries } from '../../model/chart.types';

const SERIES: readonly SolarisChartSeries[] = [
  {
    id: 'automation',
    label: 'Automation',
    points: [
      { x: 'Mon', y: 10 },
      { x: 'Tue', y: 20 },
      { x: 'Wed', y: 15 },
      { x: 'Thu', y: null },
    ],
  },
];

describe('SolarisBarChartComponent marks', () => {
  let fixture: ComponentFixture<SolarisBarChartComponent>;

  class MockResizeObserver {
    static instances: MockResizeObserver[] = [];
    constructor(private readonly callback: (entries: unknown[]) => void) {
      MockResizeObserver.instances.push(this);
    }
    observe(): void {
      // Exception: no-empty-function — ResizeObserver mock requires the observer interface.
    }
    unobserve(): void {
      // Exception: no-empty-function — ResizeObserver mock requires the observer interface.
    }
    disconnect(): void {
      // Exception: no-empty-function — ResizeObserver mock requires the observer interface.
    }
    trigger(): void {
      this.callback([{ contentRect: { width: 300, height: 200 } }]);
    }
  }

  const createFixture = (): HTMLElement => {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(SolarisBarChartComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('series', SERIES);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  const seam = (): Record<string, (...args: unknown[]) => unknown> =>
    fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;

  const mark = () => ({ seriesId: 'automation', index: 1 });

  it('focuses and activates marks', () => {
    const element = createFixture();
    const instance = seam();
    const selected: unknown[] = [];
    fixture.componentInstance.pointSelect.subscribe((v) => selected.push(v));
    instance['onMarkFocus'](mark());
    fixture.detectChanges();
    expect(element.textContent).toContain('Tue');
    instance['onMarkActivate'](mark());
    expect(selected).toHaveLength(1);
  });

  it('activates marks with Enter and Space', () => {
    createFixture();
    const instance = seam();
    const selected: unknown[] = [];
    fixture.componentInstance.pointSelect.subscribe((v) => selected.push(v));
    const markFor = mark();
    instance['onMarkKeydown'](
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      markFor,
    );
    expect(selected).toHaveLength(1);
    instance['onMarkKeydown'](
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
      markFor,
    );
    expect(selected).toHaveLength(2);
    instance['onMarkKeydown'](
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      markFor,
    );
    expect(selected).toHaveLength(2);
  });

  it('remeasures when observed size changes', () => {
    MockResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    try {
      const element = createFixture();
      expect(MockResizeObserver.instances.length).toBeGreaterThan(0);
      for (const observer of MockResizeObserver.instances) {
        observer.trigger();
      }
      fixture.detectChanges();
      expect(element.querySelector('svg')).not.toBeNull();
      fixture.destroy();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
