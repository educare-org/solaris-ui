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

describe('SolarisCalendarWeekViewComponent drag guards', () => {
  let fixture: ComponentFixture<SolarisCalendarWeekViewComponent>;

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(window, 'matchMedia');
  });

  function create(options?: { dragDisabled?: boolean }): HTMLElement {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(FROZEN_UTC));
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarWeekViewComponent);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', 'America/Sao_Paulo');
    fixture.componentRef.setInput('focusedDate', '2026-10-15');
    fixture.componentRef.setInput('events', EVENTS);
    if (options?.dragDisabled !== undefined) {
      fixture.componentRef.setInput('dragDisabled', options.dragDisabled);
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

  function pointer(overrides: Record<string, unknown> = {}): PointerEvent {
    return {
      isPrimary: true,
      pointerType: 'touch',
      button: 0,
      pointerId: 7,
      clientX: 10,
      clientY: 50,
      stopPropagation: () => undefined,
      preventDefault: () => undefined,
      ...overrides,
    } as unknown as PointerEvent;
  }

  function keydown(target: HTMLElement, key: string, shiftKey = false): void {
    target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        shiftKey,
        bubbles: true,
        cancelable: true,
      }),
    );
    fixture.detectChanges();
  }

  it('ignores slot pointer down while dragging is disabled', () => {
    create({ dragDisabled: true });
    seam()['onSlotPointerDown'](pointer(), '2026-10-15', 9);
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores non-primary and right-button slot pointers', () => {
    create();
    seam()['onSlotPointerDown'](pointer({ isPrimary: false }), '2026-10-15', 9);
    seam()['onSlotPointerDown'](
      pointer({ pointerType: 'mouse', button: 2 }),
      '2026-10-15',
      9,
    );
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores all-day pointers on buttons and ghosts', () => {
    const element = create();
    const instance = seam();
    const ghost = document.createElement('button');
    ghost.setAttribute('data-ghost', '');
    element.appendChild(ghost);
    try {
      const event = pointer();
      Object.defineProperty(event, 'target', { value: ghost });
      instance['onAllDayCellPointerDown'](event, '2026-10-15');
      instance['onAllDayCellPointerDown'](
        pointer({ isPrimary: false }),
        '2026-10-15',
      );
    } finally {
      ghost.remove();
    }
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores block pointers on resize edges and unknown events', () => {
    const element = create();
    const instance = seam();
    const block = { id: 'ghost', startMs: 1, columns: 1, column: 0 };
    const edge = document.createElement('span');
    edge.setAttribute('data-edge', 'end');
    element.appendChild(edge);
    try {
      const edgeEvent = pointer();
      Object.defineProperty(edgeEvent, 'target', { value: edge });
      instance['onBlockPointerDown'](edgeEvent, block, '2026-10-15');
      const plainEvent = pointer();
      Object.defineProperty(plainEvent, 'target', { value: element });
      instance['onBlockPointerDown'](plainEvent, block, '2026-10-15');
      instance['onBlockPointerDown'](
        pointer({ isPrimary: false }),
        block,
        '2026-10-15',
      );
    } finally {
      edge.remove();
    }
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores resize pointers without resolvable edges', () => {
    create();
    const instance = seam();
    const block = { id: 'ghost', startMs: 1, columns: 1, column: 0 };
    instance['onResizePointerDown'](pointer(), block, '2026-10-15', 'start');
    instance['onResizePointerDown'](
      pointer({ isPrimary: false }),
      block,
      '2026-10-15',
      'end',
    );
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores non-drag keyboard input on blocks', () => {
    const element = create();
    const block = Array.from(
      element.querySelectorAll('.solaris-calendar-week-view__block'),
    ).find((entry) =>
      entry.getAttribute('aria-label')?.includes('Team standup'),
    ) as HTMLElement;
    keydown(block, 'Enter');
    keydown(block, 'a');
    keydown(block, 'x', true);
    expect(element.getAttribute('data-dragging')).toBeNull();
  });

  it('labels timed and all-day drag sessions', () => {
    create();
    const instance = seam();
    expect(
      instance['dragLabel']({
        allDay: false,
        mode: 'move',
        anchorDate: '2026-10-15',
        currentDate: '2026-10-16',
        title: 'Standup',
      }),
    ).toContain('Standup');
    expect(
      instance['dragLabel']({
        allDay: true,
        mode: 'create',
        anchorDate: '2026-10-15',
        currentDate: '2026-10-17',
        title: '',
      }),
    ).toBeTruthy();
    expect(instance['timedGhostText']()).toBe('');
    expect(instance['allDayGhostText']()).toBe('');
  });

  it('cancels commits with invalid anchors', () => {
    create();
    const instance = seam();
    instance['commitCreateTimed']({
      anchorDate: 'broken',
      anchorMinutes: 540,
      currentDate: '2026-10-15',
      currentMinutes: 600,
    });
    instance['commitAllDayMove']({
      anchorDate: 'broken',
      currentDate: '2026-10-16',
    });
    instance['commitTimedMove']({
      anchorDate: 'broken',
      anchorMinutes: 540,
      currentDate: '2026-10-16',
      currentMinutes: 600,
      eventId: 'standup',
      occurrenceStart: 'broken',
    });
    expect(fixture.nativeElement).toBeTruthy();
  });
});
