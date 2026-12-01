import { describe, expect, it } from 'vitest';

import {
  addDaysPreservingSolarisWall,
  addMinutesToSolarisDateTime,
  compareSolarisDateTimes,
  diffSolarisDateTimeMinutes,
  getWeekdayInZone,
  isSolarisDateTimeValue,
  isSolarisDateValue,
  parseSolarisDateParts,
  parseSolarisDateTimeMs,
  solarisCivilWeekday,
  startOfSolarisDay,
  startOfSolarisMonth,
  startOfSolarisWeek,
  toSolarisDateInZone,
  toSolarisDateTimeValue,
} from '../model/calendar-datetime.utils';

const TIME_ZONE = 'America/Sao_Paulo';

describe('Solaris calendar datetime branches', () => {
  it('validates date values including non-string input', () => {
    expect(isSolarisDateValue('2026-10-15')).toBe(true);
    expect(isSolarisDateValue('2026-13-01')).toBe(false);
    expect(isSolarisDateValue('2026-10-00')).toBe(false);
    expect(isSolarisDateValue('not-a-date')).toBe(false);
    expect(isSolarisDateValue(123 as unknown as string)).toBe(false);
    expect(isSolarisDateValue(null as unknown as string)).toBe(false);
    expect(isSolarisDateTimeValue('2026-10-15T14:30:00-03:00')).toBe(true);
    expect(isSolarisDateTimeValue('2026-10-15')).toBe(false);
  });

  it('parses civil parts and rejects invalid civil dates', () => {
    expect(parseSolarisDateParts('2026-10-15')).toEqual({
      day: 15,
      month: 10,
      year: 2026,
    });
    expect(parseSolarisDateParts('2026-02-30')).toBeNull();
    expect(parseSolarisDateParts('bogus')).toBeNull();
  });

  it('parses instants and rejects impossible calendar values', () => {
    expect(parseSolarisDateTimeMs('2026-10-15T14:30:00-03:00')).not.toBeNull();
    expect(parseSolarisDateTimeMs('not-a-date')).toBeNull();
    expect(parseSolarisDateTimeMs('2026-13-01T00:00:00Z')).toBeNull();
  });

  it('formats instants with millisecond fractions', () => {
    expect(
      toSolarisDateTimeValue(Date.UTC(2026, 9, 15, 12, 0, 0, 123), 'UTC'),
    ).toBe('2026-10-15T12:00:00.123+00:00');
    expect(toSolarisDateTimeValue(Date.UTC(2026, 9, 15, 12), 'UTC')).toBe(
      '2026-10-15T12:00:00+00:00',
    );
  });

  it('resolves date in zone and rejects invalid input', () => {
    expect(toSolarisDateInZone('2026-10-15T14:30:00-03:00', TIME_ZONE)).toBe(
      '2026-10-15',
    );
    expect(toSolarisDateInZone('bogus', TIME_ZONE)).toBeNull();
    expect(toSolarisDateInZone(Number.NaN, TIME_ZONE)).toBeNull();
  });

  it('resolves weekday guards for invalid values', () => {
    expect(
      getWeekdayInZone('2026-10-15T12:00:00-03:00', TIME_ZONE),
    ).not.toBeNull();
    expect(getWeekdayInZone('2026-10-15', TIME_ZONE)).toBeNull();
    expect(getWeekdayInZone(Number.NaN, TIME_ZONE)).toBeNull();
  });

  it('guards minute math with invalid input', () => {
    expect(
      addMinutesToSolarisDateTime('2026-10-15T10:00:00-03:00', 30, TIME_ZONE),
    ).not.toBeNull();
    expect(addMinutesToSolarisDateTime('bogus', 30, TIME_ZONE)).toBeNull();
    expect(
      addMinutesToSolarisDateTime(
        '2026-10-15T10:00:00-03:00',
        Number.POSITIVE_INFINITY,
        TIME_ZONE,
      ),
    ).toBeNull();
    expect(
      diffSolarisDateTimeMinutes(
        '2026-10-15T10:00:00-03:00',
        '2026-10-15T11:00:00-03:00',
      ),
    ).toBe(60);
    expect(
      diffSolarisDateTimeMinutes('bogus', '2026-10-15T11:00:00-03:00'),
    ).toBeNull();
  });

  it('compares instants across ordering', () => {
    expect(
      compareSolarisDateTimes('2026-10-15T10:00:00Z', '2026-10-15T11:00:00Z'),
    ).toBe(-1);
    expect(
      compareSolarisDateTimes('2026-10-15T11:00:00Z', '2026-10-15T10:00:00Z'),
    ).toBe(1);
    expect(
      compareSolarisDateTimes('2026-10-15T10:00:00Z', '2026-10-15T10:00:00Z'),
    ).toBe(0);
    expect(compareSolarisDateTimes('bogus', '2026-10-15T10:00:00Z')).toBeNull();
  });

  it('guards wall preservation and start resolvers', () => {
    expect(
      addDaysPreservingSolarisWall('2026-10-15T10:00:00-03:00', 1, TIME_ZONE),
    ).not.toBeNull();
    expect(addDaysPreservingSolarisWall('bogus', 1, TIME_ZONE)).toBeNull();
    expect(
      addDaysPreservingSolarisWall('2026-10-15T10:00:00-03:00', 1.5, TIME_ZONE),
    ).toBeNull();
    expect(startOfSolarisDay('bogus', TIME_ZONE)).toBeNull();
    expect(startOfSolarisMonth('bogus', TIME_ZONE)).toBeNull();
    expect(startOfSolarisWeek('bogus', TIME_ZONE, 0)).toBeNull();
  });

  it('resolves civil weekdays and rejects invalid dates', () => {
    expect(solarisCivilWeekday('2026-10-15')).toBe(4);
    expect(solarisCivilWeekday('bogus')).toBeNull();
  });
});
