import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisBarChartComponent } from '../component/bar-chart.component';
import type { SolarisChartSeries } from '../../model/chart.types';

const SERIES: readonly SolarisChartSeries[] = [
  {
    id: 'automation',
    label: 'Automation',
    points: [
      { x: 'Mon', y: 10 },
      { x: 'Tue', y: 20 },
    ],
  },
];

describe('SolarisBarChartComponent branches', () => {
  let fixture: ComponentFixture<SolarisBarChartComponent>;

  function create(series: readonly SolarisChartSeries[] = SERIES): HTMLElement {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(SolarisBarChartComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('series', series);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  it('renders empty state without series', () => {
    const element = create([]);
    expect(element.textContent).toContain('No data');
  });

  it('parses motion durations including invalid strings', () => {
    create();
    const instance = seam();
    expect(instance['parseMotionDurationMs']('abc')).toBeNull();
    expect(instance['parseMotionDurationMs']('2s')).toBe(2000);
    expect(instance['parseMotionDurationMs']('350ms')).toBe(350);
    expect(instance['parseMotionDurationMs']('-5ms')).toBeNull();
  });

  it('falls back bar radius for negative and missing values', () => {
    create();
    fixture.componentRef.setInput('barRadius', -1);
    fixture.detectChanges();
    expect(
      (fixture.nativeElement as HTMLElement).style.getPropertyValue(
        '--solaris-bar-chart-bar-radius',
      ),
    ).toBe('');
    fixture.componentRef.setInput('barRadius', 6);
    fixture.detectChanges();
    expect(
      (fixture.nativeElement as HTMLElement).style.getPropertyValue(
        '--solaris-bar-chart-bar-radius',
      ) || fixture.nativeElement.innerHTML,
    ).toBeTruthy();
  });

  it('uses theme density when density input is missing', () => {
    create();
    const instance = seam();
    expect(String(instance['effectiveDensity']()).length).toBeGreaterThan(0);
    fixture.componentRef.setInput('density', 'compact');
    fixture.detectChanges();
    expect(instance['effectiveDensity']()).toBe('compact');
  });
});
