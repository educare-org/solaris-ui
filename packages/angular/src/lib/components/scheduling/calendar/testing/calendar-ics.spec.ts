import { describe, expect, it } from 'vitest';

import type { SolarisCalendarEvent } from '../model/calendar.types';
import {
  exportSolarisToIcs,
  parseSolarisFromIcs,
} from '../model/calendar-ics.utils';

function timed(
  overrides: Partial<SolarisCalendarEvent> = {},
): SolarisCalendarEvent {
  return {
    id: 'e1',
    kind: 'event',
    title: 'Planning',
    start: '2026-10-15T09:00:00-03:00',
    end: '2026-10-15T10:00:00-03:00',
    ...overrides,
  };
}

describe('calendar ICS round trip', () => {
  it('exports and parses a timed event', () => {
    const ics = exportSolarisToIcs([timed()]);
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('UID:e1');
    const [event] = parseSolarisFromIcs(ics);
    expect(event.id).toBe('e1');
    expect(event.title).toBe('Planning');
    expect(event.allDay).toBe(false);
  });

  it('exports and parses an all-day event', () => {
    const ics = exportSolarisToIcs([
      timed({ allDay: true, start: '2026-10-15', end: '2026-10-16' }),
    ]);
    expect(ics).toContain('DTSTART;VALUE=DATE:20261015');
    const [event] = parseSolarisFromIcs(ics);
    expect(event.allDay).toBe(true);
    expect(event.start).toBe('2026-10-15');
  });

  it('escapes text and preserves description and URL', () => {
    const ics = exportSolarisToIcs([
      timed({
        title: 'A;B,C\\D\nE',
        description: 'Line1\nLine2;done',
        meetingUrl: 'https://meet.example/x?a=1;b=2',
      }),
    ]);
    expect(ics).toContain('SUMMARY:A\\;B\\,C\\\\D\\nE');
    const [event] = parseSolarisFromIcs(ics);
    expect(event.title).toBe('A;B,C\\D\nE');
    expect(event.description).toBe('Line1\nLine2;done');
    expect(event.meetingUrl).toBe('https://meet.example/x?a=1;b=2');
  });

  it('omits description and URL when absent', () => {
    const [event] = parseSolarisFromIcs(exportSolarisToIcs([timed()]));
    expect(event.description).toBeUndefined();
    expect(event.meetingUrl).toBeUndefined();
  });

  it('exports every recurrence option', () => {
    const ics = exportSolarisToIcs([
      timed({
        recurrence: {
          freq: 'weekly',
          interval: 2,
          count: 4,
          byWeekday: [1, 3],
          byMonthDay: [15],
          byMonth: [10],
          bySetPos: [-1],
        },
      }),
    ]);
    expect(ics).toContain(
      'RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=4;BYDAY=MO,WE;BYMONTHDAY=15;BYMONTH=10;BYSETPOS=-1',
    );
    const [event] = parseSolarisFromIcs(ics);
    expect(event.recurrence).toEqual({
      freq: 'weekly',
      interval: 2,
      count: 4,
      byWeekday: [1, 3],
      byMonthDay: [15],
      byMonth: [10],
      bySetPos: [-1],
    });
  });

  it('exports datetime and date until bounds', () => {
    const dateTime = exportSolarisToIcs([
      timed({ recurrence: { freq: 'daily', until: '2026-10-20T09:00:00Z' } }),
    ]);
    expect(dateTime).toContain('UNTIL=20261020T090000Z');
    const [parsed] = parseSolarisFromIcs(dateTime);
    expect(parsed.recurrence?.until).toBe('2026-10-20T09:00:00+00:00');
    const dateOnly = exportSolarisToIcs([
      timed({ recurrence: { freq: 'daily', until: '2026-10-20' } }),
    ]);
    expect(dateOnly).toContain('UNTIL;VALUE=DATE:20261020');
  });

  it('exports exception dates', () => {
    const ics = exportSolarisToIcs([
      timed({ recurrenceExceptionDates: ['2026-10-16'] }),
    ]);
    expect(ics).toContain('EXDATE;VALUE=DATE:20261016');
  });

  it('keeps invalid date values verbatim', () => {
    const ics = exportSolarisToIcs([timed({ start: 'bogus', end: 'bogus' })]);
    expect(ics).toContain('DTSTART:bogus');
    const [event] = parseSolarisFromIcs(ics);
    expect(event.start).toBe('bogus');
  });

  it('skips blocks without identity or dates', () => {
    expect(
      parseSolarisFromIcs(
        'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nSUMMARY:No uid\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n',
      ),
    ).toEqual([]);
    expect(
      parseSolarisFromIcs(
        'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:x\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n',
      ),
    ).toEqual([]);
  });

  it('rejects unknown frequencies and bad values', () => {
    const [event] = parseSolarisFromIcs(
      'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:x\r\nSUMMARY:T\r\nDTSTART:20261015T090000Z\r\nDTEND:20261015T100000Z\r\nRRULE:FREQ=MINUTELY;INTERVAL=nope;COUNT=-2;UNTIL=bogus;BYDAY=XX;BYMONTHDAY=x;BYMONTH=13;BYSETPOS=0\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n',
    );
    expect(event.recurrence).toBeUndefined();
  });

  it('ignores malformed rrule parts', () => {
    const [event] = parseSolarisFromIcs(
      'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:x\r\nSUMMARY:T\r\nDTSTART:20261015T090000Z\r\nDTEND:20261015T100000Z\r\nRRULE:FREQ=DAILY;BROKEN\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n',
    );
    expect(event.recurrence).toEqual({ freq: 'daily' });
  });

  it('parses date-only datetimes and invalid dates as raw text', () => {
    const [event] = parseSolarisFromIcs(
      'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:x\r\nSUMMARY:T\r\nDTSTART:bogus\r\nDTEND:bogus\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n',
    );
    expect(event.allDay).toBe(true);
    expect(event.start).toBe('bogus');
  });
});
