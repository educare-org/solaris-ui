import { describe, expect, it } from 'vitest';

import type { SolarisCalendarEvent } from '../model/calendar.types';
import {
  getSolarisDueReminders,
  nextSolarisReminderMs,
} from '../model/calendar-reminders.utils';

function timed(
  overrides: Partial<SolarisCalendarEvent> = {},
): SolarisCalendarEvent {
  return {
    id: 'e1',
    kind: 'event',
    title: 'Standup',
    start: '2026-10-15T09:00:00-03:00',
    end: '2026-10-15T09:30:00-03:00',
    reminders: [{ minutesBefore: 10 }],
    ...overrides,
  };
}

const START_MS = Date.parse('2026-10-15T09:00:00-03:00');

describe('calendar reminders', () => {
  it('returns nothing for invalid windows', () => {
    expect(getSolarisDueReminders([timed()], Number.NaN, 60_000)).toEqual([]);
    expect(getSolarisDueReminders([timed()], START_MS, 0)).toEqual([]);
    expect(getSolarisDueReminders([timed()], START_MS, -1)).toEqual([]);
  });

  it('collects due reminders sorted by trigger', () => {
    const events = [
      timed({ id: 'late', reminders: [{ minutesBefore: 5 }] }),
      timed({ id: 'early', reminders: [{ minutesBefore: 30 }] }),
    ];
    const due = getSolarisDueReminders(
      events,
      START_MS - 5 * 60_000,
      3_600_000,
    );
    expect(due.map((reminder) => reminder.eventId)).toEqual(['early', 'late']);
  });

  it('skips all-day, unparsable, and invalid reminders', () => {
    const events = [
      timed({ id: 'all-day', allDay: true }),
      timed({ id: 'bogus', start: 'bogus' }),
      timed({ id: 'negative', reminders: [{ minutesBefore: -1 }] }),
      timed({
        id: 'fraction',
        reminders: [{ minutesBefore: 1.5 }],
      }),
    ];
    expect(getSolarisDueReminders(events, START_MS - 60_000)).toEqual([]);
  });

  it('finds the next reminder trigger', () => {
    const events = [
      timed({ id: 'later', reminders: [{ minutesBefore: 5 }] }),
      timed({ id: 'sooner', reminders: [{ minutesBefore: 60 }] }),
    ];
    expect(nextSolarisReminderMs(events, START_MS - 3_600_001)).toBe(
      START_MS - 3_600_000,
    );
    expect(nextSolarisReminderMs([], START_MS)).toBeNull();
    expect(
      nextSolarisReminderMs(
        [timed({ id: 'past', reminders: [{ minutesBefore: 5 }] })],
        START_MS,
      ),
    ).toBeNull();
  });

  it('ignores all-day and invalid entries when looking ahead', () => {
    const events = [
      timed({ id: 'all-day', allDay: true }),
      timed({ id: 'bogus', start: 'bogus' }),
      timed({ id: 'bad', reminders: [{ minutesBefore: -2 }] }),
    ];
    expect(nextSolarisReminderMs(events, START_MS - 3_600_000)).toBeNull();
  });
});
