import { describe, expect, it } from 'vitest';

import type {
  SolarisCalendarEvent,
  SolarisCalendarTask,
} from '../../model/calendar.types';
import {
  compareMonthItems,
  expandEventSpans,
  isMonthArrowKey,
  isMonthDragKey,
  itemWeight,
  monthViewMonthOf,
  resolveSpanEndCivil,
  singleEventSpan,
  spanDates,
  taskDueCivil,
} from '../model/month-view.utils';
import type { SolarisMonthViewItem } from '../model/month-view.types';

function timed(
  overrides: Partial<SolarisCalendarEvent> = {},
): SolarisCalendarEvent {
  return {
    id: 'e1',
    kind: 'event',
    title: 'Review',
    start: '2026-10-15T09:00:00-03:00',
    end: '2026-10-15T10:00:00-03:00',
    ...overrides,
  };
}

function item(
  overrides: Partial<SolarisMonthViewItem> = {},
): SolarisMonthViewItem {
  return {
    kind: 'event',
    id: 'e1',
    title: 'B',
    time: null,
    sortKey: 1,
    allDay: false,
    color: 'primary',
    completed: false,
    occurrenceStart: '2026-10-15T09:00:00-03:00',
    ...overrides,
  };
}

describe('month-view utils', () => {
  it('classifies keyboard input', () => {
    expect(isMonthArrowKey('ArrowLeft')).toBe(true);
    expect(isMonthArrowKey('ArrowRight')).toBe(true);
    expect(isMonthArrowKey('ArrowUp')).toBe(true);
    expect(isMonthArrowKey('ArrowDown')).toBe(true);
    expect(isMonthArrowKey('Enter')).toBe(false);
    expect(isMonthDragKey('Enter')).toBe(true);
    expect(isMonthDragKey(' ')).toBe(true);
    expect(isMonthDragKey('Escape')).toBe(true);
    expect(isMonthDragKey('Tab')).toBe(false);
  });

  it('resolves the month of a value', () => {
    expect(monthViewMonthOf('2026-10-15')).toEqual({ year: 2026, month: 9 });
    const fallback = monthViewMonthOf('bogus');
    expect(typeof fallback.year).toBe('number');
  });

  it('resolves civil end dates', () => {
    expect(
      resolveSpanEndCivil('2026-10-15T09:00:00-03:00', 'America/Sao_Paulo'),
    ).toBe('2026-10-15');
    expect(resolveSpanEndCivil('2026-10-16', 'America/Sao_Paulo')).toBe(
      '2026-10-16',
    );
    expect(resolveSpanEndCivil('bogus', 'America/Sao_Paulo')).toBeNull();
  });

  it('resolves single spans', () => {
    expect(singleEventSpan(timed(), 'America/Sao_Paulo')?.startCivil).toBe(
      '2026-10-15',
    );
    expect(
      singleEventSpan(
        timed({ start: '2026-10-15', end: '2026-10-16' }),
        'America/Sao_Paulo',
      )?.endCivil,
    ).toBe('2026-10-16');
    expect(
      singleEventSpan(timed({ start: 'bogus' }), 'America/Sao_Paulo'),
    ).toBeNull();
    expect(
      singleEventSpan(timed({ end: undefined as never }), 'America/Sao_Paulo')
        ?.endCivil,
    ).toBe('2026-10-15');
    expect(
      singleEventSpan(
        timed({ end: '2026-10-14T10:00:00-03:00' }),
        'America/Sao_Paulo',
      ),
    ).toBeNull();
  });

  it('expands single and recurring spans', () => {
    expect(
      expandEventSpans(timed(), 'America/Sao_Paulo', {
        start: '2026-10-01',
        end: '2026-11-01',
      }),
    ).toHaveLength(1);
    expect(
      expandEventSpans(
        timed({ recurrence: { freq: 'daily', count: 2 } }),
        'America/Sao_Paulo',
        { start: '2026-10-01', end: '2026-11-01' },
      ),
    ).toHaveLength(2);
    expect(
      expandEventSpans(timed({ start: 'bogus' }), 'America/Sao_Paulo', {
        start: '2026-10-01',
        end: '2026-11-01',
      }),
    ).toEqual([]);
  });

  it('enumerates span dates with a guard cap', () => {
    expect(spanDates('2026-10-15', '2026-10-16')).toEqual([
      '2026-10-15',
      '2026-10-16',
    ]);
    expect(spanDates('2026-10-16', '2026-10-15')).toEqual([]);
  });

  it('resolves task due dates', () => {
    const task = (due: string): SolarisCalendarTask => ({
      id: 't1',
      kind: 'task',
      title: 'Report',
      due,
      completed: false,
    });
    expect(taskDueCivil(task('2026-10-16'), 'America/Sao_Paulo')).toBe(
      '2026-10-16',
    );
    expect(
      taskDueCivil(task('2026-10-16T09:00:00-03:00'), 'America/Sao_Paulo'),
    ).toBe('2026-10-16');
    expect(taskDueCivil(task('bogus'), 'America/Sao_Paulo')).toBeNull();
  });

  it('weights and compares month items', () => {
    expect(itemWeight(item({ kind: 'holiday' }))).toBe(0);
    expect(itemWeight(item({ allDay: true }))).toBe(1);
    expect(itemWeight(item())).toBe(2);
    expect(itemWeight(item({ kind: 'task' }))).toBe(3);
    expect(
      compareMonthItems(item({ sortKey: 1 }), item({ sortKey: 2 })),
    ).toBeLessThan(0);
    expect(
      compareMonthItems(
        item({ sortKey: 1, title: 'B' }),
        item({ sortKey: 1, title: 'A' }),
      ),
    ).toBeGreaterThan(0);
    expect(
      compareMonthItems(
        item({ sortKey: 1, title: 'A' }),
        item({ sortKey: 1, title: 'B' }),
      ),
    ).toBeLessThan(0);
    expect(
      compareMonthItems(
        item({ sortKey: 1, title: 'A' }),
        item({ sortKey: 1, title: 'A' }),
      ),
    ).toBe(0);
  });
});
