import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Component, type WritableSignal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';
import { SolarisSelectComponent } from '../component/select.component';
import { SolarisOptionComponent } from '../../option/component/option.component';

type AdversarialSeam = {
  panelOpen: WritableSignal<boolean>;
  internalValue: WritableSignal<unknown>;
  searchQuery: WritableSignal<string>;
  canClear: () => boolean;
  onPanelOpened: () => void;
  onPanelClosed: () => void;
  selectOption: (option: SolarisOptionComponent) => void;
  onSearchKeydown: (event: KeyboardEvent) => void;
  writeValue: (value: unknown) => void;
  clearValue: () => void;
  options: () => readonly SolarisOptionComponent[];
};

type OutputSink = {
  subscribe: (fn: (value: unknown) => void) => unknown;
};

function outputsOf(select: AdversarialSeam): Record<string, OutputSink> {
  return select as unknown as Record<string, OutputSink>;
}

function getSelect(fixture: ComponentFixture<unknown>): AdversarialSeam {
  return fixture.debugElement.query(By.css('solaris-select'))
    .componentInstance as unknown as AdversarialSeam;
}

function testTranslations(): Record<string, string> {
  return {
    'solaris.select.search.placeholder': 'Search...',
    'solaris.select.loading': 'Loading...',
    'solaris.select.empty': 'No options available',
    'solaris.select.noResults': 'No results found',
    'solaris.select.clear': 'Clear selection',
  };
}

describe('SolarisSelectComponent adversarial', () => {
  describe('rapid open/close toggles', () => {
    @Component({
      standalone: true,
      imports: [SolarisSelectComponent, SolarisOptionComponent],
      template: `
        <solaris-select>
          <solaris-option value="a">Option A</solaris-option>
          <solaris-option value="b">Option B</solaris-option>
        </solaris-select>
      `,
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': testTranslations() } },
        }),
      ],
    })
    class ToggleHost {}

    it('emits exactly one event set per cycle and ends in a consistent state', () => {
      TestBed.configureTestingModule({});
      const fixture = TestBed.createComponent(ToggleHost);
      fixture.detectChanges();
      const select = getSelect(fixture);
      const out = outputsOf(select);
      let opened = 0;
      let closed = 0;
      const openChanges: unknown[] = [];
      out['opened'].subscribe(() => opened++);
      out['closed'].subscribe(() => closed++);
      out['openChange'].subscribe((v) => openChanges.push(v));

      select.onPanelOpened();
      select.onPanelClosed();
      select.onPanelOpened();

      expect(opened).toBe(2);
      expect(closed).toBe(1);
      expect(openChanges).toEqual([true, false, true]);
      expect(select.panelOpen()).toBe(true);
    });
  });

  describe('escape during search', () => {
    @Component({
      standalone: true,
      imports: [SolarisSelectComponent, SolarisOptionComponent],
      template: `
        <solaris-select [searchable]="true">
          <solaris-option value="a">Alpha</solaris-option>
          <solaris-option value="b">Bravo</solaris-option>
        </solaris-select>
      `,
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': testTranslations() } },
        }),
      ],
    })
    class SearchHost {}

    it('clears the query first and keeps the panel open', () => {
      TestBed.configureTestingModule({});
      const fixture = TestBed.createComponent(SearchHost);
      fixture.detectChanges();
      const select = getSelect(fixture);
      const out = outputsOf(select);
      let closed = 0;
      out['closed'].subscribe(() => closed++);

      select.onPanelOpened();
      select.searchQuery.set('alp');
      select.onSearchKeydown(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(select.searchQuery()).toBe('');
      expect(select.panelOpen()).toBe(true);
      expect(closed).toBe(0);
    });
  });

  describe('form reset and writeValue boundaries', () => {
    @Component({
      standalone: true,
      imports: [
        SolarisSelectComponent,
        SolarisOptionComponent,
        ReactiveFormsModule,
      ],
      template: `
        <solaris-select [formControl]="control">
          <solaris-option value="a">Option A</solaris-option>
          <solaris-option value="b">Option B</solaris-option>
        </solaris-select>
      `,
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': testTranslations() } },
        }),
      ],
    })
    class ResetHost {
      readonly control = new FormControl('b');
    }

    it('resets to null through the form control', () => {
      TestBed.configureTestingModule({});
      const fixture = TestBed.createComponent(ResetHost);
      fixture.detectChanges();
      const select = getSelect(fixture);
      expect(select.internalValue()).toBe('b');

      fixture.componentInstance.control.reset();
      fixture.detectChanges();

      expect(select.internalValue()).toBeNull();
      expect(select.canClear()).toBe(false);
    });

    it('accepts writeValue(undefined) without throwing and reports empty', () => {
      TestBed.configureTestingModule({});
      const fixture = TestBed.createComponent(ResetHost);
      fixture.detectChanges();
      const select = getSelect(fixture);

      expect(() => select.writeValue(undefined)).not.toThrow();
      expect(select.canClear()).toBe(false);
    });
  });

  describe('emission counting', () => {
    @Component({
      standalone: true,
      imports: [SolarisSelectComponent, SolarisOptionComponent],
      template: `
        <solaris-select>
          <solaris-option value="a">Option A</solaris-option>
          <solaris-option value="b">Option B</solaris-option>
        </solaris-select>
      `,
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': testTranslations() } },
        }),
      ],
    })
    class CountingHost {}

    it('emits exactly once per explicit selection', () => {
      TestBed.configureTestingModule({});
      const fixture = TestBed.createComponent(CountingHost);
      fixture.detectChanges();
      const select = getSelect(fixture);
      const out = outputsOf(select);
      let valueChanges = 0;
      out['valueChange'].subscribe(() => valueChanges++);

      const first = select.options()[0];
      select.selectOption(first);
      select.selectOption(first);

      expect(select.internalValue()).toBe('a');
      expect(valueChanges).toBe(2);
    });

    it('emits cleared once per explicit clear', () => {
      TestBed.configureTestingModule({});
      const fixture = TestBed.createComponent(CountingHost);
      fixture.detectChanges();
      const select = getSelect(fixture);
      const out = outputsOf(select);
      let cleared = 0;
      out['cleared'].subscribe(() => cleared++);

      select.writeValue('a');
      select.clearValue();
      select.clearValue();

      expect(select.internalValue()).toBeNull();
      expect(cleared).toBe(2);
    });
  });

  describe('duplicate option values', () => {
    @Component({
      standalone: true,
      imports: [SolarisSelectComponent, SolarisOptionComponent],
      template: `
        <solaris-select>
          <solaris-option value="a">First A</solaris-option>
          <solaris-option value="a">Second A</solaris-option>
        </solaris-select>
      `,
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': testTranslations() } },
        }),
      ],
    })
    class DuplicateHost {}

    it('resolves a duplicated value without crashing', () => {
      TestBed.configureTestingModule({});
      const fixture = TestBed.createComponent(DuplicateHost);
      fixture.detectChanges();
      const select = getSelect(fixture);

      expect(() => select.selectOption(select.options()[0])).not.toThrow();
      expect(select.internalValue()).toBe('a');
    });
  });

  describe('lifecycle under open panel', () => {
    @Component({
      standalone: true,
      imports: [SolarisSelectComponent, SolarisOptionComponent],
      template: `
        <solaris-select>
          <solaris-option value="a">Option A</solaris-option>
        </solaris-select>
      `,
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': testTranslations() } },
        }),
      ],
    })
    class LifecycleHost {}

    it('destroys cleanly while the panel is open', () => {
      TestBed.configureTestingModule({});
      const fixture = TestBed.createComponent(LifecycleHost);
      fixture.detectChanges();
      getSelect(fixture).onPanelOpened();

      expect(() => fixture.destroy()).not.toThrow();
    });

    it('syncs writeValue while the panel is open', () => {
      TestBed.configureTestingModule({});
      const fixture = TestBed.createComponent(LifecycleHost);
      fixture.detectChanges();
      const select = getSelect(fixture);

      select.onPanelOpened();
      select.writeValue('a');
      fixture.detectChanges();

      expect(select.internalValue()).toBe('a');
      expect(select.panelOpen()).toBe(true);
    });
  });
});
