import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';

import { SolarisSliderComponent } from '../component/slider.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

function configure(): void {
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection(), ...provideSolarisTesting()],
  });
}

function thumbOf(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector('[role="slider"]') as HTMLElement;
}

function trackOf(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector(
    '.solaris-slider__track',
  ) as HTMLElement;
}

function sliderOf(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector('solaris-slider') as HTMLElement;
}

function mockTrackRect(track: HTMLElement, rect: Partial<DOMRect>): void {
  vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
    width: 200,
    height: 20,
    top: 0,
    left: 0,
    right: 200,
    bottom: 200,
    x: 0,
    y: 0,
    ...rect,
  } as DOMRect);
}

function mockThumbRect(thumb: HTMLElement, rect: Partial<DOMRect>): void {
  vi.spyOn(thumb, 'getBoundingClientRect').mockReturnValue({
    width: 20,
    height: 20,
    top: 0,
    left: 0,
    right: 20,
    bottom: 20,
    x: 0,
    y: 0,
    ...rect,
  } as DOMRect);
}

function pressKey(thumb: HTMLElement, key: string): void {
  thumb.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

@Component({
  selector: 'solaris-slider-appearance-default',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider ariaLabel="Volume" [value]="50" />`,
})
class AppearanceDefaultHost {}

@Component({
  selector: 'solaris-slider-appearance-surface',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
    ariaLabel="Volume"
    appearance="surface"
    [value]="50"
  />`,
})
class AppearanceSurfaceHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-min',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
    ariaLabel="Volume"
    appearance="surface"
    [value]="0"
  />`,
})
class AppearanceSurfaceMinHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-max',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
    ariaLabel="Volume"
    appearance="surface"
    [value]="100"
  />`,
})
class AppearanceSurfaceMaxHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-sizes',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider ariaLabel="S" appearance="surface" size="sm" />
    <solaris-slider ariaLabel="M" appearance="surface" size="md" />
    <solaris-slider ariaLabel="L" appearance="surface" size="lg" />`,
})
class AppearanceSurfaceSizesHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-vertical',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
    ariaLabel="Balance"
    appearance="surface"
    orientation="vertical"
    [value]="50"
  />`,
})
class AppearanceSurfaceVerticalHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-pointer',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
    ariaLabel="Volume"
    appearance="surface"
    [value]="50"
  />`,
})
class AppearanceSurfacePointerHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-pointer-vertical',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
    ariaLabel="Balance"
    appearance="surface"
    orientation="vertical"
    [value]="50"
  />`,
})
class AppearanceSurfacePointerVerticalHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-decimal',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
    ariaLabel="Volume"
    appearance="surface"
    [step]="0.1"
    [value]="50"
  />`,
})
class AppearanceSurfaceDecimalHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-log',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
    ariaLabel="Frequency"
    appearance="surface"
    [min]="1"
    [max]="1000"
    [scale]="{ kind: 'log', base: 10 }"
    [value]="10"
  />`,
})
class AppearanceSurfaceLogHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-zones',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
    ariaLabel="Risk"
    appearance="surface"
    color="primary"
    [value]="70"
    [zones]="[
      { from: 0, to: 33, color: 'success' },
      { from: 33, to: 66, color: 'warning' },
      { from: 66, to: 100, color: 'danger' },
    ]"
  />`,
})
class AppearanceSurfaceZonesHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-ticks',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
    ariaLabel="Brightness"
    appearance="surface"
    valueDisplay="tooltip"
    [showTicks]="true"
    [tickStep]="25"
    [value]="50"
  />`,
})
class AppearanceSurfaceTicksHost {}

@Component({
  selector: 'solaris-slider-appearance-surface-states',
  standalone: true,
  imports: [SolarisSliderComponent],
  template: `<solaris-slider
      ariaLabel="D"
      appearance="surface"
      [disabled]="true"
    />
    <solaris-slider ariaLabel="R" appearance="surface" [readonly]="true" />
    <solaris-slider ariaLabel="I" appearance="surface" [invalid]="true" />`,
})
class AppearanceSurfaceStatesHost {}

describe('SolarisSliderComponent appearance', () => {
  it('preserves the default appearance when the input is omitted', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceDefaultHost);
    fixture.detectChanges();
    expect(sliderOf(fixture).getAttribute('data-appearance')).toBe('default');
    expect(thumbOf(fixture).style.left).toBe('50%');
    expect(
      sliderOf(fixture).querySelector('.solaris-slider__fill'),
    ).not.toBeNull();
  });

  it('reflects the surface appearance on the host', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceSurfaceHost);
    fixture.detectChanges();
    expect(sliderOf(fixture).getAttribute('data-appearance')).toBe('surface');
  });

  it('positions every size on the inner travel without jumps', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceSurfaceSizesHost);
    fixture.detectChanges();
    const thumbs = Array.from(
      fixture.nativeElement.querySelectorAll('[role="slider"]'),
    ) as HTMLElement[];
    expect(thumbs).toHaveLength(3);
    for (const thumb of thumbs) {
      expect(thumb.style.left).toContain('calc(');
      expect(thumb.style.left).toContain('var(--solaris-slider-surface-inset)');
      expect(thumb.style.left).toContain('* 0.5)');
    }
  });

  it('keeps the thumb contained at min and max', () => {
    configure();
    const minFixture = TestBed.createComponent(AppearanceSurfaceMinHost);
    minFixture.detectChanges();
    expect(thumbOf(minFixture).style.left).toContain('* 0)');

    const maxFixture = TestBed.createComponent(AppearanceSurfaceMaxHost);
    maxFixture.detectChanges();
    expect(thumbOf(maxFixture).style.left).toContain('* 1)');
  });

  it('maps surface pointer coordinates without a grab jump', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceSurfacePointerHost);
    fixture.detectChanges();
    const track = trackOf(fixture);
    mockTrackRect(track, { width: 200, left: 0, right: 200 });
    mockThumbRect(thumbOf(fixture), { width: 20, height: 20 });

    track.dispatchEvent(
      new MouseEvent('pointerdown', {
        clientX: 100,
        button: 0,
        bubbles: true,
      }),
    );
    fixture.detectChanges();
    expect(thumbOf(fixture).getAttribute('aria-valuenow')).toBe('50');

    track.dispatchEvent(
      new MouseEvent('pointerup', { clientX: 100, bubbles: true }),
    );
    fixture.detectChanges();
  });

  it('maps the surface travel endpoints to min and max', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceSurfacePointerHost);
    fixture.detectChanges();
    const track = trackOf(fixture);
    mockTrackRect(track, { width: 200, left: 0, right: 200 });
    mockThumbRect(thumbOf(fixture), { width: 20, height: 20 });

    track.dispatchEvent(
      new MouseEvent('pointerdown', {
        clientX: 12,
        button: 0,
        bubbles: true,
      }),
    );
    fixture.detectChanges();
    expect(thumbOf(fixture).getAttribute('aria-valuenow')).toBe('0');

    track.dispatchEvent(
      new MouseEvent('pointerdown', {
        clientX: 188,
        button: 0,
        bubbles: true,
      }),
    );
    fixture.detectChanges();
    expect(thumbOf(fixture).getAttribute('aria-valuenow')).toBe('100');
  });

  it('maps vertical surface pointer position from the bottom edge', () => {
    configure();
    const fixture = TestBed.createComponent(
      AppearanceSurfacePointerVerticalHost,
    );
    fixture.detectChanges();
    const track = trackOf(fixture);
    mockTrackRect(track, { height: 200, top: 0, bottom: 200 });
    mockThumbRect(thumbOf(fixture), { width: 20, height: 20 });

    track.dispatchEvent(
      new MouseEvent('pointerdown', {
        clientY: 100,
        button: 0,
        bubbles: true,
      }),
    );
    fixture.detectChanges();
    expect(thumbOf(fixture).getAttribute('aria-valuenow')).toBe('50');
    expect(thumbOf(fixture).style.bottom).toContain('calc(');
  });

  it('keeps keyboard support on surface', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceSurfaceDecimalHost);
    fixture.detectChanges();
    pressKey(thumbOf(fixture), 'ArrowRight');
    fixture.detectChanges();
    expect(thumbOf(fixture).getAttribute('aria-valuenow')).toBe('50.1');
    pressKey(thumbOf(fixture), 'Home');
    fixture.detectChanges();
    expect(thumbOf(fixture).getAttribute('aria-valuenow')).toBe('0');
  });

  it('maps surface pointer position through a log scale', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceSurfaceLogHost);
    fixture.detectChanges();
    const track = trackOf(fixture);
    mockTrackRect(track, { width: 200, left: 0, right: 200 });
    mockThumbRect(thumbOf(fixture), { width: 20, height: 20 });

    track.dispatchEvent(
      new MouseEvent('pointerdown', {
        clientX: 100,
        button: 0,
        bubbles: true,
      }),
    );
    fixture.detectChanges();
    expect(thumbOf(fixture).getAttribute('aria-valuenow')).toBe('32');
  });

  it('resolves zones to the thumb color on surface', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceSurfaceZonesHost);
    fixture.detectChanges();
    expect(sliderOf(fixture).getAttribute('data-color')).toBe('danger');
  });

  it('renders tooltip and ticks on the surface travel', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceSurfaceTicksHost);
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.solaris-slider__tooltip'),
    ).not.toBeNull();
    const ticks = Array.from(
      fixture.nativeElement.querySelectorAll('.solaris-slider__tick'),
    ) as HTMLElement[];
    expect(ticks.length).toBe(5);
    for (const tick of ticks) {
      expect(tick.style.left).toContain('calc(');
    }
  });

  it('preserves disabled, readonly, and invalid on surface', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceSurfaceStatesHost);
    fixture.detectChanges();
    const sliders = Array.from(
      fixture.nativeElement.querySelectorAll('solaris-slider'),
    ) as HTMLElement[];
    expect(sliders).toHaveLength(3);
    expect(sliders[0].hasAttribute('data-disabled')).toBe(true);
    expect(sliders[1].hasAttribute('data-readonly')).toBe(true);
    expect(sliders[2].hasAttribute('data-invalid')).toBe(true);
    expect(sliders[0].getAttribute('data-appearance')).toBe('surface');
  });

  it('keeps the release marker behavior on surface', () => {
    configure();
    const fixture = TestBed.createComponent(AppearanceSurfacePointerHost);
    fixture.detectChanges();
    const track = trackOf(fixture);
    mockTrackRect(track, { width: 200, left: 0, right: 200 });
    mockThumbRect(thumbOf(fixture), { width: 20, height: 20 });

    track.dispatchEvent(
      new MouseEvent('pointerdown', {
        clientX: 100,
        button: 0,
        bubbles: true,
      }),
    );
    fixture.detectChanges();
    track.dispatchEvent(
      new MouseEvent('pointerup', { clientX: 100, bubbles: true }),
    );
    fixture.detectChanges();
    expect(thumbOf(fixture).hasAttribute('data-released')).toBe(true);
    thumbOf(fixture).dispatchEvent(new Event('animationend'));
    fixture.detectChanges();
    expect(thumbOf(fixture).hasAttribute('data-released')).toBe(false);
  });
});
