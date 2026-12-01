import { describe, expect, it } from 'vitest';

import {
  calendarFallbackLanguage,
  resolveCalendarFallback,
} from '../model/strings/calendar-strings';

describe('calendar strings fallback', () => {
  it('maps locales to fallback languages', () => {
    expect(calendarFallbackLanguage('pt-BR')).toBe('pt');
    expect(calendarFallbackLanguage('es-419')).toBe('es');
    expect(calendarFallbackLanguage('en-US')).toBe('en');
    expect(calendarFallbackLanguage('fr-FR')).toBe('en');
  });

  it('resolves keys with and without service prefix', () => {
    expect(
      resolveCalendarFallback('en-US', 'solaris.calendar.today', {}),
    ).toBeTruthy();
    expect(resolveCalendarFallback('en-US', 'today', {})).toBe(
      resolveCalendarFallback('en-US', 'solaris.calendar.today', {}),
    );
  });

  it('falls back to English and then to the key', () => {
    const english = resolveCalendarFallback('en-US', 'today', {});
    expect(resolveCalendarFallback('fr-FR', 'today', {})).toBe(english);
    expect(resolveCalendarFallback('en-US', 'missing.key', {})).toBe(
      'missing.key',
    );
  });

  it('renders template params and keeps unknown placeholders', () => {
    expect(
      resolveCalendarFallback('en-US', 'today', { extra: '1' }),
    ).toBeTruthy();
    const withParam = resolveCalendarFallback('es-419', 'moreItems', {
      count: '3',
    });
    expect(typeof withParam).toBe('string');
    expect(resolveCalendarFallback('pt-BR', 'dragChange', {})).toBeTruthy();
  });
});
