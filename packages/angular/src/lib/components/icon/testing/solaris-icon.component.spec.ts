import { TestBed, type ComponentFixture } from '@angular/core/testing';

import { SolarisIconComponent } from '../component/solaris-icon.component';
import { provideSolaris } from '../../../providers/provide-solaris';
import { provideSolarisIconConsumption } from '../../../services/icon/provider/provide-solaris-icon-consumption';
import { provideSolarisIconSet } from '../../../services/icon/provider/provide-solaris-icon-set';
import type { SolarisIconRenderConcept } from '../../../services/icon/model/solaris-icon-render.types';
describe('SolarisIconComponent', () => {
  let fixture: ComponentFixture<SolarisIconComponent>;

  const configureTesting = () => {
    TestBed.configureTestingModule({
      providers: [provideSolaris()],
    });

    fixture = TestBed.createComponent(SolarisIconComponent);
  };

  it('should render a registered icon', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');

    const path = fixture.nativeElement.querySelector('path');
    expect(path).toBeTruthy();
    expect(path.getAttribute('d')).toBeTruthy();
  });

  it('should not render anything for an unregistered icon', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'nonexistent');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg).toBeFalsy();
  });

  it('should render nothing when a provisioned definition lacks artwork', () => {
    const inconsistent: SolarisIconRenderConcept = {
      name: 'broken',
      availability: {
        outline: 'dedicated',
        solid: 'absent',
        duotone: 'absent',
      },
      artworks: {},
    } as unknown as SolarisIconRenderConcept;
    TestBed.configureTestingModule({
      providers: [provideSolarisIconSet([inconsistent])],
    });
    const brokenFixture = TestBed.createComponent(SolarisIconComponent);
    brokenFixture.componentRef.setInput('name', 'broken');
    brokenFixture.detectChanges();

    expect(brokenFixture.nativeElement.querySelector('svg')).toBeNull();
  });

  it('should apply aria-hidden when decorative is true', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('decorative', true);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('role')).toBe('presentation');
  });

  it('should apply aria-label when ariaLabel is provided and not decorative', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('decorative', false);
    fixture.componentRef.setInput('ariaLabel', 'Confirm');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('aria-label')).toBe('Confirm');
    expect(svg.getAttribute('role')).toBe('img');
  });

  it('should not have aria-label when decorative is true even if ariaLabel is set', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('decorative', true);
    fixture.componentRef.setInput('ariaLabel', 'Confirm');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('aria-label')).toBeFalsy();
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('should use role img when not decorative and no ariaLabel', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('decorative', false);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-hidden')).toBeFalsy();
  });

  it('should default to decorative presentation', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('role')).toBe('presentation');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('should render SVG with stroke attributes from definition', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('fill')).toBe('none');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('stroke-width')).toBe('1.75');
    expect(svg.getAttribute('stroke-linecap')).toBe('round');
    expect(svg.getAttribute('stroke-linejoin')).toBe('round');
  });

  it('should use no stroke for icons with their own colors', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'google');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('stroke')).toBe('none');
    expect(svg.getAttribute('stroke-width')).toBe('0');
  });

  it('should render per-element fill on multicolor brand icons', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'microsoft');
    fixture.detectChanges();

    const rects = fixture.nativeElement.querySelectorAll('svg rect');
    expect(rects.length).toBe(4);
    expect(rects[0].getAttribute('fill')).toBe('#F35325');
    expect(rects[1].getAttribute('fill')).toBe('#81BC06');
    expect(rects[2].getAttribute('fill')).toBe('#05A6F0');
    expect(rects[3].getAttribute('fill')).toBe('#FFBA08');
  });

  it('should force currentColor stroke when inheritColor is true on a line icon', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('inheritColor', true);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
  });

  it('should disable inherited stroke when inheritColor is false', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('inheritColor', false);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('stroke')).toBe('none');
  });

  it('should default to outline variant', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('data-variant')).toBe('outline');
  });

  it('should apply size to host dimensions', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('size', 32);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.style.width).toBe('32px');
    expect(host.style.height).toBe('32px');
  });

  it('should override stroke width per instance', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('strokeWidth', 1);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('stroke-width')).toBe('1');
  });

  it('should resolve missing solid art to outline and flag fallback', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'bookmark');
    fixture.componentRef.setInput('variant', 'solid');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.getAttribute('data-variant')).toBe('solid');
    expect(host.getAttribute('data-effective-variant')).toBe('outline');
    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('fill')).toBe('none');
    expect(fixture.componentInstance.isFallback()).toBe(true);
    expect(fixture.nativeElement.querySelector('mask')).toBeNull();
  });

  it('should carry root paint for bare Duotone primary repaints', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'heart');
    fixture.componentRef.setInput('variant', 'duotone');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('fill')).toBe('none');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('stroke-width')).toBe('1.75');
    expect(fixture.componentInstance.isFallback()).toBe(false);

    const paths = fixture.nativeElement.querySelectorAll('svg path');
    expect(paths.length).toBe(2);
    expect(paths[0].getAttribute('fill')).toBe('currentColor');
    expect(paths[1].getAttribute('fill')).toBeFalsy();
    expect(paths[1].getAttribute('stroke')).toBeFalsy();
  });

  it('should render Duotone dim tracks through inherited stroke', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'settings');
    fixture.componentRef.setInput('variant', 'duotone');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(fixture.componentInstance.isFallback()).toBe(false);

    const track = fixture.nativeElement.querySelector(
      'svg path[opacity="0.2"]',
    );
    expect(track).toBeTruthy();
    expect(track.getAttribute('fill')).toBe('none');
    expect(track.getAttribute('stroke')).toBeFalsy();
  });

  it('should render key outline with stroke despite filled dot', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'key');
    fixture.componentRef.setInput('variant', 'outline');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(fixture.componentInstance.isFallback()).toBe(false);
  });

  it('should not apply fallback to loader, dot, slash and ellipsis', () => {
    configureTesting();
    for (const name of [
      'loader',
      'dot',
      'slash',
      'ellipsis',
      'ellipsis-vertical',
      'grip-vertical',
    ]) {
      fixture.componentRef.setInput('name', name);
      fixture.componentRef.setInput('variant', 'solid');
      fixture.detectChanges();

      expect(fixture.componentInstance.isFallback()).toBe(false);
      expect(fixture.nativeElement.querySelector('mask')).toBeNull();
    }
  });

  it('should mark effective graphic elements for absolute stroke width', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('absoluteStrokeWidth', true);
    fixture.detectChanges();

    const shaped = fixture.nativeElement.querySelector(
      'svg path[vector-effect="non-scaling-stroke"]',
    );
    expect(shaped).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector(
        'svg > g[vector-effect="non-scaling-stroke"]',
      ),
    ).toBeNull();
  });

  it('should skip absolute scaling for own-color art', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'google');
    fixture.componentRef.setInput('absoluteStrokeWidth', true);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('svg [vector-effect]'),
    ).toBeNull();
    expect(
      fixture.nativeElement.querySelector('svg path')?.getAttribute('fill'),
    ).toBe('#4285F4');
  });

  it('should render dedicated solid art with hierarchy and own viewBox', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'cancel');
    fixture.componentRef.setInput('variant', 'solid');
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(
      (fixture.nativeElement as HTMLElement).getAttribute(
        'data-effective-variant',
      ),
    ).toBe('solid');
    expect(fixture.componentInstance.isFallback()).toBe(false);
    const mask = fixture.nativeElement.querySelector('mask');
    expect(mask).toBeTruthy();
    const maskId = mask.getAttribute('id');
    expect(maskId).toContain('cancel-solid-mask');
    const painted = fixture.nativeElement.querySelector(
      'circle[mask^="url(#"]',
    );
    expect(painted?.getAttribute('mask')).toBe(`url(#${maskId})`);
  });

  it('should namespace local ids per instance', () => {
    TestBed.configureTestingModule({
      providers: [provideSolaris()],
    });
    const first = TestBed.createComponent(SolarisIconComponent);
    first.componentRef.setInput('name', 'cancel');
    first.componentRef.setInput('variant', 'solid');
    first.detectChanges();
    const second = TestBed.createComponent(SolarisIconComponent);
    second.componentRef.setInput('name', 'cancel');
    second.componentRef.setInput('variant', 'solid');
    second.detectChanges();

    const firstId = first.nativeElement
      .querySelector('mask')
      ?.getAttribute('id');
    const secondId = second.nativeElement
      .querySelector('mask')
      ?.getAttribute('id');
    expect(firstId).toBeTruthy();
    expect(secondId).toBeTruthy();
    expect(firstId).not.toBe(secondId);
    expect(
      first.nativeElement
        .querySelector('circle[mask^="url(#"]')
        ?.getAttribute('mask'),
    ).toBe(`url(#${firstId})`);
  });

  it('should preserve non-standard viewBoxes verbatim', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'contrast');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('svg').getAttribute('viewBox'),
    ).toBe('0 0 122.88 122.88');
  });

  it('should scale optical compensations proportionally to the variant base', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'search');
    fixture.componentRef.setInput('strokeWidth', 2);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('stroke-width')).toBe('2');
    const handle = Array.from<Element>(
      fixture.nativeElement.querySelectorAll('svg path'),
    ).find((path) => path.getAttribute('stroke-width') !== null);
    expect(handle?.getAttribute('stroke-width')).toBe('2.57');
  });

  it('should ignore stroke overrides without a valid variant base', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'heart');
    fixture.componentRef.setInput('variant', 'solid');
    fixture.componentRef.setInput('strokeWidth', 3);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('stroke-width')).toBe('0');
    expect(svg.getAttribute('fill')).toBe('currentColor');
    expect(fixture.componentInstance.isFallback()).toBe(false);
  });

  it('should keep brand paint untouched by stroke overrides', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'google');
    fixture.componentRef.setInput('strokeWidth', 5);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('stroke')).toBe('none');
    expect(svg.getAttribute('stroke-width')).toBe('0');
    const fills = Array.from<Element>(
      fixture.nativeElement.querySelectorAll('svg path'),
    ).map((path) => path.getAttribute('fill'));
    expect(fills).toContain('#4285F4');
  });

  it('should customize authored fill secondaries without touching primaries', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('variant', 'duotone');
    fixture.componentRef.setInput('secondaryColor', '#ff0000');
    fixture.componentRef.setInput('secondaryOpacity', 0.5);
    fixture.detectChanges();

    const layers = Array.from<Element>(
      fixture.nativeElement.querySelectorAll('svg path'),
    );
    expect(layers[0]?.getAttribute('fill')).toBe('#ff0000');
    expect(layers[0]?.getAttribute('fill-opacity')).toBe('0.5');
    expect(layers[1]?.getAttribute('fill')).toBeFalsy();
  });

  it('should customize dim secondaries through inherited stroke', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'download');
    fixture.componentRef.setInput('variant', 'duotone');
    fixture.componentRef.setInput('secondaryColor', '#00ff00');
    fixture.componentRef.setInput('secondaryOpacity', 0);
    fixture.detectChanges();

    const tray = fixture.nativeElement.querySelector('svg path[opacity="0"]');
    expect(tray).toBeTruthy();
    expect(tray?.getAttribute('stroke')).toBe('#00ff00');
    const arrow = Array.from<Element>(
      fixture.nativeElement.querySelectorAll('svg polyline'),
    );
    expect(arrow.length).toBeGreaterThan(0);
    expect(arrow[0]?.getAttribute('stroke')).toBeFalsy();
  });

  it('should ignore customization on legacy-unconfirmed art', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('secondaryColor', '#ff0000');
    fixture.componentRef.setInput('secondaryOpacity', 0.5);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(
      fixture.nativeElement.querySelector('svg path[stroke="#ff0000"]'),
    ).toBeNull();
  });

  it('should ignore unsafe secondary colors predictably', () => {
    configureTesting();
    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('variant', 'duotone');
    fixture.componentRef.setInput('secondaryColor', 'javascript:alert(1)');
    fixture.detectChanges();

    const layers = Array.from<Element>(
      fixture.nativeElement.querySelectorAll('svg path'),
    );
    expect(layers[0]?.getAttribute('fill')).toBe('currentColor');
  });

  it('should render nothing with an unavailable marker in strict mode', () => {
    TestBed.configureTestingModule({
      providers: [
        provideSolaris(),
        provideSolarisIconConsumption({ strict: true }),
      ],
    });
    const strictFixture = TestBed.createComponent(SolarisIconComponent);
    strictFixture.componentRef.setInput('name', 'bookmark');
    strictFixture.componentRef.setInput('variant', 'solid');
    strictFixture.detectChanges();

    expect(strictFixture.nativeElement.querySelector('svg')).toBeNull();
    expect(
      (strictFixture.nativeElement as HTMLElement).getAttribute(
        'data-unavailable',
      ),
    ).toBe('');
    expect(strictFixture.componentInstance.isFallback()).toBe(false);
  });

  it('should report no own colors for unknown concepts in strict mode', () => {
    TestBed.configureTestingModule({
      providers: [
        provideSolaris(),
        provideSolarisIconConsumption({ strict: true }),
      ],
    });
    const strictFixture = TestBed.createComponent(SolarisIconComponent);
    strictFixture.componentRef.setInput('name', 'not-a-real-icon');
    strictFixture.componentRef.setInput('variant', 'solid');
    strictFixture.detectChanges();

    expect(strictFixture.nativeElement.querySelector('svg')).toBeNull();
    expect(
      (
        strictFixture.componentInstance as unknown as {
          hasOwnColors: () => boolean;
        }
      ).hasOwnColors(),
    ).toBe(false);
  });

  it('should emit fallback diagnostics to a custom handler', () => {
    const events: unknown[] = [];
    TestBed.configureTestingModule({
      providers: [
        provideSolaris(),
        provideSolarisIconConsumption({
          onDiagnostic: (event) => events.push(event),
        }),
      ],
    });
    const diagnosticFixture = TestBed.createComponent(SolarisIconComponent);
    diagnosticFixture.componentRef.setInput('name', 'bookmark');
    diagnosticFixture.componentRef.setInput('variant', 'solid');
    diagnosticFixture.detectChanges();

    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      code: 'solaris.icon.variant-fallback',
      concept: 'bookmark',
      requested: 'solid',
      resolved: 'outline',
    });
  });

  it('should warn once per instance in development by default', () => {
    const warnings: unknown[][] = [];
    const original = console.warn;
    console.warn = (...args: unknown[]) => {
      warnings.push(args);
    };
    try {
      configureTesting();
      fixture.componentRef.setInput('name', 'bookmark');
      fixture.componentRef.setInput('variant', 'solid');
      fixture.detectChanges();
      fixture.detectChanges();
    } finally {
      console.warn = original;
    }
    expect(warnings).toHaveLength(1);
    expect(String(warnings[0]?.[0])).toContain('solaris.icon.variant-fallback');
  });

  it('should render registered custom icons without refusing unknown catalog names', () => {
    TestBed.configureTestingModule({
      providers: [
        provideSolaris({
          icons: {
            extraIcons: [
              {
                name: 'custom-star',
                viewBox: '0 0 24 24',
                strokeWidth: 2,
                elements: [
                  {
                    type: 'path',
                    d: 'M12 2l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z',
                  },
                ],
              },
            ],
          },
        }),
      ],
    });
    const customFixture = TestBed.createComponent(SolarisIconComponent);
    customFixture.componentRef.setInput('name', 'custom-star');
    customFixture.detectChanges();

    const svg = customFixture.nativeElement.querySelector('svg');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg?.getAttribute('stroke-width')).toBe('2');
    expect(
      customFixture.nativeElement.querySelector('path')?.getAttribute('d'),
    ).toContain('M12 2');
    expect(customFixture.componentInstance.isFallback()).toBe(false);
  });
});
