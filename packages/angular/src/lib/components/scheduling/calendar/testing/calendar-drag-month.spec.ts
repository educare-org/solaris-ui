import { describe, expect, it } from 'vitest';

import type { SolarisCalendarEvent } from '../model/calendar.types';
import {
  buildMonthMoveProposal,
  buildWeekCreateProposal,
} from '../model/calendar-drag.utils';

const TIME_ZONE = 'America/Sao_Paulo';

const RECURRING_ALL_DAY: SolarisCalendarEvent = {
  id: 'daily-standdown',
  kind: 'event',
  title: 'Focus days',
  start: '2026-10-20',
  end: '2026-10-22',
  allDay: true,
  recurrence: { freq: 'daily', count: 5 },
};

describe('calendar-drag recurring all-day month moves', () => {
  it('moves a recurring all-day occurrence by whole days', () => {
    const proposal = buildMonthMoveProposal({
      event: RECURRING_ALL_DAY,
      occurrenceStart: '2026-10-21',
      targetDate: '2026-10-26',
      timeZone: TIME_ZONE,
    });
    expect(proposal?.start).toBe('2026-10-26');
    expect(proposal?.end).toBe('2026-10-28');
    expect(proposal?.occurrenceScope).toBe('occurrence');
  });

  it('rejects unparsable occurrence starts', () => {
    expect(
      buildMonthMoveProposal({
        event: RECURRING_ALL_DAY,
        occurrenceStart: 'bogus',
        targetDate: '2026-10-26',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
  });

  it('rejects invalid recurring event ranges', () => {
    expect(
      buildMonthMoveProposal({
        event: { ...RECURRING_ALL_DAY, start: 'bogus' },
        occurrenceStart: 'bogus',
        targetDate: '2026-10-26',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
    expect(
      buildMonthMoveProposal({
        event: {
          ...RECURRING_ALL_DAY,
          start: '2026-10-24',
          end: '2026-10-22',
        },
        occurrenceStart: '2026-10-24',
        targetDate: '2026-10-26',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
  });

  it('clamps wall minutes to the day boundary', () => {
    const proposal = buildWeekCreateProposal({
      anchorDate: '2026-10-15',
      anchorMinutes: 1400,
      currentDate: '2026-10-15',
      currentMinutes: 1560,
      stepMinutes: 30,
      timeZone: TIME_ZONE,
    });
    expect(proposal?.end.slice(11, 16)).toBe('23:59');
  });
});
