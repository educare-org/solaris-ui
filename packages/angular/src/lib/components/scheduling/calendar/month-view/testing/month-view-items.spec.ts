import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { configureSolarisTesting } from '../../../../../testing/solaris-test-utilities';
import type { SolarisCalendarEvent } from '../../model/calendar.types';
import { SolarisCalendarMonthViewComponent } from '../component/month-view.component';

const EVENTS: SolarisCalendarEvent[] = [
  {
    id: 'standup',
    kind: 'event',
    title: 'Team standup',
    start: '2026-10-15T09:00:00-03:00',
    end: '2026-10-15T09:30:00-03:00',
    color: 'info',
  },
  {
    id: 'offsite',
    kind: 'event',
    title: 'Design offsite',
    start: '2026-10-20',
    end: '2026-10-22',
    allDay: true,
    color: 'accent',
  },
];

describe('SolarisCalendarMonthViewComponent items and fit', () => {
  let fixture: ComponentFixture<SolarisCalendarMonthViewComponent>;

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentRef.instance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  afterEach(() => {
    Reflect.deleteProperty(window, 'matchMedia');
  });

  const createFixture = (options?: {
    smallViewport?: boolean;
    empty?: boolean;
  }): HTMLElement => {
    Object.defineProperty(window, 'matchMedia', {
      value: () => ({
        matches: options?.smallViewport ?? false,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }),
      configurable: true,
    });
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarMonthViewComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', 'America/Sao_Paulo');
    fixture.componentRef.setInput('focusedDate', '2026-10-15');
    fixture.componentRef.setInput('events', options?.empty ? [] : EVENTS);
    fixture.componentRef.setInput('tasks', [
      {
        id: 't1',
        kind: 'task',
        title: 'Write report',
        due: '2026-10-16',
        completed: true,
      },
      {
        id: 't2',
        kind: 'task',
        title: 'Review',
        due: '2026-10-17',
        completed: false,
      },
      {
        id: 't3',
        kind: 'task',
        title: 'Bogus',
        due: 'bogus',
        completed: false,
      },
    ]);
    fixture.componentRef.setInput('holidays', [
      { date: '2026-10-12', name: 'Holiday' },
      { date: 'bogus', name: 'Bogus' },
    ]);
    fixture.componentRef.setInput('selectedId', 'standup');
    fixture.componentRef.setInput('weekStartsOn', 1);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('renders tasks, holidays, and selection', () => {
    const element = createFixture();
    const chips = Array.from(element.querySelectorAll('[data-kind]'));
    const labels = chips.map(
      (chip) => chip.getAttribute('aria-label') ?? chip.textContent ?? '',
    );
    expect(labels.some((label) => label.includes('Write report'))).toBe(true);
    expect(labels.some((label) => label.includes('Holiday'))).toBe(true);
    expect(element.querySelector('[data-selected]')).not.toBeNull();
    const instance = seam();
    expect(
      instance['isSelected']({
        kind: 'event',
        id: 'standup',
        title: 'Standup',
        time: null,
        sortKey: 0,
        allDay: false,
        color: 'info',
        completed: false,
        occurrenceStart: '2026-10-15T09:00:00-03:00',
      }),
    ).toBe(true);
    expect(
      (instance['itemKey'] as (item: never) => string)({
        kind: 'event',
        id: null,
        title: 'No id',
        occurrenceStart: '2026-10-15',
      } as never),
    ).toContain('No id');
  });

  it('clears the visible row cap on small viewports', () => {
    createFixture({ smallViewport: true });
    const instance = seam();
    instance['fitToCell']();
    expect(instance['fittedRows']()).toBeNull();
  });

  it('fits rows to the measured cell', () => {
    const element = createFixture();
    const instance = seam();
    const cell = element.querySelector(
      '.solaris-calendar-month-view__cell',
    ) as HTMLElement;
    const day = element.querySelector(
      '.solaris-calendar-month-view__day',
    ) as HTMLElement;
    const chip = element.querySelector(
      '.solaris-calendar-month-view__chip',
    ) as HTMLElement;
    vi.spyOn(cell, 'getBoundingClientRect').mockReturnValue({
      width: 200,
      height: 100,
      top: 0,
      left: 0,
      right: 200,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    vi.spyOn(day, 'getBoundingClientRect').mockReturnValue({
      width: 200,
      height: 20,
      top: 0,
      left: 0,
      right: 200,
      bottom: 20,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    vi.spyOn(chip, 'getBoundingClientRect').mockReturnValue({
      width: 180,
      height: 18,
      top: 0,
      left: 0,
      right: 180,
      bottom: 18,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    instance['fitToCell']();
    expect(
      (instance['fittedRows']() as number | null) ?? 0,
    ).toBeGreaterThanOrEqual(1);
  });

  it('keeps a single row without measurable space', () => {
    const element = createFixture();
    const instance = seam();
    const cell = element.querySelector(
      '.solaris-calendar-month-view__cell',
    ) as HTMLElement;
    vi.spyOn(cell, 'getBoundingClientRect').mockReturnValue({
      width: 0,
      height: 0,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    instance['fitToCell']();
    expect(instance['fittedRows']()).toBeNull();
    const day = element.querySelector(
      '.solaris-calendar-month-view__day',
    ) as HTMLElement;
    vi.spyOn(cell, 'getBoundingClientRect').mockReturnValue({
      width: 40,
      height: 40,
      top: 0,
      left: 0,
      right: 40,
      bottom: 40,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    vi.spyOn(day, 'getBoundingClientRect').mockReturnValue({
      width: 40,
      height: 60,
      top: 0,
      left: 0,
      right: 40,
      bottom: 60,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    const chip = element.querySelector(
      '.solaris-calendar-month-view__chip',
    ) as HTMLElement;
    vi.spyOn(chip, 'getBoundingClientRect').mockReturnValue({
      width: 30,
      height: 18,
      top: 0,
      left: 0,
      right: 30,
      bottom: 18,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    instance['fitToCell']();
    expect(instance['fittedRows']()).toBe(1);
  });

  it('renders nothing extra without events', () => {
    const element = createFixture({ empty: true });
    const instance = seam();
    instance['fitToCell']();
    expect(instance['fittedRows']()).toBeNull();
    expect(element.querySelectorAll('[data-kind="event"]').length).toBe(0);
  });

  it('refits when observed size changes', () => {
    class MockResizeObserver {
      static instances: MockResizeObserver[] = [];
      constructor(private readonly callback: () => void) {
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
      trigger(): void {
        this.callback();
      }
    }
    MockResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    try {
      const element = createFixture();
      expect(MockResizeObserver.instances.length).toBeGreaterThan(0);
      for (const observer of MockResizeObserver.instances) {
        observer.trigger();
      }
      fixture.detectChanges();
      expect(element.querySelector('[role="grid"]')).not.toBeNull();
      fixture.destroy();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
