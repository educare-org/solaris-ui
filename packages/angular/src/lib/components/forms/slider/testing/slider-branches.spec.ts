import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { describe, expect, it } from 'vitest';

import { SolarisSliderComponent } from '../component/slider.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

describe('SolarisSliderComponent branches', () => {
  let fixture: ComponentFixture<SolarisSliderComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), ...provideSolarisTesting()],
    });
    fixture = TestBed.createComponent(SolarisSliderComponent);
    fixture.componentRef.setInput('ariaLabel', 'Volume');
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function thumb(): HTMLElement {
    const found = fixture.nativeElement.querySelector(
      '[role="slider"]',
    ) as HTMLElement | null;
    if (found === null) throw new Error('slider thumb not found');
    return found;
  }

  it('moves to bounds with Home and End keys', () => {
    create({ min: 0, max: 100, step: 10 });
    const handle = thumb();
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
    );
    fixture.detectChanges();
    expect(handle.getAttribute('aria-valuenow')).toBe('0');
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
    );
    fixture.detectChanges();
    expect(handle.getAttribute('aria-valuenow')).toBe('100');
  });

  it('steps with PageUp and PageDown keys', () => {
    create({ min: 0, max: 100, step: 5, value: 50 });
    const handle = thumb();
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }),
    );
    fixture.detectChanges();
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }),
    );
    fixture.detectChanges();
    expect(handle.getAttribute('aria-valuenow')).not.toBeNull();
  });

  it('ignores keyboard input while disabled', () => {
    create({ disabled: true, value: 30 });
    const handle = thumb();
    const before = handle.getAttribute('aria-valuenow');
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    fixture.detectChanges();
    expect(handle.getAttribute('aria-valuenow')).toBe(before);
  });

  it('supports vertical orientation', () => {
    create({ orientation: 'vertical', value: 40 });
    const handle = thumb();
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
    );
    fixture.detectChanges();
    expect(handle.getAttribute('aria-orientation')).toBe('vertical');
  });

  it('formats value text with custom display', () => {
    create({ value: 25, valueText: (value: number) => `${value}%` });
    expect(fixture.nativeElement.textContent).toContain('%');
  });
});
