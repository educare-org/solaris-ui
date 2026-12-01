import { describe, expect, it } from 'vitest';

import type { ExpandSolarisRecurrenceOptions } from '../model/recurrence.utils';
import { expandSolarisRecurrence } from '../model/recurrence.utils';

function base(
  overrides: Partial<ExpandSolarisRecurrenceOptions> = {},
): ExpandSolarisRecurrenceOptions {
  return {
    start: '2026-10-15T09:00:00-03:00',
    end: '2026-10-15T10:00:00-03:00',
    recurrence: { freq: 'daily', count: 3 },
    timeZone: 'America/Sao_Paulo',
    rangeStart: '2026-10-01T00:00:00-03:00',
    rangeEnd: '2026-11-01T00:00:00-03:00',
    ...overrides,
  };
}

describe('Solaris recurrence edge cases', () => {
  it('sanitizes weekday selections', () => {
    const occurrences = expandSolarisRecurrence(
      base({
        start: '2026-10-12T09:00:00-03:00',
        end: '2026-10-12T09:30:00-03:00',
        recurrence: {
          freq: 'weekly',
          byWeekday: [1, 9, -1, 1.5, 1],
          count: 2,
        },
      }),
    );
    expect(occurrences).toHaveLength(2);
    expect(occurrences[0].start).toBe('2026-10-12T09:00:00-03:00');
  });

  it('falls back to the start weekday without valid selections', () => {
    const occurrences = expandSolarisRecurrence(
      base({
        start: '2026-10-14T09:00:00-03:00',
        end: '2026-10-14T09:30:00-03:00',
        recurrence: { freq: 'weekly', byWeekday: [9], count: 2 },
      }),
    );
    expect(occurrences).toHaveLength(2);
  });

  it('expands yearly by month day', () => {
    const occurrences = expandSolarisRecurrence(
      base({
        start: '2024-02-29T10:00:00-03:00',
        end: '2024-02-29T11:00:00-03:00',
        recurrence: {
          freq: 'yearly',
          byMonthDay: [29],
          byMonth: [2],
          count: 2,
        },
        rangeStart: '2024-01-01T00:00:00-03:00',
        rangeEnd: '2035-01-01T00:00:00-03:00',
      }),
    );
    expect(occurrences.map((item) => item.start.slice(0, 10))).toEqual([
      '2024-02-29',
      '2028-02-29',
    ]);
  });

  it('expands yearly by set position', () => {
    const occurrences = expandSolarisRecurrence(
      base({
        start: '2026-10-01T09:00:00-03:00',
        end: '2026-10-01T10:00:00-03:00',
        recurrence: {
          freq: 'yearly',
          byMonth: [10],
          byWeekday: [1],
          bySetPos: [-1, 0, 9],
          count: 2,
        },
        rangeStart: '2026-01-01T00:00:00-03:00',
        rangeEnd: '2028-01-01T00:00:00-03:00',
      }),
    );
    expect(occurrences).toHaveLength(2);
    expect(occurrences[0].start.slice(0, 10)).toBe('2026-10-26');
  });

  it('stops at an instant upper bound', () => {
    const occurrences = expandSolarisRecurrence(
      base({
        recurrence: {
          freq: 'daily',
          until: '2026-10-16T09:00:00-03:00',
        },
      }),
    );
    expect(occurrences.map((item) => item.start)).toEqual([
      '2026-10-15T09:00:00-03:00',
      '2026-10-16T09:00:00-03:00',
    ]);
  });

  it('expands monthly by month day across short months', () => {
    const occurrences = expandSolarisRecurrence(
      base({
        start: '2026-01-31T10:00:00Z',
        end: '2026-01-31T11:00:00Z',
        recurrence: { freq: 'monthly', byMonthDay: [31, 99, 0], count: 2 },
        timeZone: 'UTC',
        rangeStart: '2026-01-01T00:00:00Z',
        rangeEnd: '2026-07-01T00:00:00Z',
      }),
    );
    expect(occurrences).toHaveLength(2);
  });

  it('rejects invalid counts and clamps intervals', () => {
    expect(() =>
      expandSolarisRecurrence(
        base({ recurrence: { freq: 'daily', count: 1.5 } }),
      ),
    ).toThrow();
    expect(
      expandSolarisRecurrence(
        base({ recurrence: { freq: 'daily', interval: 0, count: 2 } }),
      ),
    ).toHaveLength(2);
  });
});
