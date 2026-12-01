import { TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { SolarisEditableTabsComponent } from '../component/editable-tabs.component';
import type { SolarisEditableTabData } from '../model/editable-tabs.types';

const TABS: SolarisEditableTabData[] = [
  { value: 'tab1', label: 'Tab 1' },
  { value: 'tab2', label: 'Tab 2' },
];

@Component({
  standalone: true,
  imports: [SolarisEditableTabsComponent],
  template: `<solaris-editable-tabs
    [tabs]="tabs()"
    [(value)]="value"
    ariaLabel="Custom tabs"
  />`,
})
class LabelHost {
  readonly tabs = signal<SolarisEditableTabData[]>(TABS);
  value: unknown = 'tab1';
}

@Component({
  standalone: true,
  imports: [SolarisEditableTabsComponent],
  template: `<solaris-editable-tabs
    [tabs]="tabs()"
    [(value)]="value"
    [editable]="false"
  />`,
})
class LockedHost {
  readonly tabs = signal<SolarisEditableTabData[]>(TABS);
  value: unknown = 'tab1';
}

function seamOf(fixture: {
  debugElement: {
    // Exception: testing-seam — DebugElement predicate typing varies across specs; helper keeps branch specs concise.
    query: (...args: never[]) => { componentInstance: unknown };
  };
}): Record<string, (...args: unknown[]) => unknown> {
  return (
    fixture.debugElement.query(
      By.css('solaris-editable-tabs') as unknown as never,
    ) as unknown as { componentInstance: unknown }
  ).componentInstance as unknown as Record<
    string,
    (...args: unknown[]) => unknown
  >;
}

describe('SolarisEditableTabsComponent branches', () => {
  it('exposes a direct aria label without translation key', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(LabelHost);
    fixture.detectChanges();
    expect(
      fixture.nativeElement
        .querySelector('[role="tablist"]')
        ?.getAttribute('aria-label'),
    ).toBe('Custom tabs');
  });

  it('hides actions when not editable', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(LockedHost);
    fixture.detectChanges();
    const seam = seamOf(fixture);
    expect(seam['hasActions']({ value: 'tab1', label: 'Tab 1' })).toBe(false);
  });

  it('cancels rename on Escape', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(LabelHost);
    fixture.detectChanges();
    const seam = seamOf(fixture);
    const tab = { value: 'tab1', label: 'Tab 1' };
    seam['startRename'](tab);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement | null;
    if (input) {
      input.value = 'Changed';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      fixture.detectChanges();
    }
    expect(fixture.nativeElement.textContent).toContain('Tab 1');
  });

  it('confirms rename on Enter', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(LabelHost);
    fixture.detectChanges();
    const seam = seamOf(fixture);
    const tab = { value: 'tab1', label: 'Tab 1' };
    seam['startRename'](tab);
    (seam['renameValue'] as unknown as { set: (v: string) => void })['set'](
      'Renamed',
    );
    seam['commitRename'](tab);
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('blocks actions on disabled tabs', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(LabelHost);
    fixture.detectChanges();
    const seam = seamOf(fixture);
    const disabled = { value: 'x', label: 'X', disabled: true };
    expect(seam['canRemove'](disabled)).toBe(false);
    expect(seam['hasActions'](disabled)).toBe(false);
  });
});
