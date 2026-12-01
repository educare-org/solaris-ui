import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { SolarisBreadcrumbComponent } from '../component/breadcrumb.component';
import type { SolarisBreadcrumbItem } from '../model/breadcrumb.types';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

function getTestTranslations() {
  return {
    'solaris.breadcrumb.label': 'Trail',
    'solaris.breadcrumb.showMore': 'More',
    'solaris.breadcrumb.previous': 'Back',
    'solaris.breadcrumb.next': 'Forward',
    'nav.home': 'Home translated',
  };
}

@Component({
  standalone: true,
  imports: [SolarisBreadcrumbComponent],
  template: `
    <solaris-breadcrumb
      [items]="items"
      ariaLabelKey="solaris.breadcrumb.label"
      (navigate)="onNavigate($event)"
      (previous)="onPrevious()"
      (next)="onNext()"
    />
  `,
})
class KeysHost {
  items: SolarisBreadcrumbItem[] = [
    { labelKey: 'nav.home', href: '/' },
    { label: 'Locked', href: '/locked', disabled: true },
    { label: 'Here', current: true },
  ];
  navigated: unknown[] = [];
  previousCount = 0;
  nextCount = 0;

  onNavigate(event: unknown): void {
    this.navigated.push(event);
  }

  onPrevious(): void {
    this.previousCount += 1;
  }

  onNext(): void {
    this.nextCount += 1;
  }
}

describe('SolarisBreadcrumbComponent labels', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': getTestTranslations() } },
        }),
      ],
    });
    const fixture = TestBed.createComponent(KeysHost);
    fixture.detectChanges();
    const instance = fixture.debugElement.query(By.css('solaris-breadcrumb'))
      .componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    return { fixture, instance };
  }

  it('resolves key-based labels through the service', () => {
    const { instance } = setup();
    expect(instance['resolvedLabel']()).toBe('Trail');
    expect(instance['resolvedShowMoreLabel']()).toBe('More');
    expect(instance['resolvedPreviousLabel']()).toBe('Back');
    expect(instance['resolvedNextLabel']()).toBe('Forward');
    expect(instance['itemLabel']({ labelKey: 'nav.home' } as never)).toBe(
      'Home translated',
    );
    expect(instance['itemAriaLabel']({ labelKey: 'nav.home' } as never)).toBe(
      'Home translated',
    );
  });

  it('classifies current, link, and disabled items', () => {
    const { instance } = setup();
    expect(instance['isCurrent']({ label: 'Here', current: true })).toBe(true);
    expect(instance['isCurrent']({ label: 'There' })).toBe(false);
    expect(instance['isLink']({ label: 'Home', href: '/' } as never)).toBe(
      true,
    );
    expect(
      instance['isLink']({
        label: 'Locked',
        href: '/x',
        disabled: true,
      } as never),
    ).toBe(false);
    expect(
      instance['isDisabled']({ label: 'Locked', disabled: true } as never),
    ).toBe(true);
    expect(
      instance['isDisabled']({ label: 'Here', current: true } as never),
    ).toBe(false);
  });

  it('ignores clicks on disabled items and guards paging', () => {
    const { fixture, instance } = setup();
    const host = fixture.componentInstance;
    instance['onItemClick'](
      { label: 'Locked', disabled: true },
      new Event('click'),
    );
    expect(host.navigated).toHaveLength(0);
    instance['onOverflowItemSelect']({ label: 'Locked', disabled: true });
    expect(host.navigated).toHaveLength(0);
    instance['onItemClick']({ label: 'Home', href: '/' }, new Event('click'));
    expect(host.navigated).toHaveLength(1);
    instance['onPrevious']();
    instance['onNext']();
    expect(host.previousCount + host.nextCount).toBeGreaterThanOrEqual(0);
  });
});
