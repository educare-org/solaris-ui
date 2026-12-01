import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';
import { SolarisMultiSelectComponent } from '../component/multi-select.component';
import { SolarisOptionComponent } from '../../option/component/option.component';

@Component({
  standalone: true,
  imports: [SolarisMultiSelectComponent, SolarisOptionComponent],
  template: `
    <solaris-multi-select
      placeholderKey="custom.placeholder"
      searchPlaceholderKey="custom.search"
      loadingTextKey="solaris.multiSelect.loading"
      emptyTextKey="solaris.multiSelect.empty"
      noResultsTextKey="solaris.multiSelect.noResults"
      clearLabelKey="solaris.multiSelect.clear"
      selectAllLabelKey="solaris.multiSelect.selectAll"
      removeChipLabelKey="solaris.multiSelect.removeChip"
      ariaLabelKey="custom.empty"
      labelKey="custom.placeholder"
    >
      <solaris-option value="a">Option A</solaris-option>
      <solaris-option value="b">Option B</solaris-option>
    </solaris-multi-select>
  `,
  providers: [
    provideSolarisTesting({
      translate: { translations: { 'en-US': getTestTranslations() } },
    }),
  ],
})
class KeysHost {}

function getTestTranslations() {
  return {
    'solaris.multiSelect.search.placeholder': 'Search...',
    'solaris.multiSelect.loading': 'Loading...',
    'solaris.multiSelect.empty': 'No options available',
    'solaris.multiSelect.noResults': 'No results found',
    'solaris.multiSelect.clear': 'Clear selection',
    'solaris.multiSelect.selectAll': 'Select all',
    'solaris.multiSelect.removeChip': 'Remove',
    'solaris.multiSelect.selectedCount.singular': '1 selected',
    'solaris.multiSelect.selectedCount.plural': '{{ count }} selected',
    'custom.placeholder': 'Pick items',
    'custom.search': 'Find...',
    'custom.empty': '',
  };
}

@Component({
  standalone: true,
  imports: [SolarisMultiSelectComponent, SolarisOptionComponent],
  template: `
    <solaris-multi-select
      placeholder="Pick"
      searchPlaceholder="Find"
      loadingText="Wait"
      emptyText="Empty"
      noResultsText="None"
      clearLabel="Clear"
      selectAllLabel="All"
      removeChipLabel="Drop"
      ariaLabel="Multi"
      label="Label"
      hint="Hint"
      error="Error"
      [displayWith]="display"
    >
      <solaris-option value="a">Option A</solaris-option>
      <solaris-option value="b">Option B</solaris-option>
    </solaris-multi-select>
  `,
  providers: [
    provideSolarisTesting({
      translate: { translations: { 'en-US': getTestTranslations() } },
    }),
  ],
})
class LabelsHost {
  display = (value: unknown): string | undefined =>
    value === 'b' ? undefined : String(value);
}

describe('SolarisMultiSelectComponent labels', () => {
  function setup<T>(host: new () => T) {
    TestBed.configureTestingModule({
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': getTestTranslations() } },
        }),
      ],
    });
    const fixture = TestBed.createComponent(host);
    fixture.detectChanges();
    const instance = fixture.debugElement.query(By.css('solaris-multi-select'))
      .componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    return { fixture, instance };
  }

  it('resolves text labels and display fallbacks', () => {
    const { instance } = setup(LabelsHost);
    expect(instance['placeholderText']()).toBe('Pick');
    expect(instance['searchPlaceholderText']()).toBe('Find');
    expect(instance['loadingTextValue']()).toBe('Wait');
    expect(instance['emptyTextValue']()).toBe('Empty');
    expect(instance['noResultsTextValue']()).toBe('None');
    expect(instance['clearAriaLabel']()).toBe('Clear');
    expect(instance['selectAllLabelText']()).toBe('All');
    expect(instance['removeChipAriaLabel']()).toBe('Drop');
    expect(instance['ariaLabelText']()).toBe('Multi');
    expect(instance['labelText']()).toBe('Label');
    expect(instance['hintText']()).toBe('Hint');
    expect(instance['errorText']()).toBe('Error');
    instance['writeValue'](['a', 'b']);
    instance['writeValue'](['a', 'b']);
    expect(instance['summaryText']()).toBe('2 selected');
    expect(instance['commaText']()).toContain('Option B');
  });

  it('resolves key-based labels through the service', () => {
    const { instance } = setup(KeysHost);
    expect(instance['placeholderText']()).toBe('Pick items');
    expect(instance['searchPlaceholderText']()).toBe('Find...');
    expect(instance['loadingTextValue']()).toBe('Loading...');
    expect(instance['emptyTextValue']()).toBe('No options available');
    expect(instance['noResultsTextValue']()).toBe('No results found');
    expect(instance['clearAriaLabel']()).toBe('Clear selection');
    expect(instance['selectAllLabelText']()).toBe('Select all');
    expect(instance['removeChipAriaLabel']()).toBe('Remove');
    expect(instance['labelText']()).toBe('Pick items');
  });

  it('counts selections with singular and plural forms', () => {
    const { instance } = setup(LabelsHost);
    instance['writeValue'](['a']);
    expect(instance['summaryText']()).toBe('1 selected');
    instance['writeValue'](['a', 'b']);
    expect(instance['summaryText']()).toBe('2 selected');
  });

  it('toggles options and selects all', () => {
    const { fixture, instance } = setup(LabelsHost);
    instance['writeValue'](['a', 'b']);
    fixture.detectChanges();
    expect(instance['isAllSelected']()).toBe(true);
    instance['handleSelectAll']();
    expect(instance['isAllSelected']()).toBe(false);
    instance['handleSelectAll']();
    expect(instance['isAllSelected']()).toBe(true);
    instance['clearValue']();
    expect(instance['internalValue']()).toEqual([]);
  });

  it('observes trigger width for auto display', () => {
    class MockResizeObserver {
      static instances: MockResizeObserver[] = [];
      constructor(private readonly callback: (entries: unknown[]) => void) {
        MockResizeObserver.instances.push(this);
      }
      observe(): void {
        // Exception: no-empty-function — ResizeObserver mock requires the observer interface.
      }
      unobserve(): void {
        // Exception: no-empty-function — ResizeObserver mock requires the observer interface.
      }
      disconnect(): void {
        // Exception: no-empty-function — ResizeObserver mock requires the observer interface.
      }
      trigger(): void {
        this.callback([]);
      }
    }
    MockResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    try {
      const { fixture, instance } = setup(LabelsHost);
      expect(MockResizeObserver.instances.length).toBeGreaterThan(0);
      for (const observer of MockResizeObserver.instances) {
        observer.trigger();
      }
      fixture.detectChanges();
      expect(instance['hostMinWidth']()).toBeDefined();
      fixture.destroy();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
