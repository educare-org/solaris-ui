import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisLineChartComponent } from '../component/line-chart.component';
import type { SolarisChartSeries } from '../../model/chart.types';

const SERIES: readonly SolarisChartSeries[] = [
  {
    id: 'usa',
    label: 'USA',
    points: [
      { x: 'Mon', y: 10 },
      { x: 'Tue', y: 20 },
    ],
  },
];

describe('SolarisLineChartComponent branches', () => {
  let fixture: ComponentFixture<SolarisLineChartComponent>;

  function create(series: readonly SolarisChartSeries[] = SERIES): HTMLElement {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(SolarisLineChartComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('series', series);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function seam(): Record<string, () => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      () => unknown
    >;
  }

  it('renders without dots when series are empty', () => {
    const element = create([]);
    expect(element.querySelectorAll('circle[data-dot]').length).toBe(0);
  });

  it('switches interpolation to step mode', () => {
    create();
    fixture.componentRef.setInput('step', true);
    fixture.detectChanges();
    expect(seam()['effectiveInterpolation']()).toBe('step');
    fixture.componentRef.setInput('step', false);
    fixture.detectChanges();
    expect(String(seam()['effectiveInterpolation']()).length).toBeGreaterThan(
      0,
    );
  });

  it('formats custom y values when provided', () => {
    create();
    fixture.componentRef.setInput('yFormat', (value: number) => `${value}%`);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('%');
  });

  it('hides dots for null points only', () => {
    const element = create([
      {
        id: 'gaps',
        label: 'Gaps',
        points: [
          { x: 'Mon', y: null },
          { x: 'Tue', y: 5 },
        ],
      },
    ]);
    expect(element.querySelectorAll('circle[data-dot]').length).toBe(1);
  });
});
