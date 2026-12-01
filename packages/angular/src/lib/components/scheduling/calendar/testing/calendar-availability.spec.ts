import { describe, expect, it } from 'vitest';

import type { SolarisCalendarEvent } from '../model/calendar.types';
import {
  filterSolarisByCalendars,
  findSolarisConflicts,
  isSolarisFree,
} from '../model/calendar-availability.utils';

function timed(
  overrides: Partial<SolarisCalendarEvent> = {},
): SolarisCalendarEvent {
  return {
    id: 'e1',
    kind: 'event',
    title: 'Standup',
    start: '2026-10-15T09:00:00-03:00',
    end: '2026-10-15T09:30:00-03:00',
    ...overrides,
  };
}

describe('calendar availability', () => {
  it('finds overlapping timed conflicts', () => {
    const events = [
      timed({ id: 'other' }),
      timed({
        id: 'apart',
        start: '2026-10-15T11:00:00-03:00',
        end: '2026-10-15T12:00:00-03:00',
      }),
    ];
    expect(
      findSolarisConflicts(events, timed({ id: 'candidate' })).map(
        (event) => event.id,
      ),
    ).toEqual(['other']);
  });

  it('matches all-day candidates only on the same date', () => {
    const events = [
      timed({
        id: 'all-day',
        allDay: true,
        start: '2026-10-15',
        end: '2026-10-15',
      }),
      timed({ id: 'timed' }),
    ];
    expect(
      findSolarisConflicts(
        events,
        timed({
          id: 'candidate',
          allDay: true,
          start: '2026-10-15',
          end: '2026-10-15',
        }),
      ).map((event) => event.id),
    ).toEqual(['all-day']);
  });

  it('honors ignoreId and invalid candidates', () => {
    const events = [timed({ id: 'other' })];
    expect(
      findSolarisConflicts(events, timed({ id: 'candidate' }), {
        ignoreId: 'other',
      }),
    ).toEqual([]);
    expect(
      findSolarisConflicts(events, timed({ id: 'x', start: 'bogus' })),
    ).toEqual([]);
  });

  it('filters by shared resources', () => {
    const events = [
      timed({ id: 'room-a', resources: ['room-a'] }),
      timed({ id: 'room-b', resources: ['room-b'] }),
    ];
    const candidate = timed({ id: 'candidate', resources: ['room-a'] });
    expect(
      findSolarisConflicts(events, candidate, { resourceId: 'room-a' }).map(
        (event) => event.id,
      ),
    ).toEqual(['room-a']);
  });

  it('reports free and busy ranges', () => {
    const events = [timed()];
    expect(
      isSolarisFree(events, {
        start: '2026-10-15T11:00:00-03:00',
        end: '2026-10-15T12:00:00-03:00',
      }),
    ).toBe(true);
    expect(
      isSolarisFree(events, {
        start: '2026-10-15T09:00:00-03:00',
        end: '2026-10-15T09:15:00-03:00',
      }),
    ).toBe(false);
    expect(
      isSolarisFree(events, { start: '2026-10-15', end: '2026-10-15' }),
    ).toBe(false);
    expect(isSolarisFree(events, { start: 'bogus', end: 'bogus' })).toBe(false);
  });

  it('filters by visible calendars', () => {
    const events = [
      timed({ id: 'work', calendarId: 'work' }),
      timed({ id: 'personal', calendarId: 'personal' }),
      timed({ id: 'none' }),
    ];
    expect(filterSolarisByCalendars(events, null)).toHaveLength(3);
    expect(
      filterSolarisByCalendars(events, ['work']).map((event) => event.id),
    ).toEqual(['work', 'none']);
  });
});
