import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { SolarisRangeSliderComponent } from '../component/range-slider.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

function getTestTranslations() {
  return {
    'slider.unit': 'kg',
    'slider.label': 'Weight',
    'slider.description': 'Pick a weight',
    'slider.aria': 'Weight slider',
  };
}

function configure(): void {
  TestBed.configureTestingModule({
    providers: [
      provideSolarisTesting({
        translate: { translations: { 'en-US': getTestTranslations() } },
      }),
    ],
  });
}

function thumbsOf(fixture: ComponentFixture<unknown>): HTMLElement[] {
  return Array.from(
    fixture.nativeElement.querySelectorAll('[role="slider"]'),
  ) as HTMLElement[];
}

function pressKey(thumb: HTMLElement, key: string): void {
  thumb.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

function pointer(
  type: string,
  target: EventTarget | null,
  extra: Record<string, unknown> = {},
): void {
  (target as HTMLElement | null)?.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      button: 0,
      pointerId: 9,
      clientX: 50,
      ...extra,
    }),
  );
}

@Component({
  selector: 'solaris-range-test-keys',
  standalone: true,
  imports: [SolarisRangeSliderComponent],
  template: `<solaris-range-slider
    ariaLabel="Price"
    [values]="[40]"
    [pageStep]="10"
  />`,
})
class KeysHost {}

@Component({
  selector: 'solaris-range-test-l10n',
  standalone: true,
  imports: [SolarisRangeSliderComponent],
  template: `<solaris-range-slider
    ariaLabel="Price"
    [values]="[40]"
    unitKey="slider.unit"
    labelKey="slider.label"
    descriptionKey="slider.description"
    ariaLabelKey="slider.aria"
    [showTicks]="true"
    [tickValues]="[0, 50, 100]"
    [zones]="[{ from: 0, to: 50, color: 'info' }]"
  />`,
})
class LabelsHost {}

@Component({
  selector: 'solaris-range-test-locked',
  standalone: true,
  imports: [SolarisRangeSliderComponent],
  template: `<solaris-range-slider
    ariaLabel="Locked"
    [values]="[40]"
    [readonly]="true"
  />`,
})
class ReadonlyHost {}

describe('SolarisRangeSliderComponent inputs and pointers', () => {
  it('steps pages and ignores other keys', () => {
    configure();
    const fixture = TestBed.createComponent(KeysHost);
    fixture.detectChanges();
    const thumb = thumbsOf(fixture)[0];
    pressKey(thumb, 'PageUp');
    fixture.detectChanges();
    expect(thumb.getAttribute('aria-valuenow')).toBe('50');
    pressKey(thumb, 'PageDown');
    fixture.detectChanges();
    expect(thumb.getAttribute('aria-valuenow')).toBe('40');
    pressKey(thumb, 'Enter');
    fixture.detectChanges();
    expect(thumb.getAttribute('aria-valuenow')).toBe('40');
  });

  it('resolves translated labels and renders ticks and zones', () => {
    configure();
    const fixture = TestBed.createComponent(LabelsHost);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const thumbLabels = Array.from(
      element.querySelectorAll('[role="slider"]'),
    ).map((thumb) => thumb.getAttribute('aria-label') ?? '');
    expect(thumbLabels.some((label) => label.includes('Weight'))).toBe(true);
    expect(element.textContent).toContain('kg');
    expect(
      element.querySelectorAll('.solaris-range-slider__tick').length,
    ).toBeGreaterThan(0);
    expect(
      element.querySelector('.solaris-range-slider__zone-fade'),
    ).not.toBeNull();
  });

  it('ignores pointer drags without an active thumb', () => {
    configure();
    const fixture = TestBed.createComponent(KeysHost);
    fixture.detectChanges();
    const track = fixture.nativeElement.querySelector(
      '.solaris-range-slider__track',
    ) as HTMLElement;
    pointer('pointermove', track);
    pointer('pointerup', track);
    const instance = fixture.debugElement.query(By.css('solaris-range-slider'))
      .componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    instance['onTrackPointerCancel']();
    instance['onThumbAnimationEnd'](0);
    fixture.detectChanges();
    expect(thumbsOf(fixture)[0].getAttribute('aria-valuenow')).toBe('40');
  });

  it('blocks pointer interaction when readonly', () => {
    configure();
    const fixture = TestBed.createComponent(ReadonlyHost);
    fixture.detectChanges();
    const track = fixture.nativeElement.querySelector(
      '.solaris-range-slider__track',
    ) as HTMLElement;
    vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
      width: 200,
      height: 20,
      top: 0,
      left: 0,
      right: 200,
      bottom: 20,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    pointer('pointerdown', track);
    fixture.detectChanges();
    expect(thumbsOf(fixture)[0].getAttribute('aria-valuenow')).toBe('40');
  });
});
