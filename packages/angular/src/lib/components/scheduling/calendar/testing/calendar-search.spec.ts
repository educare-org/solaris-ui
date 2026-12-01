import { describe, expect, it } from 'vitest';

import type {
  SolarisCalendarEvent,
  SolarisCalendarTask,
} from '../model/calendar.types';
import {
  inspectSolarisCalendar,
  searchSolarisCalendar,
} from '../model/calendar-search.utils';

function timed(
  overrides: Partial<SolarisCalendarEvent> = {},
): SolarisCalendarEvent {
  return {
    id: 'e1',
    kind: 'event',
    title: 'Planning Session',
    start: '2026-10-15T09:00:00-03:00',
    end: '2026-10-15T10:00:00-03:00',
    ...overrides,
  };
}

function task(
  overrides: Partial<SolarisCalendarTask> = {},
): SolarisCalendarTask {
  return {
    id: 't1',
    kind: 'task',
    title: 'Write Report',
    due: '2026-10-16',
    completed: false,
    ...overrides,
  };
}

describe('calendar search', () => {
  it('returns nothing for blank queries', () => {
    expect(searchSolarisCalendar([timed()], [task()], '   ')).toEqual([]);
  });

  it('matches event fields and attendees', () => {
    const events = [
      timed({
        description: 'Quarterly goals',
        meetingUrl: 'https://meet.example/room',
        attendees: [{ displayName: 'Ada', email: 'ada@example.com' }],
      }),
    ];
    expect(searchSolarisCalendar(events, [], 'quarterly')[0].id).toBe('e1');
    expect(searchSolarisCalendar(events, [], 'meet.example')[0].id).toBe('e1');
    expect(searchSolarisCalendar(events, [], 'ada')[0].id).toBe('e1');
    expect(searchSolarisCalendar(events, [], 'missing').length).toBe(0);
  });

  it('matches tasks and respects the limit', () => {
    const tasks = [
      task({ id: 'a', title: 'Alpha' }),
      task({ id: 'b', title: 'Alphabet' }),
    ];
    expect(searchSolarisCalendar([], tasks, 'alpha')).toHaveLength(2);
    expect(searchSolarisCalendar([], tasks, 'alpha', 1)).toHaveLength(1);
    expect(
      searchSolarisCalendar(
        [timed({ title: 'Alpha event' })],
        tasks,
        'alpha',
        1,
      ),
    ).toHaveLength(1);
  });

  it('inspects totals, busiest day, and hours', () => {
    const insights = inspectSolarisCalendar(
      [
        timed(),
        timed({
          id: 'e2',
          start: '2026-10-15T11:00:00-03:00',
          end: '2026-10-15T12:00:00-03:00',
        }),
        timed({ id: 'e3', start: '2026-10-16T09:00:00-03:00', end: 'bogus' }),
      ],
      [task({ completed: true }), task({ id: 't2', completed: false })],
    );
    expect(insights.totalEvents).toBe(3);
    expect(insights.totalTasks).toBe(2);
    expect(insights.completedTasks).toBe(1);
    expect(insights.busiestDay).toBe('2026-10-15');
    expect(insights.totalHours).toBe(2);
  });

  it('reports no busiest day without events', () => {
    expect(inspectSolarisCalendar([], []).busiestDay).toBeNull();
  });
});
