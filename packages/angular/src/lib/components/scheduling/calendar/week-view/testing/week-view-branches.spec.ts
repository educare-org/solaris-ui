import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { configureSolarisTesting } from '../../../../../testing/solaris-test-utilities';
import type { SolarisCalendarEvent } from '../../model/calendar.types';
import { SolarisCalendarWeekViewComponent } from '../component/week-view.component';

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

describe('SolarisCalendarWeekViewComponent branches', () => {
  let fixture: ComponentFixture<SolarisCalendarWeekViewComponent>;

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(window, 'matchMedia');
  });

  function create(options?: {
    focusedDate?: string;
    showWeekends?: boolean;
    visibleDays?: number;
    moreLabel?: string;
  }): HTMLElement {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(FROZEN_UTC));
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarWeekViewComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', 'America/Sao_Paulo');
    fixture.componentRef.setInput(
      'focusedDate',
      options?.focusedDate ?? '2026-10-15',
    );
    fixture.componentRef.setInput('events', EVENTS);
    if (options?.showWeekends !== undefined) {
      fixture.componentRef.setInput('showWeekends', options.showWeekends);
    }
    if (options?.visibleDays !== undefined) {
      fixture.componentRef.setInput('visibleDays', options.visibleDays);
    }
    if (options?.moreLabel !== undefined) {
      fixture.componentRef.setInput('moreLabel', options.moreLabel);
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

  it('falls back anchorDate with single visible day', () => {
    create({ focusedDate: '2026-10-15', visibleDays: 1 });
    const instance = seam();
    expect(String(instance['anchorDate']())).toBe('2026-10-15');
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('filters weekends when showWeekends is false', () => {
    create({ focusedDate: '2026-10-18', showWeekends: false, visibleDays: 7 });
    const columns = seam()['columns']() as Array<{ date: string }>;
    expect(columns.length).toBe(5);
    expect(columns.every((column) => column.date >= '2026-10-19')).toBe(true);
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('returns null for day bounds with invalid inputs', () => {
    create();
    const instance = seam();
    expect(instance['dayStartMs']('broken', 'America/Sao_Paulo')).toBeNull();
    expect(instance['dayEndMs']('broken', 'America/Sao_Paulo')).toBeNull();
  });

  it('resolves more text from direct label input', () => {
    create({ moreLabel: 'Ver mais' });
    expect(String(seam()['moreText'](3))).toBe('Ver mais');
  });

  it('resolves more text fallback without translation provider', () => {
    TestBed.resetTestingModule();
    fixture = TestBed.createComponent(SolarisCalendarWeekViewComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', 'America/Sao_Paulo');
    fixture.componentRef.setInput('focusedDate', '2026-10-15');
    fixture.componentRef.setInput('events', EVENTS);
    fixture.detectChanges();
    const instance = fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    expect(String(instance['moreText'](2))).toContain('2');
  });

  it('returns null ghosts without an active drag session', () => {
    create();
    const instance = seam();
    expect(instance['timedGhostFor']('2026-10-15')).toBeNull();
    expect(instance['allDayGhostDate']()).toBeNull();
  });
});
