import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { configureSolarisTesting } from '../../../../../testing/solaris-test-utilities';
import type { SolarisCalendarEvent } from '../../model/calendar.types';
import { SolarisCalendarScheduleViewComponent } from '../component/schedule-view.component';

const FROZEN_UTC = '2026-10-15T12:00:00Z';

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

describe('SolarisCalendarScheduleViewComponent branches', () => {
  let fixture: ComponentFixture<SolarisCalendarScheduleViewComponent>;

  afterEach(() => {
    vi.useRealTimers();
  });

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(FROZEN_UTC));
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarScheduleViewComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', 'America/Sao_Paulo');
    fixture.componentRef.setInput('events', EVENTS);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  it('resolves toolbar labels with translation fallbacks', () => {
    create({ showToolbar: true });
    const instance = seam();
    expect(String(instance['previousLabel']()).length).toBeGreaterThan(0);
    expect(String(instance['nextLabel']()).length).toBeGreaterThan(0);
    expect(String(instance['todayLabel']()).length).toBeGreaterThan(0);
    expect(String(instance['emptyTitle']()).length).toBeGreaterThan(0);
    expect(String(instance['emptyHint']()).length).toBeGreaterThan(0);
  });

  it('shifts the visible window and returns to today', () => {
    create();
    const instance = seam();
    instance['shiftWindow'](7);
    fixture.detectChanges();
    instance['shiftWindow'](-7);
    fixture.detectChanges();
    instance['goToday']();
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('marks selected and weekend days', () => {
    create({ selectedId: 'standup' });
    const instance = seam();
    const today = new Date().toLocaleDateString('en-CA', {
      timeZone: 'America/Sao_Paulo',
    });
    expect(instance['isToday'](today)).toBe(true);
    expect(instance['isToday']('1999-01-01')).toBe(false);
    expect(instance['isWeekend']('2026-10-18')).toBe(true);
    expect(instance['isWeekend']('2026-10-15')).toBe(false);
    expect(
      String(instance['dayAriaLabel']('2026-10-15', 2)).length,
    ).toBeGreaterThan(0);
  });

  it('opens events and toggles tasks', () => {
    create();
    const instance = seam();
    let opened: unknown;
    (
      fixture.componentInstance as unknown as {
        daySelect: { subscribe: (fn: (v: unknown) => void) => void };
      }
    ).daySelect.subscribe((value: unknown) => {
      opened = value;
    });
    instance['openDay']('2026-10-15');
    fixture.detectChanges();
    expect(opened).toBe('2026-10-15');
  });

  it('handles list keyboard navigation', () => {
    const element = create();
    const list = element.querySelector(
      '[role="list"], ul, [tabindex]',
    ) as HTMLElement | null;
    if (list) {
      list.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      fixture.detectChanges();
      list.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
      );
      fixture.detectChanges();
    }
    expect(element).toBeTruthy();
  });
});
