import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisPieChartComponent } from '../component/pie-chart.component';
import type { SolarisChartSlice } from '../../model/chart.types';

const SLICES: readonly SolarisChartSlice[] = [
  { id: 'fundamental', label: 'Fundamental', value: 1240 },
  { id: 'medio', label: 'Médio', value: 860 },
  { id: 'eja', label: 'EJA', value: 310 },
];

describe('SolarisPieChartComponent navigation', () => {
  let fixture: ComponentFixture<SolarisPieChartComponent>;

  const createFixture = (
    slices: readonly SolarisChartSlice[] = SLICES,
  ): HTMLElement => {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(SolarisPieChartComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('series', []);
    fixture.componentRef.setInput('slices', slices);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  const slicesOf = (element: HTMLElement): SVGGraphicsElement[] =>
    Array.from(element.querySelectorAll<SVGGraphicsElement>('[data-slice]'));

  const key = (target: Element, key: string): void => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  };

  it('moves focus between slices with arrows, home, and end', () => {
    const element = createFixture();
    const [first, second, last] = slicesOf(element);
    first.focus();
    key(first, 'ArrowRight');
    expect(document.activeElement).toBe(second);
    key(second, 'ArrowLeft');
    expect(document.activeElement).toBe(first);
    key(first, 'End');
    expect(document.activeElement).toBe(last);
    key(last, 'Home');
    expect(document.activeElement).toBe(first);
    key(first, 'Enter');
    key(first, ' ');
    key(first, 'x');
  });

  it('shows gauge tooltips on hover', () => {
    const element = createFixture();
    fixture.componentRef.setInput('variant', 'gauge');
    fixture.detectChanges();
    const instance = fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    (
      instance['hoveredId'] as unknown as { set: (id: string | null) => void }
    ).set('fundamental');
    fixture.detectChanges();
    expect(element.querySelector('.solaris-pie-chart__tooltip')).not.toBeNull();
  });
});
