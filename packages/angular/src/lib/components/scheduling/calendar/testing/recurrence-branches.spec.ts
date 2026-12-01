import { describe, expect, it } from 'vitest';

import type { ExpandSolarisRecurrenceOptions } from '../model/recurrence.utils';
import { expandSolarisRecurrence } from '../model/recurrence.utils';

const TIME_ZONE = 'America/Sao_Paulo';

function base(
  overrides: Partial<ExpandSolarisRecurrenceOptions> = {},
): ExpandSolarisRecurrenceOptions {
  return {
    end: '2026-10-15T10:00:00-03:00',
    rangeEnd: '2026-11-01T00:00:00-03:00',
    rangeStart: '2026-10-01T00:00:00-03:00',
    recurrence: { count: 3, freq: 'daily' },
    start: '2026-10-15T09:00:00-03:00',
    timeZone: TIME_ZONE,
    ...overrides,
  };
}

describe('Solaris recurrence branches', () => {
  it('rejects invalid until values', () => {
    expect(() =>
      expandSolarisRecurrence(
        base({ recurrence: { freq: 'daily', until: 'bogus' } }),
      ),
    ).toThrow();
  });

  it('rejects all-day ends before the start', () => {
    expect(() =>
      expandSolarisRecurrence(
        base({
          end: '2026-10-14',
          start: '2026-10-15',
        }),
      ),
    ).toThrow();
    expect(() =>
      expandSolarisRecurrence(
        base({
          end: 'bogus',
          start: '2026-10-15',
        }),
      ),
    ).toThrow();
  });

  it('rejects timed ends before the start', () => {
    expect(() =>
      expandSolarisRecurrence(
        base({
          end: '2026-10-15T08:00:00-03:00',
          start: '2026-10-15T09:00:00-03:00',
        }),
      ),
    ).toThrow();
    expect(() =>
      expandSolarisRecurrence(
        base({
          end: 'bogus',
          start: '2026-10-15T09:00:00-03:00',
        }),
      ),
    ).toThrow();
  });

  it('accepts date-only range bounds', () => {
    const occurrences = expandSolarisRecurrence(
      base({ rangeEnd: '2026-11-01', rangeStart: '2026-10-01' }),
    );
    expect(occurrences).toHaveLength(3);
  });

  it('rejects invalid range bounds', () => {
    expect(() =>
      expandSolarisRecurrence(base({ rangeStart: 'bogus' })),
    ).toThrow();
  });

  it('normalizes instant exception dates', () => {
    const occurrences = expandSolarisRecurrence(
      base({ exceptionDates: ['2026-10-16T09:00:00-03:00'] }),
    );
    expect(occurrences.map((item) => item.start)).toEqual([
      '2026-10-15T09:00:00-03:00',
      '2026-10-17T09:00:00-03:00',
    ]);
  });

  it('ignores invalid exception dates', () => {
    const occurrences = expandSolarisRecurrence(
      base({ exceptionDates: ['bogus'] }),
    );
    expect(occurrences).toHaveLength(3);
  });

  it('handles out-of-range set positions', () => {
    const occurrences = expandSolarisRecurrence(
      base({
        rangeEnd: '2027-06-01T00:00:00-03:00',
        rangeStart: '2026-10-01T00:00:00-03:00',
        recurrence: {
          bySetPos: [5],
          byWeekday: [1],
          count: 2,
          freq: 'monthly',
        },
        start: '2026-10-05T09:00:00-03:00',
      }),
    );
    expect(occurrences).toHaveLength(2);
  });

  it('filters monthly candidates by month', () => {
    const occurrences = expandSolarisRecurrence(
      base({
        rangeEnd: '2028-06-01T00:00:00-03:00',
        rangeStart: '2026-01-01T00:00:00-03:00',
        recurrence: { byMonth: [1], count: 2, freq: 'monthly' },
      }),
    );
    expect(occurrences).toHaveLength(2);
    expect(occurrences[0].start.slice(0, 7)).toBe('2027-01');
  });

  it('rejects invalid override dates', () => {
    expect(() =>
      expandSolarisRecurrence(base({ overrides: [{ date: 'bogus' }] })),
    ).toThrow();
  });

  it('ignores overrides without start or cancellation', () => {
    const occurrences = expandSolarisRecurrence(
      base({ overrides: [{ date: '2026-10-16' }] }),
    );
    expect(occurrences).toHaveLength(3);
  });

  it('rejects invalid override starts', () => {
    expect(() =>
      expandSolarisRecurrence(
        base({ overrides: [{ date: '2026-10-16', start: 'bogus' }] }),
      ),
    ).toThrow();
  });

  it('applies overrides with implicit duration', () => {
    const occurrences = expandSolarisRecurrence(
      base({
        overrides: [{ date: '2026-10-16', start: '2026-10-16T11:00:00-03:00' }],
      }),
    );
    expect(occurrences).toHaveLength(3);
    expect(occurrences[1]).toEqual({
      end: '2026-10-16T12:00:00-03:00',
      overriddenFrom: '2026-10-16T09:00:00-03:00',
      start: '2026-10-16T11:00:00-03:00',
    });
  });

  it('rejects overrides with ends before starts', () => {
    expect(() =>
      expandSolarisRecurrence(
        base({
          overrides: [
            {
              date: '2026-10-16',
              end: '2026-10-16T10:00:00-03:00',
              start: '2026-10-16T11:00:00-03:00',
            },
          ],
        }),
      ),
    ).toThrow();
    expect(() =>
      expandSolarisRecurrence(
        base({
          overrides: [
            {
              date: '2026-10-16',
              end: 'bogus',
              start: '2026-10-16T11:00:00-03:00',
            },
          ],
        }),
      ),
    ).toThrow();
  });
});
