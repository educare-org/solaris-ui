import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { configureSolarisTesting } from '../../../../../testing/solaris-test-utilities';
import type { SolarisCalendarEvent } from '../../model/calendar.types';
import { SolarisCalendarEventEditorComponent } from '../component/event-editor.component';

const SINGLE: SolarisCalendarEvent = {
  id: 'planning',
  kind: 'event',
  title: 'Sprint planning',
  start: '2026-10-15T10:00:00-03:00',
  end: '2026-10-15T12:00:00-03:00',
  color: 'primary',
};

const RECURRING: SolarisCalendarEvent = {
  id: 'standup',
  kind: 'event',
  title: 'Team standup',
  start: '2026-10-15T09:00:00-03:00',
  end: '2026-10-15T09:30:00-03:00',
  color: 'info',
  recurrence: { freq: 'weekly', byWeekday: [4], count: 8 },
};

describe('SolarisCalendarEventEditorComponent recurrence and reminders', () => {
  let fixture: ComponentFixture<SolarisCalendarEventEditorComponent>;

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentRef.instance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  function state(): {
    freq: () => string;
    customFreq: () => string;
    visibility: () => string;
    endsMode: () => string;
    endsUntil: () => string | null;
    deleteScope: () => string;
    interval: () => number;
    endsCount: () => number;
    byWeekday: () => number[];
    reminders: () => Array<{ key: number; minutes: number; custom: boolean }>;
  } {
    return fixture.componentRef.instance as unknown as {
      freq: () => string;
      customFreq: () => string;
      visibility: () => string;
      endsMode: () => string;
      endsUntil: () => string | null;
      deleteScope: () => string;
      interval: () => number;
      endsCount: () => number;
      byWeekday: () => number[];
      reminders: () => Array<{ key: number; minutes: number; custom: boolean }>;
    };
  }

  const createFixture = (event: SolarisCalendarEvent = SINGLE): HTMLElement => {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarEventEditorComponent);
    fixture.componentRef.setInput('event', event);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', 'America/Sao_Paulo');
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('accepts and rejects frequency values', () => {
    createFixture(RECURRING);
    const instance = seam();
    instance['onFreq']('bogus');
    expect(state().freq()).toBe('custom');
    instance['onFreq']('daily');
    expect(state().freq()).toBe('daily');
    instance['onCustomFreq']('bogus');
    instance['onCustomFreq']('monthly');
    expect(state().customFreq()).toBe('monthly');
  });

  it('defaults the weekday for weekly series', () => {
    createFixture(SINGLE);
    const instance = seam();
    instance['onFreq']('weekly');
    expect(state().byWeekday().length).toBe(1);
    instance['onFreq']('daily');
    instance['onFreq']('weekly');
  });

  it('accepts visibility and scope values', () => {
    createFixture();
    const instance = seam();
    instance['onVisibility']('private');
    expect(state().visibility()).toBe('private');
    instance['onVisibility']('bogus');
    expect(state().visibility()).toBe('private');
    instance['onEndsMode']('count');
    expect(state().endsMode()).toBe('count');
    instance['onEndsMode']('bogus');
    expect(state().endsMode()).toBe('count');
    instance['onDeleteScope']('all');
    expect(state().deleteScope()).toBe('all');
    instance['onDeleteScope']('bogus');
    expect(state().deleteScope()).toBe('all');
    instance['onEndsUntil']('2026-12-31');
    expect(state().endsUntil()).toBe('2026-12-31');
  });

  it('parses interval and count inputs', () => {
    createFixture();
    const instance = seam();
    instance['onIntervalInput']('3');
    expect(state().interval()).toBe(3);
    instance['onIntervalInput']('bogus');
    expect(state().interval()).toBe(1);
    instance['onCountInput']('5');
    expect(state().endsCount()).toBe(5);
    instance['onCountInput']('bogus');
    expect(state().endsCount()).toBe(1);
  });

  it('toggles weekdays and reports selection', () => {
    createFixture(RECURRING);
    const instance = seam();
    expect(instance['isWeekdaySelected'](4)).toBe(true);
    instance['toggleWeekday'](4);
    expect(instance['isWeekdaySelected'](4)).toBe(false);
    instance['toggleWeekday'](1);
    expect(instance['isWeekdaySelected'](1)).toBe(true);
    expect(state().byWeekday()).toEqual([1]);
  });

  it('updates reminders through presets and custom minutes', () => {
    createFixture();
    const instance = seam();
    const key = (state().reminders()[0] as { key: number }).key;
    instance['onReminderPreset'](key, 'custom');
    expect(state().reminders()[0].custom).toBe(true);
    instance['onReminderPreset'](key, '30');
    expect(state().reminders()[0].minutes).toBe(30);
    instance['onReminderPreset'](key, 'bogus');
    expect(state().reminders()[0].minutes).toBe(30);
    instance['onReminderPreset'](key, -5);
    instance['onReminderCustomMinutes'](key, '45');
    expect(state().reminders()[0].minutes).toBe(45);
    instance['onReminderCustomMinutes'](key, 'bogus');
    expect(state().reminders()[0].minutes).toBe(0);
  });

  it('labels reminders and resolves select values', () => {
    createFixture();
    const instance = seam();
    expect(instance['reminderLabel'](0)).toContain('tart');
    expect(
      instance['reminderSelectValue']({ key: 1, minutes: 10, custom: true }),
    ).toBe('custom');
    expect(
      instance['reminderSelectValue']({
        key: 1,
        minutes: 99999,
        custom: false,
      }),
    ).toBe('custom');
    expect(
      instance['reminderSelectValue']({ key: 1, minutes: 10, custom: false }),
    ).toBe('10');
  });

  it('adds and removes reminders within limits', () => {
    createFixture({ ...SINGLE, id: 'fresh' });
    const instance = seam();
    const before = state().reminders().length;
    instance['addReminder']();
    expect(state().reminders()).toHaveLength(before + 1);
    const key = (state().reminders().at(-1) as { key: number }).key;
    instance['removeReminder'](key);
    expect(state().reminders()).toHaveLength(before);
  });

  it('reports scope and effective frequency', () => {
    createFixture(RECURRING);
    const instance = seam();
    expect(instance['showScope']()).toBe(false);
    instance['onFreq']('none');
    expect(instance['effectiveFreq']()).toBeNull();
    instance['onFreq']('custom');
    instance['onCustomFreq']('daily');
    expect(instance['effectiveFreq']()).toBe('daily');
    instance['onItemKind']('task');
    instance['onTitleInput']('  ');
    expect((instance['title'] as () => string)()).toBe('  ');
    instance['onItemKind']('bogus');
  });

  it('validates recurrence and save readiness', () => {
    createFixture(SINGLE);
    const instance = seam();
    instance['onFreq']('weekly');
    for (const day of [...state().byWeekday()]) {
      instance['toggleWeekday'](day);
    }
    expect(instance['recurrenceInvalid']() as boolean).toBe(true);
    instance['toggleWeekday'](3);
    expect(instance['recurrenceInvalid']() as boolean).toBe(false);
    instance['onFreq']('custom');
    instance['onEndsMode']('count');
    instance['onCountInput']('0');
    expect(instance['recurrenceInvalid']() as boolean).toBe(true);
    instance['onCountInput']('3');
    instance['onEndsMode']('until');
    expect(instance['recurrenceInvalid']() as boolean).toBe(true);
    instance['onEndsUntil']('2026-12-31');
    expect(instance['recurrenceInvalid']() as boolean).toBe(false);
    expect(instance['saveDisabled']() as boolean).toBe(false);
    instance['onTitleInput']('');
    expect(instance['titleInvalid']() as boolean).toBe(false);
  });
});
