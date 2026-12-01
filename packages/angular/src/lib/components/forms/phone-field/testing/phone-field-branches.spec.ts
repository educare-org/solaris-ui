import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisPhoneFieldComponent } from '../component/phone-field.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

describe('SolarisPhoneFieldComponent branches', () => {
  let fixture: ComponentFixture<SolarisPhoneFieldComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    fixture = TestBed.createComponent(SolarisPhoneFieldComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function seam(): Record<string, () => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      () => unknown
    >;
  }

  it('filters preferred countries to available codes', () => {
    create({ preferredCountries: ['XX', 'BR'] });
    const preferred = seam()['preferredCountryCodes']() as string[];
    expect(preferred).not.toContain('XX');
    expect(preferred).toContain('BR');
  });

  it('falls back to US with an empty country list', () => {
    create({ countryList: ['XX'] });
    expect(seam()['effectiveCountry']()).toBe('US');
    expect(seam()['selectedFlag']()).toBe('');
  });

  it('resolves flags for real countries', () => {
    create({ defaultCountry: 'BR' });
    expect(String(seam()['selectedFlag']()).length).toBeGreaterThan(0);
  });

  it('disables clearing while disabled', () => {
    create({ disabled: true });
    const instance = fixture.componentInstance as unknown as {
      writeValue: (v: string) => void;
      canClear: () => boolean;
    };
    instance.writeValue('11999998888');
    fixture.detectChanges();
    expect(instance.canClear()).toBe(false);
  });

  it('clears values through the suffix action', () => {
    create({ clearable: true });
    const instance = fixture.componentInstance as unknown as {
      writeValue: (v: string) => void;
      canClear: () => boolean;
      clearValue: () => void;
      internalValue: () => string;
    };
    instance.writeValue('11999998888');
    fixture.detectChanges();
    expect(instance.canClear()).toBe(true);
    instance.clearValue();
    fixture.detectChanges();
    expect(instance.internalValue()).toBe('');
  });
});
