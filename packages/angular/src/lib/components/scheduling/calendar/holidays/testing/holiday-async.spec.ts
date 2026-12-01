import { describe, expect, it } from 'vitest';

import type { SolarisHoliday } from '../../model/calendar.types';
import {
  clearSolarisHolidayCache,
  fetchSolarisHolidays,
  mergeSolarisHolidays,
  withAsyncHolidays,
} from '../model/holiday-async.utils';
import type { SolarisHolidayProvider } from '../model/holidays.types';

const range = { start: '2026-01-01', end: '2026-12-31' };

function holiday(date: string, name: string): SolarisHoliday {
  return { date, name };
}

const base: SolarisHolidayProvider = {
  holidays: () => [holiday('2026-01-01', 'New Year')],
  extend: () => base,
};

describe('holiday async utilities', () => {
  it('fetches and caches holiday lists', async () => {
    clearSolarisHolidayCache();
    let calls = 0;
    const fetcher = async () => {
      calls += 1;
      return [holiday('2026-12-25', 'Christmas')];
    };
    const first = await fetchSolarisHolidays(
      'https://holidays.example',
      range,
      'en',
      fetcher,
    );
    const second = await fetchSolarisHolidays(
      'https://holidays.example',
      range,
      'en',
      fetcher,
    );
    expect(first).toEqual([holiday('2026-12-25', 'Christmas')]);
    expect(second).toEqual(first);
    expect(calls).toBe(1);
  });

  it('supports query-string urls and wrapped payloads', async () => {
    clearSolarisHolidayCache();
    const list = await fetchSolarisHolidays(
      'https://holidays.example/feed?key=1',
      range,
      'pt',
      async () => ({ holidays: [holiday('2026-09-07', 'Independence')] }),
    );
    expect(list).toEqual([holiday('2026-09-07', 'Independence')]);
  });

  it('returns empty lists for invalid payloads and failures', async () => {
    clearSolarisHolidayCache();
    expect(
      await fetchSolarisHolidays(
        'https://holidays.example',
        range,
        'en',
        async () => ({
          holidays: [{ date: 1 }],
        }),
      ),
    ).toEqual([]);
    expect(
      await fetchSolarisHolidays(
        'https://holidays.example',
        range,
        'en',
        async () => {
          throw new Error('offline');
        },
      ),
    ).toEqual([]);
  });

  it('merges without duplicates in date order', () => {
    expect(
      mergeSolarisHolidays(
        [holiday('2026-12-25', 'Christmas')],
        [holiday('2026-12-25', 'Christmas'), holiday('2026-01-01', 'New Year')],
      ),
    ).toEqual([
      holiday('2026-01-01', 'New Year'),
      holiday('2026-12-25', 'Christmas'),
    ]);
  });

  it('combines sync and async providers', async () => {
    const provider = withAsyncHolidays(base, async () => [
      holiday('2026-12-25', 'Christmas'),
    ]);
    expect(provider.holidays(range, 'en')).toHaveLength(1);
    expect(await provider.holidaysAsync?.(range, 'en')).toHaveLength(2);
    expect(provider.extend([]).holidays(range, 'en')).toHaveLength(1);
  });
});
