import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { configureSolarisTesting } from '../../../../../testing/solaris-test-utilities';
import type {
  SolarisCalendarEventCreateProposal,
  SolarisCalendarEventMoveProposal,
  SolarisCalendarEventResizeProposal,
} from '../../model/calendar-drag.types';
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

function pointerEvent(overrides: Record<string, unknown> = {}): PointerEvent {
  return {
    isPrimary: true,
    pointerType: 'mouse',
    button: 0,
    pointerId: 7,
    clientX: 10,
    clientY: 10,
    stopPropagation: () => undefined,
    preventDefault: () => undefined,
    ...overrides,
  } as unknown as PointerEvent;
}

function slotCell(date: string, hour: number): HTMLElement {
  const cell = document.createElement('div');
  cell.className = 'solaris-calendar-week-view__slotcell';
  cell.setAttribute('data-date', date);
  cell.setAttribute('data-hour', String(hour));
  vi.spyOn(cell, 'getBoundingClientRect').mockReturnValue({
    top: 0,
    height: 60,
    left: 0,
    right: 60,
    bottom: 60,
    width: 60,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect);
  return cell;
}

function allDayCell(date: string): HTMLElement {
  const cell = document.createElement('div');
  cell.className = 'solaris-calendar-week-view__allday-cell';
  cell.setAttribute('data-date', date);
  return cell;
}

describe('SolarisCalendarWeekViewComponent pointer drag', () => {
  let fixture: ComponentFixture<SolarisCalendarWeekViewComponent>;

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    clearFromPoint();
  });

  function createFixture(): HTMLElement {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(FROZEN_UTC));
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarWeekViewComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', TIME_ZONE);
    fixture.componentRef.setInput('focusedDate', '2026-10-15');
    fixture.componentRef.setInput('events', EVENTS);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function fromPoint(result: Element | null): void {
    Object.defineProperty(document, 'elementFromPoint', {
      value: vi.fn(() => result),
      configurable: true,
      writable: true,
    });
  }

  function clearFromPoint(): void {
    Reflect.deleteProperty(document, 'elementFromPoint');
  }

  it('ignores pointer downs that cannot start a drag', () => {
    createFixture();
    const instance = fixture.componentRef.instance;
    const cell = slotCell('2026-10-15', 9);
    expect(instance['minutesFromPointer'](null, 9, 0)).toBe(540);
    expect(instance['minutesFromPointer'](cell, 9, 30)).toBe(570);
    const flat = slotCell('2026-10-15', 9);
    vi.spyOn(flat, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      height: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    expect(instance['minutesFromPointer'](flat, 9, 30)).toBe(540);
    instance['onSlotPointerDown'](
      pointerEvent({ isPrimary: false, currentTarget: cell }),
      '2026-10-15',
      9,
    );
    expect(instance['dragSession']() as { mode: string } | null).toBeNull();
    instance['onSlotPointerDown'](
      pointerEvent({ button: 2, currentTarget: cell }),
      '2026-10-15',
      9,
    );
    expect(instance['dragSession']() as { mode: string } | null).toBeNull();
    instance['onSlotPointerDown'](
      pointerEvent({ currentTarget: document.createElement('div') }),
      '2026-10-15',
      9,
    );
    expect(instance['dragSession']() as { mode: string } | null).toBeNull();
  });

  it('rejects unusable drop targets', () => {
    createFixture();
    const instance = fixture.componentRef.instance;
    fromPoint(null);
    expect(instance['slotTargetFromPoint'](5, 5)).toBeNull();
    fromPoint(document.createElement('div'));
    expect(instance['slotTargetFromPoint'](5, 5)).toBeNull();
    const badDate = slotCell('bogus', 9);
    fromPoint(badDate);
    expect(instance['slotTargetFromPoint'](5, 5)).toBeNull();
    const badHour = slotCell('2026-10-15', 9);
    badHour.setAttribute('data-hour', 'nope');
    fromPoint(badHour);
    expect(instance['slotTargetFromPoint'](5, 5)).toBeNull();
    const lateHour = slotCell('2026-10-15', 9);
    lateHour.setAttribute('data-hour', '25');
    fromPoint(lateHour);
    expect(instance['slotTargetFromPoint'](5, 5)).toBeNull();
    expect(instance['allDayTargetFromPoint'](5, 5)).toBeNull();
    fromPoint(allDayCell('bogus'));
    expect(instance['allDayTargetFromPoint'](5, 5)).toBeNull();
  });

  it('creates a timed range with pointer drag and suppresses the next click', () => {
    const element = createFixture();
    const instance = fixture.componentRef.instance;
    let created: SolarisCalendarEventCreateProposal | undefined;
    let opened = 0;
    fixture.componentRef.instance.eventCreate.subscribe((value) => {
      created = value;
    });
    fixture.componentRef.instance.daySelect.subscribe(() => {
      opened += 1;
    });
    const cell = slotCell('2026-10-15', 9);
    instance['onSlotPointerDown'](
      pointerEvent({ currentTarget: cell }),
      '2026-10-15',
      9,
    );
    expect(instance['dragSession']() as { mode: string } | null).toBeNull();
    fromPoint(slotCell('2026-10-15', 10));
    instance['onDragPointerMove'](pointerEvent({ clientX: 100, clientY: 5 }));
    fixture.detectChanges();
    expect(instance['dragSession']() as { mode: string } | null).not.toBeNull();
    expect(element.querySelector('[data-ghost]')).not.toBeNull();
    instance['onDragPointerUp'](pointerEvent({}));
    expect(created?.allDay).toBe(false);
    expect(created?.start).toBe('2026-10-15T09:00:00-03:00');
    expect(created?.end).toBe('2026-10-15T10:00:00-03:00');
    instance['openDay']('2026-10-15');
    expect(opened).toBe(0);
    instance['openDay']('2026-10-15');
    expect(opened).toBe(1);
  });

  it('creates an all-day range with pointer drag', () => {
    const element = createFixture();
    const instance = fixture.componentRef.instance;
    let created: SolarisCalendarEventCreateProposal | undefined;
    fixture.componentRef.instance.eventCreate.subscribe((value) => {
      created = value;
    });
    const target = document.createElement('div');
    instance['onAllDayCellPointerDown'](
      pointerEvent({ target, currentTarget: allDayCell('2026-10-15') }),
      '2026-10-15',
    );
    fromPoint(allDayCell('2026-10-17'));
    instance['onDragPointerMove'](pointerEvent({ clientX: 100, clientY: 5 }));
    fixture.detectChanges();
    expect((instance['allDayGhostText']() as string).length).toBeGreaterThan(0);
    expect(element.querySelector('[data-ghost]')).not.toBeNull();
    instance['onDragPointerUp'](pointerEvent({}));
    expect(created?.allDay).toBe(true);
    expect(created?.start).toBe('2026-10-15');
    expect(created?.end).toBe('2026-10-17');
  });

  it('ignores all-day downs on interactive content', () => {
    createFixture();
    const instance = fixture.componentRef.instance;
    const button = document.createElement('button');
    instance['onAllDayCellPointerDown'](
      pointerEvent({ target: button }),
      '2026-10-15',
    );
    expect(instance['dragSession']() as { mode: string } | null).toBeNull();
  });

  it('moves a block with pointer drag', () => {
    createFixture();
    const instance = fixture.componentRef.instance;
    let moved: SolarisCalendarEventMoveProposal | undefined;
    fixture.componentRef.instance.eventMove.subscribe((value) => {
      moved = value;
    });
    const target = document.createElement('div');
    const block = {
      id: 'unknown',
      occurrenceStart: '2026-10-15T09:00:00-03:00',
      occurrenceEnd: '2026-10-15T09:30:00-03:00',
      startMs: Date.parse('2026-10-15T09:00:00-03:00'),
      title: 'Ghost',
    };
    instance['onBlockPointerDown'](
      pointerEvent({ target }),
      block as never,
      '2026-10-15',
    );
    expect(instance['dragSession']() as { mode: string } | null).toBeNull();
    const real = {
      ...block,
      id: 'standup',
      title: 'Team standup',
    };
    instance['onBlockPointerDown'](
      pointerEvent({ target }),
      real as never,
      '2026-10-15',
    );
    fromPoint(slotCell('2026-10-16', 9));
    instance['onDragPointerMove'](pointerEvent({ clientX: 100, clientY: 5 }));
    instance['onDragPointerUp'](pointerEvent({}));
    expect(moved?.id).toBe('standup');
    expect(moved?.start).toBe('2026-10-16T09:00:00-03:00');
  });

  it('resizes a block with pointer drag', () => {
    createFixture();
    const instance = fixture.componentRef.instance;
    let resized: SolarisCalendarEventResizeProposal | undefined;
    fixture.componentRef.instance.eventResize.subscribe((value) => {
      resized = value;
    });
    const target = document.createElement('div');
    const block = {
      id: 'standup',
      occurrenceStart: '2026-10-15T09:00:00-03:00',
      occurrenceEnd: '2026-10-15T09:30:00-03:00',
      startMs: Date.parse('2026-10-15T09:00:00-03:00'),
      title: 'Team standup',
    };
    instance['onResizePointerDown'](
      pointerEvent({ target }),
      block as never,
      'end',
    );
    fromPoint(slotCell('2026-10-15', 10));
    instance['onDragPointerMove'](pointerEvent({ clientX: 100, clientY: 5 }));
    instance['onDragPointerUp'](pointerEvent({}));
    expect(resized?.id).toBe('standup');
    expect(resized?.end).toBe('2026-10-15T10:00:00-03:00');
    instance['onResizePointerDown'](
      pointerEvent({ isPrimary: false, target }),
      block as never,
      'start',
    );
    expect(instance['dragSession']() as { mode: string } | null).toBeNull();
  });
});
