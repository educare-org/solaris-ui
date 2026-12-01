import { describe, expect, it } from 'vitest';

import {
  compareScheduleItems,
  normalizeScheduleWindow,
  scheduleItemWeight,
  validScheduleAnchor,
  SCHEDULE_VIEW_DEFAULT_WINDOW_DAYS,
  SCHEDULE_VIEW_MAX_WINDOW_DAYS,
} from '../model/schedule-view.utils';
import type { SolarisScheduleViewItem } from '../model/schedule-view.types';

function item(
  overrides: Partial<SolarisScheduleViewItem> = {},
): SolarisScheduleViewItem {
  return {
    kind: 'event',
    sortKey: 3,
    title: 'Standup',
    ...overrides,
  } as SolarisScheduleViewItem;
}

describe('schedule-view.utils branches', () => {
  it('falls back invalid anchors to today', () => {
    expect(validScheduleAnchor('2026-10-15')).toBe('2026-10-15');
    expect(validScheduleAnchor('broken')).not.toBe('broken');
  });

  it('normalizes window sizes into range', () => {
    expect(normalizeScheduleWindow(Number.NaN)).toBe(
      SCHEDULE_VIEW_DEFAULT_WINDOW_DAYS,
    );
    expect(normalizeScheduleWindow(0)).toBe(1);
    expect(normalizeScheduleWindow(500)).toBe(SCHEDULE_VIEW_MAX_WINDOW_DAYS);
    expect(normalizeScheduleWindow(5.6)).toBe(6);
  });

  it('weights items by kind', () => {
    expect(scheduleItemWeight(item({ kind: 'holiday' }))).toBe(0);
    expect(scheduleItemWeight(item({ kind: 'event', allDay: true }))).toBe(1);
    expect(scheduleItemWeight(item({ kind: 'event' }))).toBe(2);
    expect(scheduleItemWeight(item({ kind: 'task' }))).toBe(3);
  });

  it('orders items by weight, key and title', () => {
    expect(
      compareScheduleItems(item({ kind: 'holiday' }), item({ kind: 'event' })),
    ).toBeLessThan(0);
    expect(
      compareScheduleItems(item({ sortKey: 1 }), item({ sortKey: 2 })),
    ).toBe(-1);
    expect(
      compareScheduleItems(item({ sortKey: 2 }), item({ sortKey: 1 })),
    ).toBe(1);
    expect(
      compareScheduleItems(item({ title: 'A' }), item({ title: 'B' })),
    ).toBe(-1);
    expect(
      compareScheduleItems(item({ title: 'B' }), item({ title: 'A' })),
    ).toBe(1);
    expect(compareScheduleItems(item(), item())).toBe(0);
  });
});
