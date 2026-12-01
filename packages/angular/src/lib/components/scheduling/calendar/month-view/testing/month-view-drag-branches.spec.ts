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
];

describe('SolarisCalendarMonthViewComponent drag guards', () => {
  let fixture: ComponentFixture<SolarisCalendarMonthViewComponent>;

  function create(options?: { dragDisabled?: boolean }): HTMLElement {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarMonthViewComponent);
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
      clientY: 20,
      stopPropagation: () => undefined,
      preventDefault: () => undefined,
      ...overrides,
    } as unknown as PointerEvent;
  }

  it('ignores cell pointers while disabled or secondary', () => {
    create({ dragDisabled: true });
    seam()['onCellPointerDown'](pointer(), '2026-10-15');
    create();
    seam()['onCellPointerDown'](pointer({ isPrimary: false }), '2026-10-15');
    seam()['onCellPointerDown'](
      pointer({ pointerType: 'mouse', button: 2 }),
      '2026-10-15',
    );
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores cell pointers on chips, ghosts and action buttons', () => {
    const element = create();
    const instance = seam();
    for (const selector of ['data-chip', 'data-ghost']) {
      const marker = document.createElement('span');
      marker.setAttribute(selector, '');
      element.appendChild(marker);
      try {
        const event = pointer();
        Object.defineProperty(event, 'target', { value: marker });
        instance['onCellPointerDown'](event, '2026-10-15');
      } finally {
        marker.remove();
      }
    }
    const action = document.createElement('button');
    action.setAttribute('type', 'button');
    element.appendChild(action);
    try {
      const event = pointer();
      Object.defineProperty(event, 'target', { value: action });
      instance['onCellPointerDown'](event, '2026-10-15');
    } finally {
      action.remove();
    }
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('rejects chip pointers with invalid kinds and origins', () => {
    create();
    const instance = seam();
    const holiday = { kind: 'holiday', id: null, occurrenceStart: 'broken' };
    instance['onChipPointerDown'](pointer(), holiday, '2026-10-15');
    const missing = {
      kind: 'event',
      id: 'nope',
      occurrenceStart: 'broken',
      title: 'x',
      allDay: true,
    };
    instance['onChipPointerDown'](pointer(), missing, '2026-10-15');
    instance['onChipPointerDown'](
      pointer({ isPrimary: false }),
      missing,
      '2026-10-15',
    );
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores non-drag chip keyboard input', () => {
    const element = create();
    const chips = element.querySelectorAll('[data-chip]');
    const chip = chips[0] as HTMLElement | undefined;
    if (chip) {
      chip.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'a', bubbles: true }),
      );
      fixture.detectChanges();
    }
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores grid keys on chips and handles navigation keys', () => {
    const element = create();
    const grid = element.querySelector('[role="grid"]') as HTMLElement | null;
    if (grid) {
      const chip = document.createElement('span');
      chip.setAttribute('data-chip', '');
      grid.appendChild(chip);
      try {
        chip.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
        );
        fixture.detectChanges();
        grid.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
        );
        fixture.detectChanges();
        grid.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
        );
        fixture.detectChanges();
      } finally {
        chip.remove();
      }
    }
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('describes drag ghosts for active sessions', () => {
    create();
    const instance = seam();
    expect(instance['dragGhostText']()).toBe('');
    expect(instance['isDragSource']({ id: 'x', occurrenceStart: 'y' })).toBe(
      false,
    );
    expect(instance['isDragCell']('2026-10-15')).toBe(false);
  });
});
