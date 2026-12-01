import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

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
    id: 'planning',
    kind: 'event',
    title: 'Sprint planning',
    start: '2026-10-15T14:00:00-03:00',
    end: '2026-10-15T16:00:00-03:00',
    color: 'primary',
  },
  {
    id: 'review',
    kind: 'event',
    title: 'Design review',
    start: '2026-10-15T17:00:00-03:00',
    end: '2026-10-15T18:00:00-03:00',
    color: 'violet',
  },
];

describe('SolarisCalendarMonthViewComponent branches', () => {
  let fixture: ComponentFixture<SolarisCalendarMonthViewComponent>;

  function create(options?: {
    showWeekends?: boolean;
    maxVisiblePerDay?: number;
  }): HTMLElement {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarMonthViewComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', 'America/Sao_Paulo');
    fixture.componentRef.setInput('focusedDate', '2026-10-15');
    fixture.componentRef.setInput('events', EVENTS);
    if (options?.showWeekends !== undefined) {
      fixture.componentRef.setInput('showWeekends', options.showWeekends);
    }
    if (options?.maxVisiblePerDay !== undefined) {
      fixture.componentRef.setInput(
        'maxVisiblePerDay',
        options.maxVisiblePerDay,
      );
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

  it('computes five columns and filters weekends from cells', () => {
    create({ showWeekends: false });
    const instance = seam();
    expect(instance['columns']()).toBe(5);
    const weekdays = instance['weekdays']() as Array<{ date: string }>;
    expect(weekdays.length).toBe(5);
    const cells = instance['cells']() as Array<{ value: string }>;
    expect(cells.length).toBeGreaterThan(0);
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('computes seven columns with weekends shown', () => {
    create({ showWeekends: true });
    expect(seam()['columns']()).toBe(7);
  });

  it('resolves fitted row limits from signal and input fallback', () => {
    create({ maxVisiblePerDay: 1 });
    const instance = seam();
    (
      fixture.componentInstance as unknown as {
        fittedRows: { set: (v: number | null) => void };
      }
    ).fittedRows.set(1);
    fixture.detectChanges();
    expect(instance['rowLimit']()).toBe(0);
    (
      fixture.componentInstance as unknown as {
        fittedRows: { set: (v: number | null) => void };
      }
    ).fittedRows.set(null);
    fixture.detectChanges();
    expect(instance['rowLimit']()).toBe(1);
  });

  it('returns null span time when rendered day differs from occurrence', () => {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarMonthViewComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', 'Pacific/Kiritimati');
    fixture.componentRef.setInput('focusedDate', '2026-10-15');
    fixture.componentRef.setInput('events', EVENTS);
    fixture.detectChanges();
    const instance = seam();
    expect(
      instance['spanTime']('2026-10-15T22:00:00-03:00', '2026-10-15'),
    ).toBeNull();
  });
});
