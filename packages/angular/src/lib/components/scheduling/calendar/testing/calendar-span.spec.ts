import { describe, expect, it } from 'vitest';

import type {
  SolarisCalendarEvent,
  SolarisCalendarTask,
} from '../model/calendar.types';
import {
  compareCivilDates,
  expandEventSpans,
  resolveSpanEndCivil,
  singleEventSpan,
  spanDates,
  taskDueCivil,
} from '../model/calendar-span.utils';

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

describe('calendar spans', () => {
  it('resolves civil end dates', () => {
    expect(
      resolveSpanEndCivil('2026-10-15T09:00:00-03:00', 'America/Sao_Paulo'),
    ).toBe('2026-10-15');
    expect(resolveSpanEndCivil('2026-10-16', 'America/Sao_Paulo')).toBe(
      '2026-10-16',
    );
    expect(resolveSpanEndCivil('bogus', 'America/Sao_Paulo')).toBeNull();
  });

  it('resolves single timed and date-only spans', () => {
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
  });

  it('handles missing and inverted ends', () => {
    const noEnd = timed({ end: undefined as never });
    expect(singleEventSpan(noEnd, 'America/Sao_Paulo')?.endCivil).toBe(
      '2026-10-15',
    );
    expect(
      singleEventSpan(
        timed({ end: '2026-10-14T10:00:00-03:00' }),
        'America/Sao_Paulo',
      ),
    ).toBeNull();
    expect(
      singleEventSpan(
        timed({ start: 'bogus', end: 'bogus' }),
        'America/Sao_Paulo',
      ),
    ).toBeNull();
  });

  it('expands single and recurring spans', () => {
    expect(
      expandEventSpans(
        timed(),
        'America/Sao_Paulo',
        '2026-10-01',
        '2026-11-01',
      ),
    ).toHaveLength(1);
    expect(
      expandEventSpans(
        timed({ recurrence: { freq: 'daily', count: 3 } }),
        'America/Sao_Paulo',
        '2026-10-01',
        '2026-11-01',
      ),
    ).toHaveLength(3);
    expect(
      expandEventSpans(
        timed({ start: 'bogus' }),
        'America/Sao_Paulo',
        '2026-10-01',
        '2026-11-01',
      ),
    ).toEqual([]);
  });

  it('enumerates span dates with a guard cap', () => {
    expect(spanDates('2026-10-15', '2026-10-17')).toEqual([
      '2026-10-15',
      '2026-10-16',
      '2026-10-17',
    ]);
    expect(spanDates('2026-10-17', '2026-10-15')).toEqual([]);
    expect(spanDates('2026-01-01', '2030-01-01')).toHaveLength(500);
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

  it('compares civil dates', () => {
    expect(compareCivilDates('2026-10-15', '2026-10-16')).toBe(-1);
    expect(compareCivilDates('2026-10-16', '2026-10-15')).toBe(1);
    expect(compareCivilDates('2026-10-15', '2026-10-15')).toBe(0);
  });
});
