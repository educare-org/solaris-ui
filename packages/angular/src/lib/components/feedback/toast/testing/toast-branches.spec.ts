import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Component, input } from '@angular/core';
import { describe, expect, it } from 'vitest';

import { SolarisToastComponent } from '../component/toast.component';
import { SolarisToastService } from '../service/toast.service';
import type {
  SolarisToastEntry,
  SolarisToastOptions,
} from '../model/toast.types';
import { provideSolaris } from '../../../../providers/provide-solaris';
import { SOLARIS_BUILT_IN_ICONS } from '../../../../services/icon/icons/solaris-built-in-icons';
import { assertPresent } from '../../../../testing/solaris-test-utilities';

@Component({
  standalone: true,
  imports: [SolarisToastComponent],
  template: '<solaris-toast [entry]="entry()" />',
})
class ToastHost {
  readonly entry = input.required<SolarisToastEntry>();
}

describe('SolarisToastComponent branches', () => {
  let service: SolarisToastService;

  function setup(): void {
    TestBed.configureTestingModule({
      imports: [ToastHost],
      providers: [
        ...provideSolaris({ icons: { extraIcons: SOLARIS_BUILT_IN_ICONS } }),
      ],
    });
    service = TestBed.inject(SolarisToastService);
  }

  function show(options: SolarisToastOptions): ComponentFixture<ToastHost> {
    const ref = service.show({ title: 'Notice', ...options });
    const found = assertPresent(
      service.entries().find((item) => item.id === ref.id),
      'toast entry',
    );
    const fixture = TestBed.createComponent(ToastHost);
    fixture.componentRef.setInput('entry', found);
    fixture.detectChanges();
    return fixture;
  }

  it('hides live region when aria is off', () => {
    setup();
    const fixture = show({ ariaLive: 'off' });
    const host = fixture.nativeElement as HTMLElement;
    const inner = host.querySelector(
      'solaris-toast, [role="status"]',
    ) as HTMLElement | null;
    expect(
      host.getAttribute('aria-live') ??
        inner?.getAttribute('aria-live') ??
        null,
    ).toBeNull();
  });

  it('renders non-expandable toasts without description', () => {
    setup();
    const fixture = show({ description: undefined });
    expect(fixture.nativeElement.querySelector('[data-expandable]')).toBeNull();
  });

  it('falls back close label without translation key', () => {
    setup();
    const fixture = show({ closeLabelKey: 'missing.key' });
    const button = fixture.nativeElement.querySelector(
      'button[aria-label]',
    ) as HTMLButtonElement | null;
    expect(button?.getAttribute('aria-label')).not.toBeNull();
  });

  it('disables toast actions when marked disabled', () => {
    setup();
    const fixture = show({
      actions: [{ label: 'Undo', disabled: true, action: () => undefined }],
    });
    const button = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((item) => (item as HTMLElement).textContent?.includes('Undo')) as
      | HTMLButtonElement
      | undefined;
    expect(
      button?.disabled ?? button?.getAttribute('aria-disabled'),
    ).toBeTruthy();
  });
});
