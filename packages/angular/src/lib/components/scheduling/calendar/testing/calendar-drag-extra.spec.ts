import { describe, expect, it } from 'vitest';

import type { SolarisCalendarEvent } from '../model/calendar.types';
import {
  buildMonthCreateProposal,
  buildMonthMoveProposal,
  buildWeekCreateProposal,
  buildWeekMoveProposal,
  buildWeekResizeProposal,
} from '../model/calendar-drag.utils';

const TIME_ZONE = 'America/Sao_Paulo';

const TIMED: SolarisCalendarEvent = {
  color: 'info',
  end: '2026-10-15T09:30:00-03:00',
  id: 'standup',
  kind: 'event',
  start: '2026-10-15T09:00:00-03:00',
  title: 'Team standup',
};

const ALL_DAY: SolarisCalendarEvent = {
  allDay: true,
  color: 'accent',
  end: '2026-10-22',
  id: 'offsite',
  kind: 'event',
  start: '2026-10-20',
  title: 'Design offsite',
};

describe('calendar-drag extra branches', () => {
  it('rejects month base with broken start', () => {
    expect(
      buildMonthMoveProposal({
        event: { ...ALL_DAY, start: 'broken' },
        occurrenceStart: '2026-10-20',
        targetDate: '2026-10-21',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
  });

  it('builds month moves without an explicit end', () => {
    const proposal = buildMonthMoveProposal({
      event: { ...ALL_DAY, end: undefined as unknown as string },
      occurrenceStart: '2026-10-20',
      targetDate: '2026-10-21',
      timeZone: TIME_ZONE,
    });
    expect(proposal?.start).toBe('2026-10-21');
    expect(proposal?.end).toBe('2026-10-21');
  });

  it('rejects timed month base with broken end', () => {
    expect(
      buildMonthMoveProposal({
        event: { ...TIMED, end: 'broken' },
        occurrenceStart: TIMED.start,
        targetDate: '2026-10-16',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
  });

  it('rejects recurring all-day base with broken occurrence', () => {
    expect(
      buildMonthMoveProposal({
        event: { ...ALL_DAY, recurrence: { count: 4, freq: 'weekly' } },
        occurrenceStart: 'broken',
        originDate: '2026-10-20',
        targetDate: '2026-10-21',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
  });

  it('rejects recurring spans with broken event bounds', () => {
    expect(
      buildMonthMoveProposal({
        event: {
          ...ALL_DAY,
          recurrence: { count: 4, freq: 'weekly' },
          start: 'broken',
        },
        occurrenceStart: '2026-10-20',
        targetDate: '2026-10-21',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
    expect(
      buildMonthMoveProposal({
        event: {
          ...ALL_DAY,
          end: 'broken',
          recurrence: { count: 4, freq: 'weekly' },
        },
        occurrenceStart: '2026-10-20',
        targetDate: '2026-10-21',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
  });

  it('rejects week creates collapsing to a single instant', () => {
    expect(
      buildWeekCreateProposal({
        anchorDate: '2026-10-15',
        anchorMinutes: 1439,
        currentDate: '2026-10-15',
        currentMinutes: 1439,
        stepMinutes: 30,
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
  });

  it('moves weeks by minutes without day shift', () => {
    const proposal = buildWeekMoveProposal({
      event: TIMED,
      dayDelta: 0,
      minuteDelta: 30,
      occurrenceEnd: TIMED.end,
      occurrenceStart: TIMED.start,
      timeZone: TIME_ZONE,
    });
    expect(proposal?.start).toBe('2026-10-15T09:30:00-03:00');
    expect(proposal?.end).toBe('2026-10-15T10:00:00-03:00');
  });

  it('guards resize proposals with invalid deltas and dates', () => {
    const base = {
      event: TIMED,
      minMinutes: 15,
      occurrenceEnd: TIMED.end,
      occurrenceStart: TIMED.start,
      timeZone: TIME_ZONE,
    };
    expect(
      buildWeekResizeProposal({
        ...base,
        edge: 'end',
        minuteDelta: Number.POSITIVE_INFINITY,
      }),
    ).toBeNull();
    expect(
      buildWeekResizeProposal({
        ...base,
        dayDelta: 1.5,
        edge: 'end',
        minuteDelta: 30,
      }),
    ).toBeNull();
    expect(
      buildWeekResizeProposal({
        ...base,
        edge: 'end',
        minuteDelta: 30,
        occurrenceEnd: 'broken',
        occurrenceStart: 'broken',
      }),
    ).toBeNull();
  });

  it('rejects invalid month create input', () => {
    expect(buildMonthCreateProposal('broken', 'also-broken')).toBeNull();
    expect(buildMonthCreateProposal('2026-10-20', '2026-10-22')).not.toBeNull();
  });
});
