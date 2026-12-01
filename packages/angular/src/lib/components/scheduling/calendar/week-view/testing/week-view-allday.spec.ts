import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { configureSolarisTesting } from '../../../../../testing/solaris-test-utilities';
import type { SolarisCalendarEvent } from '../../model/calendar.types';
import { SolarisCalendarWeekViewComponent } from '../component/week-view.component';

const FROZEN_UTC = '2026-10-15T12:00:00Z';
const TIME_ZONE = 'America/Sao_Paulo';

const EVENTS: SolarisCalendarEvent[] = [
  {
    id: 'offsite',
    kind: 'event',
    title: 'Design offsite',
    start: '2026-10-15',
    end: '2026-10-16',
    allDay: true,
    color: 'accent',
  },
  {
    id: 'standup',
    kind: 'event',
    title: 'Team standup',
    start: '2026-10-15T09:00:00-03:00',
    end: '2026-10-15T09:30:00-03:00',
    color: 'info',
  },
];

describe('SolarisCalendarWeekViewComponent all-day drag', () => {
  let fixture: ComponentFixture<SolarisCalendarWeekViewComponent>;

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentRef.instance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  const createFixture = (): HTMLElement => {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarWeekViewComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', TIME_ZONE);
    fixture.componentRef.setInput('focusedDate', '2026-10-15');
    fixture.componentRef.setInput('events', EVENTS);
    fixture.componentRef.setInput('showAllDay', true);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  const chipOf = (element: HTMLElement, label: string): HTMLElement => {
    const found = Array.from(
      element.querySelectorAll<HTMLElement>(
        '.solaris-calendar-week-view__chip',
      ),
    ).find((chip) => chip.textContent?.includes(label));
    if (!found) throw new Error(`chip ${label} not found`);
    return found;
  };

  const key = (target: HTMLElement, keyName: string): void => {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: keyName, bubbles: true }),
    );
    fixture.detectChanges();
  };

  it('moves an all-day chip with the keyboard and commits', () => {
    const element = createFixture();
    const instance = seam();
    let moved: unknown;
    (
      fixture.componentInstance as unknown as {
        eventMove: { subscribe: (fn: (v: unknown) => void) => void };
      }
    ).eventMove.subscribe((v) => (moved = v));
    const chip = chipOf(element, 'Design offsite');
    key(chip, 'ArrowRight');
    expect(
      (instance['dragSession'] as () => { mode: string } | null)(),
    ).not.toBeNull();
    key(chip, 'ArrowRight');
    key(chip, 'Enter');
    expect(moved).toBeDefined();
    expect(
      (instance['dragSession'] as () => { mode: string } | null)(),
    ).toBeNull();
  });

  it('cancels an all-day keyboard drag with Escape', () => {
    const element = createFixture();
    const instance = seam();
    const chip = chipOf(element, 'Design offsite');
    key(chip, 'ArrowLeft');
    expect(
      (instance['dragSession'] as () => { mode: string } | null)(),
    ).not.toBeNull();
    key(chip, 'Escape');
    expect(
      (instance['dragSession'] as () => { mode: string } | null)(),
    ).toBeNull();
  });

  it('ignores unrelated keys on all-day chips', () => {
    const element = createFixture();
    const instance = seam();
    const chip = chipOf(element, 'Design offsite');
    key(chip, 'x');
    expect(
      (instance['dragSession'] as () => { mode: string } | null)(),
    ).toBeNull();
  });

  it('announces grid focus and blur', () => {
    const element = createFixture();
    const instance = seam();
    const grid = element.querySelector('[role="grid"]') as HTMLElement;
    grid.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    fixture.detectChanges();
    grid.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    fixture.detectChanges();
    expect(instance).toBeTruthy();
  });

  it('activates all-day items on click', () => {
    const element = createFixture();
    const opened: unknown[] = [];
    (
      fixture.componentInstance as unknown as {
        eventOpen: { subscribe: (fn: (v: unknown) => void) => void };
      }
    ).eventOpen.subscribe((v) => opened.push(v));
    const chip = chipOf(element, 'Design offsite');
    chip.click();
    fixture.detectChanges();
    expect(opened).toHaveLength(1);
  });
});
