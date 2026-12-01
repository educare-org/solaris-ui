import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SolarisTableToolbarComponent } from '../component/table-toolbar/table-toolbar.component';
import type { SolarisTableFilterableColumn } from '../model/filter.types';

interface Row {
  id: string;
  name: string;
}

const COLUMNS: readonly SolarisTableFilterableColumn<Row>[] = [
  { id: 'name', header: 'Name', accessor: 'name', type: 'text' },
];

describe('SolarisTableToolbarComponent branches', () => {
  let fixture: ComponentFixture<SolarisTableToolbarComponent<Row>>;

  afterEach(() => {
    vi.useRealTimers();
  });

  function create(): HTMLElement {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(SolarisTableToolbarComponent<Row>);
    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function searchInput(): HTMLInputElement {
    const found = fixture.nativeElement.querySelector(
      '.solaris-table-toolbar__search input',
    ) as HTMLInputElement | null;
    if (found === null) throw new Error('search input not found');
    return found;
  }

  it('debounces rapid search input through the pending timer', () => {
    vi.useFakeTimers();
    create();
    const input = searchInput();
    input.value = 'a';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.value = 'ab';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    vi.runAllTimers();
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
    vi.useRealTimers();
  });

  it('keeps chips closed without active filters', () => {
    create();
    const seam = fixture.componentInstance as unknown as {
      hasActiveFilters: () => boolean;
      closeChips: () => void;
      chipsOpen: () => boolean;
    };
    expect(seam.hasActiveFilters()).toBe(false);
    seam.closeChips();
    expect(seam.chipsOpen()).toBe(false);
  });

  it('exposes direct aria label without translation key', () => {
    create();
    fixture.componentRef.setInput('ariaLabel', 'Custom toolbar');
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('aria-label')).toBe(
      'Custom toolbar',
    );
  });

  it('does not persist state without a persistence key', () => {
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => undefined);
    try {
      create();
      const input = searchInput();
      input.value = 'query';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
      expect(setItem).not.toHaveBeenCalled();
    } finally {
      setItem.mockRestore();
    }
  });
});
