import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  clearSolarisAnnouncementDismissed,
  isSolarisAnnouncementDismissed,
  persistSolarisAnnouncementDismissed,
} from '../model/announcement-storage';

describe('announcement-storage without storage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('reports not dismissed when storage is unavailable', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(isSolarisAnnouncementDismissed('key')).toBe(false);
    expect(() => persistSolarisAnnouncementDismissed('key')).not.toThrow();
    expect(() => clearSolarisAnnouncementDismissed('key')).not.toThrow();
  });

  it('reports not dismissed when reads throw', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => undefined,
      removeItem: () => undefined,
    });
    expect(isSolarisAnnouncementDismissed('key')).toBe(false);
  });

  it('never throws when writes fail', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('denied');
      },
      removeItem: () => {
        throw new Error('denied');
      },
    });
    expect(() => persistSolarisAnnouncementDismissed('key')).not.toThrow();
    expect(() => clearSolarisAnnouncementDismissed('key')).not.toThrow();
  });

  it('round-trips the dismissed flag', () => {
    expect(isSolarisAnnouncementDismissed('round-trip')).toBe(false);
    persistSolarisAnnouncementDismissed('round-trip');
    expect(isSolarisAnnouncementDismissed('round-trip')).toBe(true);
    clearSolarisAnnouncementDismissed('round-trip');
    expect(isSolarisAnnouncementDismissed('round-trip')).toBe(false);
  });
});
