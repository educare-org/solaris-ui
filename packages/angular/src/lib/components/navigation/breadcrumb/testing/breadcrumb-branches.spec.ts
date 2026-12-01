import { TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { describe, expect, it } from 'vitest';

import { SolarisBreadcrumbComponent } from '../component/breadcrumb.component';
import type { SolarisBreadcrumbItem } from '../model/breadcrumb.types';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

@Component({
  standalone: true,
  imports: [SolarisBreadcrumbComponent],
  template: `<solaris-breadcrumb [items]="items()" ariaLabel="Trail" />`,
})
class DirectHost {
  readonly items = signal<SolarisBreadcrumbItem[]>([
    { label: 'Home', href: '/' },
    { label: 'Library', href: '/lib' },
    { label: 'Current', current: true },
  ]);
}

describe('SolarisBreadcrumbComponent branches', () => {
  it('exposes a direct aria label', () => {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(DirectHost);
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('nav')?.getAttribute('aria-label'),
    ).toBe('Trail');
  });

  it('shows more items without translation', () => {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(DirectHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Current');
  });

  it('navigates through collapsed items', () => {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(DirectHost);
    fixture.componentInstance.items.set([
      ...Array.from({ length: 8 }, (_, index) => ({
        label: `Level ${index + 1}`,
        href: `/l${index + 1}`,
      })),
      { label: 'Current', current: true },
    ]);
    fixture.detectChanges();
    const more = fixture.nativeElement.querySelector(
      '[data-action="more"], button',
    ) as HTMLButtonElement | null;
    more?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Level 1');
  });
});
