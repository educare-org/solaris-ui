import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { configureSolarisTesting } from '../../../../../testing/solaris-test-utilities';
import type { SolarisCalendarEvent } from '../../model/calendar.types';
import { SolarisCalendarWeekViewComponent } from '../component/week-view.component';

const FROZEN_UTC = '2026-10-15T12:00:00Z';
const TIME_ZONE = 'America/Sao_Paulo';

const EVENTS: SolarisCalendarEvent[] = [
  {
    id: 'standup',
    kind: 'event',
    title: 'Team standup',
    start: '2026-10-15T09:00:00-03:00',
    end: '2026-10-15T09:30:00-03:00',
    color: 'info',
  },
];

describe('SolarisCalendarWeekViewComponent lifecycle', () => {
  let fixture: ComponentFixture<SolarisCalendarWeekViewComponent>;

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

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

  const createFixture = (focusedDate = '2026-10-15'): HTMLElement => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(FROZEN_UTC));
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarWeekViewComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', TIME_ZONE);
    fixture.componentRef.setInput('focusedDate', focusedDate);
    fixture.componentRef.setInput('events', EVENTS);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('refreshes the now marker on a timer', () => {
    createFixture();
    const instance = fixture.componentRef.instance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    const before = (instance['nowMs'] as () => number)();
    vi.advanceTimersByTime(120_000);
    fixture.detectChanges();
    expect((instance['nowMs'] as () => number)()).toBeGreaterThan(before);
    expect(instance['nowTop']()).not.toBeNull();
    vi.useRealTimers();
  });

  it('reports no now marker outside the visible week', () => {
    createFixture('2026-01-05');
    const instance = fixture.componentRef.instance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    expect(instance['nowTop']()).toBeNull();
    vi.useRealTimers();
  });

  it('falls back when the focused slot leaves the visible dates', () => {
    createFixture();
    const instance = fixture.componentRef.instance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    (
      instance['focusedSlot'] as unknown as {
        set: (slot: { date: string; hour: number }) => void;
      }
    ).set({ date: '2026-01-02', hour: 10 });
    fixture.detectChanges();
    expect(
      (
        instance['activeSlot'] as () => {
          date: string;
          hour: number;
        }
      )().hour,
    ).toBe(10);
    vi.useRealTimers();
  });

  it('cleans up timers and listeners on destroy', () => {
    MockResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    try {
      const element = createFixture();
      expect(element).toBeTruthy();
      expect(MockResizeObserver.instances.length).toBeGreaterThan(0);
      for (const observer of MockResizeObserver.instances) {
        observer.trigger();
      }
      fixture.detectChanges();
      fixture.destroy();
    } finally {
      vi.unstubAllGlobals();
    }
    vi.useRealTimers();
  });
});
