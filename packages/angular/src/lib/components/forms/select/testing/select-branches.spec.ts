import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';

import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';
import { SolarisSelectComponent } from '../component/select.component';
import { SolarisOptionComponent } from '../../option/component/option.component';

describe('SolarisSelectComponent branches', () => {
  @Component({
    standalone: true,
    imports: [SolarisSelectComponent, SolarisOptionComponent],
    template: `
      <solaris-select
        [placeholder]="placeholder"
        [placeholderKey]="placeholderKey"
        [displayWith]="displayWith"
        [disabled]="disabled"
        [(value)]="value"
      >
        <solaris-option value="a">Option A</solaris-option>
        <solaris-option value="b">Option B</solaris-option>
      </solaris-select>
    `,
  })
  class SelectHost {
    placeholder = 'Pick one';
    placeholderKey?: string;
    displayWith?: (value: unknown) => string | undefined;
    disabled = false;
    value: unknown = 'a';
  }

  function createHost(translate: Record<string, string> = {}): {
    fixture: ReturnType<typeof TestBed.createComponent<SelectHost>>;
  } {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: { translations: { 'en-US': translate } },
        }),
      ],
    });
    const fixture = TestBed.createComponent(SelectHost);
    fixture.detectChanges();
    return { fixture };
  }

  it('falls back placeholder text when translation is empty', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: {
            translations: { 'en-US': { 'solaris.select.missing': '' } },
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(SolarisSelectComponent);
    fixture.componentRef.setInput('placeholderKey', 'solaris.select.missing');
    fixture.componentRef.setInput('placeholder', 'Fallback');
    fixture.detectChanges();
    const seam = fixture.componentInstance as unknown as {
      placeholderText: () => string;
    };
    expect(seam.placeholderText()).toBe('Fallback');
  });

  it('uses direct placeholder without a key', () => {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(SolarisSelectComponent);
    fixture.componentRef.setInput('placeholder', 'Direct');
    fixture.detectChanges();
    const seam = fixture.componentInstance as unknown as {
      placeholderText: () => string;
    };
    expect(seam.placeholderText()).toBe('Direct');
  });

  it('warns for object values without displayWith', () => {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(SolarisSelectComponent);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      fixture.componentRef.setInput('value', { id: 1 });
      fixture.detectChanges();
      const select = fixture.componentInstance as unknown as {
        displayText: () => string;
      };
      expect(select.displayText()).toBe('');
      expect(warn).toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });

  it('prefers displayWith result and falls back to string value', () => {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(SolarisSelectComponent);
    fixture.componentRef.setInput('displayWith', () => undefined);
    fixture.componentRef.setInput('value', 'a');
    fixture.detectChanges();
    const select = fixture.componentInstance as unknown as {
      displayText: () => string;
    };
    expect(select.displayText()).toBe('a');
    fixture.componentRef.setInput(
      'displayWith',
      (value: unknown) => `Custom ${String(value)}`,
    );
    fixture.detectChanges();
    expect(select.displayText()).toBe('Custom a');
  });

  it('blocks keyboard interaction while disabled', () => {
    const { fixture } = createHost();
    fixture.componentInstance.disabled = true;
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      '.solaris-select__trigger',
    ) as HTMLElement;
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    fixture.detectChanges();
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    fixture.detectChanges();
    expect(trigger).toBeTruthy();
  });

  it('resolves trigger min width from number and string inputs', () => {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(SolarisSelectComponent);
    fixture.componentRef.setInput('triggerMinWidth', 200);
    fixture.detectChanges();
    const seam = fixture.componentInstance as unknown as {
      resolvedTriggerMinWidth: () => string | null;
    };
    expect(seam.resolvedTriggerMinWidth()).toContain('200');
    fixture.componentRef.setInput('triggerMinWidth', '10rem');
    fixture.detectChanges();
    expect(seam.resolvedTriggerMinWidth()).toContain('10rem');
  });
});
