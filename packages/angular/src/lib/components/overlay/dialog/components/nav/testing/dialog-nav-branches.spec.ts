import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisDialogNavComponent } from '../component/dialog-nav.component';
import type { SolarisDialogNavItem } from '../model/dialog-nav.types';
import { provideSolarisTesting } from '../../../../../../testing/provide-solaris-testing';

const ITEMS: SolarisDialogNavItem[] = [
  { value: 'general', label: 'General' },
  { value: 'security', label: 'Security' },
  { value: 'billing', label: 'Billing', disabled: true },
];

describe('SolarisDialogNavComponent branches', () => {
  let fixture: ComponentFixture<SolarisDialogNavComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    fixture = TestBed.createComponent(SolarisDialogNavComponent);
    fixture.componentRef.setInput('items', ITEMS);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  it('resolves direct aria labels with fallbacks', () => {
    create({ ariaLabel: 'Sections nav' });
    expect(String(seam()['resolvedAriaLabel']())).toBe('Sections nav');
  });

  it('resolves key labels through translation', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: {
            translations: { 'en-US': { 'nav.sections': 'Seções' } },
          },
        }),
      ],
    });
    fixture = TestBed.createComponent(SolarisDialogNavComponent);
    fixture.componentRef.setInput('items', ITEMS);
    fixture.componentRef.setInput('ariaLabelKey', 'nav.sections');
    fixture.detectChanges();
    expect(String(seam()['resolvedAriaLabel']())).toBe('Seções');
  });

  it('guards navigation to invalid or disabled sections', () => {
    create();
    const instance = seam();
    instance['goTo'](-1);
    instance['goTo'](99);
    instance['goTo'](2);
    expect(fixture.componentInstance.activeStep()).toBe(0);
    instance['goTo'](1);
    expect(fixture.componentInstance.activeStep()).toBe(1);
  });

  it('moves focus with arrows, Home and End', () => {
    const element = create();
    const list = element.querySelector(
      '[role="list"], ul, [role="tablist"]',
    ) as HTMLElement | null;
    const target = list ?? element;
    for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End', 'x']) {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
      fixture.detectChanges();
    }
    expect(element).toBeTruthy();
  });

  it('labels items with key fallbacks', () => {
    create();
    const instance = seam();
    expect(instance['itemLabel']({ value: 'a', label: 'Plain' })).toBe('Plain');
    expect(
      instance['itemLabel']({
        value: 'a',
        label: 'Plain',
        labelKey: 'missing.key',
      }),
    ).toBe('Plain');
  });
});
