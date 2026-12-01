import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisSwitchComponent } from '../component/switch.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

describe('SolarisSwitchComponent branches', () => {
  let fixture: ComponentFixture<SolarisSwitchComponent>;

  function seam(
    inputs: Record<string, unknown> = {},
  ): Record<string, (...args: unknown[]) => unknown> {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    fixture = TestBed.createComponent(SolarisSwitchComponent);
    fixture.componentRef.setInput('ariaLabel', 'Power');
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  it('resolves direct labels', () => {
    expect(String(seam({ label: 'Power' })['labelText']() ?? '')).toBe('Power');
  });

  it('resolves key labels with fallback', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: { translations: { 'en-US': { 'switch.on': 'On' } } },
        }),
      ],
    });
    fixture = TestBed.createComponent(SolarisSwitchComponent);
    fixture.componentRef.setInput('ariaLabel', 'Power');
    fixture.componentRef.setInput('labelKey', 'switch.on');
    fixture.detectChanges();
    const instance = fixture.componentInstance as unknown as Record<
      string,
      () => unknown
    >;
    expect(String(instance['labelText']() ?? '')).toBe('On');
  });

  it('toggles checked state on activation', () => {
    seam({ checked: false });
    const box = fixture.nativeElement.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    box.checked = true;
    box.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(
      fixture.nativeElement
        .querySelector('[aria-checked]')
        ?.getAttribute('aria-checked'),
    ).toBe('true');
  });

  it('ignores toggle while disabled', () => {
    seam({ checked: false, disabled: true });
    const box = fixture.nativeElement.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    box.checked = true;
    box.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(
      fixture.nativeElement
        .querySelector('[aria-checked]')
        ?.getAttribute('aria-checked'),
    ).toBe('false');
  });
});
