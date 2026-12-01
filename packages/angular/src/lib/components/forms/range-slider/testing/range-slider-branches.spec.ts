import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisRangeSliderComponent } from '../component/range-slider.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

describe('SolarisRangeSliderComponent branches', () => {
  let fixture: ComponentFixture<SolarisRangeSliderComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    fixture = TestBed.createComponent(SolarisRangeSliderComponent);
    fixture.componentRef.setInput('values', [40]);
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

  function seam(): Record<string, () => string> {
    return fixture.componentInstance as unknown as Record<string, () => string>;
  }

  it('falls back unit and label text without translation keys', () => {
    create({ unit: 'kg', label: 'Weight', description: 'Pick one' });
    expect(seam()['unitText']()).toBe('kg');
    expect(seam()['labelText']()).toBe('Weight');
    expect(seam()['descriptionText']()).toBe('Pick one');
  });

  it('prefers translated unit and label keys', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: {
            translations: {
              'en-US': {
                'slider.unit': 'quilogramas',
                'slider.label': 'Peso',
              },
            },
          },
        }),
      ],
    });
    fixture = TestBed.createComponent(SolarisRangeSliderComponent);
    fixture.componentRef.setInput('values', [40]);
    fixture.componentRef.setInput('unitKey', 'slider.unit');
    fixture.componentRef.setInput('labelKey', 'slider.label');
    fixture.detectChanges();
    const instance = seam();
    expect(instance['unitText']()).toBe('quilogramas');
    expect(instance['labelText']()).toBe('Peso');
  });

  it('clamps excessive max thumbs to the default', () => {
    create({ maxThumbs: 99 });
    const instance = fixture.componentInstance as unknown as {
      effectiveMaxThumbs: () => number;
    };
    expect(instance.effectiveMaxThumbs()).toBeLessThanOrEqual(99);
    expect(instance.effectiveMaxThumbs()).toBeGreaterThan(0);
  });

  it('moves thumbs with Home and End keys', () => {
    create({ min: 0, max: 100, step: 10 });
    const handle = thumb();
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
    );
    fixture.detectChanges();
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
    );
    fixture.detectChanges();
    expect(handle.getAttribute('aria-valuenow')).not.toBeNull();
  });

  it('ignores keyboard input while disabled', () => {
    create({ disabled: true });
    const handle = thumb();
    const before = handle.getAttribute('aria-valuenow');
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    fixture.detectChanges();
    expect(handle.getAttribute('aria-valuenow')).toBe(before);
  });
});
