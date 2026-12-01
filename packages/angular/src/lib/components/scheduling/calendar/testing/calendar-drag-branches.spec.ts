import { describe, expect, it } from 'vitest';

import type { SolarisCalendarEvent } from '../model/calendar.types';
import {
  buildMonthCreateProposal,
  buildMonthMoveProposal,
  buildWeekCreateProposal,
  buildWeekMoveProposal,
  buildWeekResizeProposal,
  normalizeDragSnapStep,
  snapMinutesToStep,
  SOLARIS_CALENDAR_DRAG_DEFAULT_STEP,
} from '../model/calendar-drag.utils';

const TIME_ZONE = 'America/Sao_Paulo';

const TIMED: SolarisCalendarEvent = {
  id: 'standup',
  kind: 'event',
  title: 'Team standup',
  start: '2026-10-15T09:00:00-03:00',
  end: '2026-10-15T09:30:00-03:00',
  color: 'info',
};

const ALL_DAY: SolarisCalendarEvent = {
  id: 'offsite',
  kind: 'event',
  title: 'Design offsite',
  start: '2026-10-20',
  end: '2026-10-22',
  allDay: true,
  color: 'accent',
};

describe('calendar-drag.utils branches', () => {
  it('clamps snapped minutes and handles invalid inputs', () => {
    expect(snapMinutesToStep(1500, 30)).toBe(1440);
    expect(snapMinutesToStep(2000, 30)).toBe(1440);
    expect(snapMinutesToStep(-20, 30)).toBe(0);
    expect(snapMinutesToStep(Infinity, 30)).toBe(0);
    expect(snapMinutesToStep(60, Number.NaN)).toBe(60);
    expect(snapMinutesToStep(61, 0)).toBe(60);
  });

  it('normalizes invalid snap steps to the default', () => {
    expect(normalizeDragSnapStep('30' as unknown as number)).toBe(
      SOLARIS_CALENDAR_DRAG_DEFAULT_STEP,
    );
    expect(normalizeDragSnapStep(Infinity)).toBe(
      SOLARIS_CALENDAR_DRAG_DEFAULT_STEP,
    );
    expect(normalizeDragSnapStep(-Infinity)).toBe(
      SOLARIS_CALENDAR_DRAG_DEFAULT_STEP,
    );
    expect(normalizeDragSnapStep(null as unknown as number)).toBe(
      SOLARIS_CALENDAR_DRAG_DEFAULT_STEP,
    );
  });

  it('rejects invalid month create ranges and orders reversed dates', () => {
    expect(buildMonthCreateProposal('broken', '2026-10-17')).toBeNull();
    expect(buildMonthCreateProposal('2026-10-15', 'broken')).toBeNull();
    expect(buildMonthCreateProposal('2026-10-17', '2026-10-15')).toEqual({
      start: '2026-10-15',
      end: '2026-10-17',
      allDay: true,
    });
  });

  it('rejects month moves with invalid dates or zero delta', () => {
    expect(
      buildMonthMoveProposal({
        event: TIMED,
        occurrenceStart: 'broken',
        targetDate: '2026-10-16',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
    expect(
      buildMonthMoveProposal({
        event: TIMED,
        occurrenceStart: '2026-10-15T09:00:00-03:00',
        targetDate: 'broken',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
    expect(
      buildMonthMoveProposal({
        event: ALL_DAY,
        occurrenceStart: '2026-10-20',
        targetDate: '2026-10-20',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
    expect(
      buildMonthMoveProposal({
        event: TIMED,
        occurrenceStart: '2026-10-15T09:00:00-03:00',
        targetDate: '2026-10-15',
        originDate: '2026-10-15',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
  });

  it('rejects month moves with mismatched ranges and bad ends', () => {
    expect(
      buildMonthMoveProposal({
        event: TIMED,
        occurrenceStart: '2026-10-20',
        targetDate: '2026-10-21',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
    expect(
      buildMonthMoveProposal({
        event: { ...ALL_DAY, end: 'broken' },
        occurrenceStart: '2026-10-20',
        targetDate: '2026-10-21',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
    expect(
      buildMonthMoveProposal({
        event: { ...TIMED, end: undefined as unknown as string },
        occurrenceStart: TIMED.start,
        targetDate: '2026-10-16',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
  });

  it('handles recurring month moves with negative durations and spans', () => {
    expect(
      buildMonthMoveProposal({
        event: {
          ...TIMED,
          end: '2026-10-15T08:00:00-03:00',
          recurrence: { freq: 'weekly', count: 4 },
        },
        occurrenceStart: '2026-10-15T09:00:00-03:00',
        targetDate: '2026-10-16',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
    expect(
      buildMonthMoveProposal({
        event: { ...ALL_DAY, recurrence: { freq: 'weekly', count: 4 } },
        occurrenceStart: 'broken',
        targetDate: '2026-10-21',
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
    expect(
      buildMonthMoveProposal({
        event: { ...ALL_DAY, start: '2026-10-22', end: '2026-10-20' },
        occurrenceStart: '2026-10-22',
        targetDate: '2026-10-23',
        timeZone: TIME_ZONE,
      }),
    ).not.toBeNull();
  });

  it('builds week create proposals in either direction with step floor', () => {
    expect(
      buildWeekCreateProposal({
        anchorDate: '2026-10-16',
        anchorMinutes: 600,
        currentDate: '2026-10-15',
        currentMinutes: 540,
        stepMinutes: 30,
        timeZone: TIME_ZONE,
      }),
    ).not.toBeNull();
    const floored = buildWeekCreateProposal({
      anchorDate: '2026-10-15',
      anchorMinutes: 540,
      currentDate: '2026-10-15',
      currentMinutes: 550,
      stepMinutes: 30,
      timeZone: TIME_ZONE,
    });
    expect(floored).not.toBeNull();
    expect(
      buildWeekCreateProposal({
        anchorDate: 'broken',
        anchorMinutes: 540,
        currentDate: '2026-10-15',
        currentMinutes: 600,
        stepMinutes: 30,
        timeZone: TIME_ZONE,
      }),
    ).toBeNull();
  });

  it('guards week move and resize proposals', () => {
    const base = {
      event: TIMED,
      occurrenceStart: TIMED.start,
      occurrenceEnd: TIMED.end as string,
      timeZone: TIME_ZONE,
    };
    const resizeBase = { ...base, minMinutes: 15 };
    expect(
      buildWeekMoveProposal({ ...base, dayDelta: 0, minuteDelta: 0 }),
    ).toBeNull();
    expect(
      buildWeekMoveProposal({ ...base, dayDelta: 1.5, minuteDelta: 0 }),
    ).toBeNull();
    expect(
      buildWeekMoveProposal({
        ...base,
        occurrenceStart: 'broken',
        occurrenceEnd: 'broken',
        dayDelta: 1,
        minuteDelta: 0,
      }),
    ).toBeNull();
    expect(
      buildWeekResizeProposal({
        ...resizeBase,
        edge: 'start',
        minuteDelta: 0,
        dayDelta: 0,
      }),
    ).toBeNull();
    expect(
      buildWeekResizeProposal({
        ...resizeBase,
        edge: 'start',
        minuteDelta: 600,
        dayDelta: 0,
      }),
    ).toBeNull();
    expect(
      buildWeekResizeProposal({
        ...resizeBase,
        edge: 'end',
        minuteDelta: 600,
        dayDelta: 0,
      }),
    ).not.toBeNull();
  });
});
