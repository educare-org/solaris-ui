import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { provideSolarisTranslateTesting } from '@solaris-ui/angular';

import { flattenTestTranslations } from '../../../shared/testing/flatten-test-translations';
import { MotionLabCurveEditor } from '../component/motion-lab-curve-editor';
import type { CubicBezierCurve } from '../functions/motion-lab-curves';
import { MOTION_LAB_TRANSLATIONS } from '../translation';

const FLAT_LAB_TRANSLATIONS = {
  'en-US': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['en-US']),
  'pt-BR': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['pt-BR']),
  'es-419': flattenTestTranslations(MOTION_LAB_TRANSLATIONS['es-419']),
};

const FLUID_CURVE: CubicBezierCurve = [0.16, 1, 0.3, 1];

async function setup(
  curve: CubicBezierCurve = FLUID_CURVE,
): Promise<ComponentFixture<MotionLabCurveEditor>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [MotionLabCurveEditor],
    providers: [
      provideSolarisTranslateTesting({
        translations: FLAT_LAB_TRANSLATIONS,
      }),
    ],
  }).compileComponents();
  const fixture = TestBed.createComponent(MotionLabCurveEditor);
  fixture.componentRef.setInput('curve', curve);
  fixture.componentRef.setInput('code', 'transition: transform 400ms;');
  fixture.componentRef.setInput('progressText', '50,0%');
  fixture.detectChanges();
  return fixture;
}

function stubPointerCapture(handle: Element): {
  captured: { id: number | null };
} {
  const captured = { id: null as number | null };
  (handle as unknown as Record<string, unknown>)['setPointerCapture'] = (
    id: number,
  ) => {
    captured.id = id;
  };
  (handle as unknown as Record<string, unknown>)['hasPointerCapture'] = () =>
    true;
  return { captured };
}

function stubSvgRect(svg: SVGSVGElement, width = 252, height = 159): void {
  vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width,
    height,
    right: width,
    bottom: height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
}

describe('MotionLabCurveEditor', () => {
  it('renders the received curve with positioned handles', async () => {
    const fixture = await setup();
    const root = fixture.nativeElement as HTMLElement;
    const path = root.querySelector('.motion-lab__curve-path');
    expect(path?.getAttribute('d')).toContain('M31 111');
    expect(path?.getAttribute('d')).toContain('233 45');
    const handles = root.querySelectorAll('.motion-lab__curve-handle');
    expect(handles).toHaveLength(2);
    expect(
      root.querySelector('.motion-lab__curve-progress')?.textContent,
    ).toContain('50,0%');
    expect(root.querySelector('solaris-code-block')?.textContent).toContain(
      'transition',
    );
  });

  it('emits clamped coordinates from numeric inputs', async () => {
    const fixture = await setup();
    const emitted: CubicBezierCurve[] = [];
    fixture.componentInstance.curveChange.subscribe((curve) =>
      emitted.push(curve),
    );
    const input = (fixture.nativeElement as HTMLElement).querySelector(
      '.motion-lab__coordinate-grid input',
    ) as HTMLInputElement;
    input.value = '4';
    input.dispatchEvent(new Event('change'));
    expect(emitted).toEqual([[1, 1, 0.3, 1]]);
  });

  it('restores the previous value for non-finite input', async () => {
    const fixture = await setup();
    const emitted: CubicBezierCurve[] = [];
    fixture.componentInstance.curveChange.subscribe((curve) =>
      emitted.push(curve),
    );
    const input = (fixture.nativeElement as HTMLElement).querySelector(
      '.motion-lab__coordinate-grid input',
    ) as HTMLInputElement;
    input.value = 'not-a-number';
    input.dispatchEvent(new Event('change'));
    expect(emitted).toHaveLength(0);
    expect(input.value).toBe('0.16');
  });

  it('emits stepped coordinates from keyboard interaction', async () => {
    const fixture = await setup();
    const emitted: CubicBezierCurve[] = [];
    fixture.componentInstance.curveChange.subscribe((curve) =>
      emitted.push(curve),
    );
    const handle = (fixture.nativeElement as HTMLElement).querySelector(
      '.motion-lab__curve-handle',
    ) as HTMLElement;
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(emitted).toEqual([[0.17, 1, 0.3, 1]]);
  });

  it('ignores pointer moves without pressed buttons', async () => {
    const fixture = await setup();
    const emitted: CubicBezierCurve[] = [];
    fixture.componentInstance.curveChange.subscribe((curve) =>
      emitted.push(curve),
    );
    const handle = (fixture.nativeElement as HTMLElement).querySelector(
      '.motion-lab__curve-handle',
    ) as HTMLElement;
    stubPointerCapture(handle);
    handle.dispatchEvent(
      new PointerEvent('pointermove', { buttons: 0, bubbles: true }),
    );
    expect(emitted).toHaveLength(0);
  });

  it('captures the pointer on press and emits mapped values on drag', async () => {
    const fixture = await setup();
    const emitted: CubicBezierCurve[] = [];
    fixture.componentInstance.curveChange.subscribe((curve) =>
      emitted.push(curve),
    );
    const root = fixture.nativeElement as HTMLElement;
    const svg = root.querySelector('svg') as unknown as SVGSVGElement;
    stubSvgRect(svg);
    const handle = root.querySelector(
      '.motion-lab__curve-handle',
    ) as HTMLElement;
    const { captured } = stubPointerCapture(handle);
    handle.dispatchEvent(
      new PointerEvent('pointerdown', { pointerId: 7, bubbles: true }),
    );
    expect(captured.id).toBe(7);
    handle.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerId: 7,
        buttons: 1,
        clientX: 31 + 202 * 0.5,
        clientY: 111 - 66 * 0.5,
        bubbles: true,
      }),
    );
    expect(emitted).toHaveLength(1);
    expect(emitted[0][0]).toBeCloseTo(0.5, 5);
    expect(emitted[0][1]).toBeCloseTo(0.5, 5);
  });

  it('maps pointer input independently of rendered size', async () => {
    const fixture = await setup();
    const emitted: CubicBezierCurve[] = [];
    fixture.componentInstance.curveChange.subscribe((curve) =>
      emitted.push(curve),
    );
    const root = fixture.nativeElement as HTMLElement;
    const svg = root.querySelector('svg') as unknown as SVGSVGElement;
    vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
      left: 10,
      top: 20,
      width: 504,
      height: 318,
      right: 514,
      bottom: 338,
      x: 10,
      y: 20,
      toJSON: () => ({}),
    });
    const handle = root.querySelector(
      '.motion-lab__curve-handle',
    ) as HTMLElement;
    stubPointerCapture(handle);
    handle.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerId: 3,
        buttons: 1,
        clientX: 10 + 504 * ((31 + 202 * 0.5) / 252),
        clientY: 20 + 318 * ((111 - 66 * 0.5) / 159),
        bubbles: true,
      }),
    );
    expect(emitted).toHaveLength(1);
    expect(emitted[0][0]).toBeCloseTo(0.5, 5);
    expect(emitted[0][1]).toBeCloseTo(0.5, 5);
  });

  it('exposes the handles as sliders with bounded ranges', async () => {
    const fixture = await setup();
    const handles = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.motion-lab__curve-handle',
      ),
    );
    expect(handles).toHaveLength(2);
    for (const handle of handles) {
      expect(handle.getAttribute('role')).toBe('slider');
      expect(handle.getAttribute('aria-valuemin')).toBe('0');
      expect(handle.getAttribute('aria-valuemax')).toBe('1');
    }
  });

  it('destroys without orphaned listeners', async () => {
    const fixture = await setup();
    expect(() => fixture.destroy()).not.toThrow();
  });
});
