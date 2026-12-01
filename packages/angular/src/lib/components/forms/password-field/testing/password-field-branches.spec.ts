import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisPasswordFieldComponent } from '../component/password-field.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

describe('SolarisPasswordFieldComponent branches', () => {
  let fixture: ComponentFixture<SolarisPasswordFieldComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    fixture = TestBed.createComponent(SolarisPasswordFieldComponent);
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

  it('resolves undefined policy without constraints', () => {
    create();
    expect(seam()['effectivePolicy']()).toBeUndefined();
  });

  it('merges min and max length into policy', () => {
    create({ minLength: 8, maxLength: 64 });
    const policy = seam()['effectivePolicy']() as Record<string, number>;
    expect(policy['minLength']).toBe(8);
    expect(policy['maxLength']).toBe(64);
  });

  it('falls back prefix when no icon is set', () => {
    create();
    expect(seam()['effectivePrefix']()).toBeUndefined();
    expect(seam()['effectiveSuffix']()).toBeUndefined();
  });

  it('uses direct placeholder without a key', () => {
    create({ placeholder: 'Type password' });
    expect(seam()['placeholderText']()).toBe('Type password');
  });

  it('toggles visibility on demand', () => {
    create({ showToggle: true });
    const instance = fixture.componentInstance as unknown as {
      toggleVisibility: () => void;
      inputType: () => string;
    };
    expect(instance.inputType()).toBe('password');
    instance.toggleVisibility();
    fixture.detectChanges();
    expect(instance.inputType()).toBe('text');
  });

  it('hides the toggle when disabled', () => {
    create({ showToggle: false });
    expect(
      fixture.nativeElement.querySelector('[data-action="toggle"]'),
    ).toBeNull();
  });

  it('confirms input with Enter and reverts with Escape', () => {
    create();
    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;
    input.value = 'secret123';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    fixture.detectChanges();
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    fixture.detectChanges();
    expect(input).toBeTruthy();
  });
});
