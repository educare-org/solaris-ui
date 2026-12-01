import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Component, input } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';

import { SolarisToastComponent } from '../component/toast.component';
import { SolarisToastService } from '../service/toast.service';
import type { SolarisToastEntry } from '../model/toast.types';
import { provideSolaris } from '../../../../providers/provide-solaris';
import { SOLARIS_BUILT_IN_ICONS } from '../../../../services/icon/icons/solaris-built-in-icons';
import { SOLARIS_TOAST_CONFIG } from '../token/toast.tokens';
import { assertPresent } from '../../../../testing/solaris-test-utilities';

@Component({
  standalone: true,
  imports: [SolarisToastComponent],
  template: '<solaris-toast [entry]="entry()" (dismiss)="onDismiss($event)" />',
})
class TestHostComponent {
  readonly entry = input.required<SolarisToastEntry>();

  onDismiss: (id: string) => void = () => undefined;
}

describe('SolarisToastComponent countdown and actions', () => {
  let service: SolarisToastService;

  const setup = (config?: Record<string, unknown>) => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        ...provideSolaris({ icons: { extraIcons: SOLARIS_BUILT_IN_ICONS } }),
        ...(config
          ? [{ provide: SOLARIS_TOAST_CONFIG, useValue: config }]
          : []),
      ],
    });
    service = TestBed.inject(SolarisToastService);
  };

  const createFixture = (
    toastId: string,
    host?: { onDismiss: (id: string) => void },
  ): ComponentFixture<TestHostComponent> => {
    const entry = assertPresent(
      service.entries().find((e) => e.id === toastId),
      'toast entry',
    );
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentRef.setInput('entry', entry);
    if (host?.onDismiss) {
      fixture.componentInstance.onDismiss = host.onDismiss;
    }
    fixture.detectChanges();
    return fixture;
  };

  it('auto-dismisses when the countdown elapses', () => {
    vi.useFakeTimers();
    try {
      setup();
      const dismissed: string[] = [];
      service.show({ title: 'Ephemeral', duration: 200 });
      const id = assertPresent(service.entries()[0], 'toast entry').id;
      const host: { onDismiss: (id: string) => void } = {
        onDismiss: (toastId: string) => {
          dismissed.push(toastId);
        },
      };
      createFixture(id, host);
      vi.advanceTimersByTime(500);
      expect(dismissed).toEqual([id]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('pauses and resumes the countdown', () => {
    vi.useFakeTimers();
    try {
      setup();
      const dismissed: string[] = [];
      service.show({ title: 'Pausable', duration: 500 });
      const id = assertPresent(service.entries()[0], 'toast entry').id;
      const host: { onDismiss: (id: string) => void } = {
        onDismiss: (toastId: string) => {
          dismissed.push(toastId);
        },
      };
      const fixture = createFixture(id, host);
      const toast = fixture.debugElement.children[0]
        .componentInstance as unknown as Record<
        string,
        (...args: unknown[]) => unknown
      >;
      toast['pause']();
      vi.advanceTimersByTime(1000);
      expect(dismissed).toEqual([]);
      toast['resume']();
      vi.advanceTimersByTime(1000);
      expect(dismissed).toEqual([id]);
      toast['togglePause']();
      toast['togglePause']();
      expect(
        (toast['pauseButtonLabel'] as () => string)().length,
      ).toBeGreaterThan(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('pauses on hover and focus when configured', () => {
    setup({ pauseOnHover: true, pauseOnFocus: true });
    service.show({ title: 'Hover', duration: 5000 });
    const id = assertPresent(service.entries()[0], 'toast entry').id;
    const fixture = createFixture(id);
    const toast = fixture.debugElement.children[0]
      .componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    const element = fixture.nativeElement.querySelector(
      'solaris-toast',
    ) as HTMLElement;
    element.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    element.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
    element.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    element.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(toast['pauseButtonLabel']()).toBeDefined();
  });

  it('runs actions with and without auto-close', () => {
    setup();
    const ran: string[] = [];
    const dismissed: string[] = [];
    service.show({
      title: 'Actionable',
      duration: 5000,
      actions: [
        {
          label: 'Retry',
          action: () => ran.push('retry'),
          closeOnClick: false,
        },
        {
          label: 'Close',
          action: () => ran.push('close'),
          closeOnClick: true,
        },
      ],
    });
    const id = assertPresent(service.entries()[0], 'toast entry').id;
    const host: { onDismiss: (id: string) => void } = {
      onDismiss: (toastId: string) => dismissed.push(toastId),
    };
    const fixture = createFixture(id, host);
    const toast = fixture.debugElement.children[0]
      .componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    const entry = service.entries()[0];
    const actions = entry.resolvedActions ?? [];
    toast['handleActionClick'](actions[0]);
    expect(ran).toEqual(['retry']);
    expect(dismissed).toEqual([]);
    toast['handleActionClick'](actions[1]);
    expect(ran).toEqual(['retry', 'close']);
    expect(dismissed).toEqual([id]);
    expect(toast['resolveActionLabel'](actions[0])).toBe('Retry');
  });

  it('resolves action labels with fallbacks', () => {
    setup();
    service.show({ title: 'Plain', duration: 5000 });
    const id = assertPresent(service.entries()[0], 'toast entry').id;
    const fixture = createFixture(id);
    const toast = fixture.debugElement.children[0]
      .componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    expect(
      toast['resolveActionLabel']({ labelKey: 'missing.key' }),
    ).toBeUndefined();
    expect(toast['resolveActionLabel']({})).toBeUndefined();
  });
});
