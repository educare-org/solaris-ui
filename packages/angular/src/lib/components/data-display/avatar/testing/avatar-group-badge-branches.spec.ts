import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisAvatarGroupBadgeComponent } from '../component/avatar-group-badge.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

const USERS = [
  { userId: 'user-1', name: 'Amelia Davis' },
  { userId: 'user-2', name: 'Dominic Price' },
];

describe('SolarisAvatarGroupBadgeComponent branches', () => {
  let fixture: ComponentFixture<SolarisAvatarGroupBadgeComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    fixture = TestBed.createComponent(SolarisAvatarGroupBadgeComponent);
    fixture.componentRef.setInput('users', USERS);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('resolves label from translation key', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: {
            translations: { 'en-US': { 'team.label': 'Design team' } },
          },
        }),
      ],
    });
    fixture = TestBed.createComponent(SolarisAvatarGroupBadgeComponent);
    fixture.componentRef.setInput('users', USERS);
    fixture.componentRef.setInput('labelKey', 'team.label');
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('aria-label')).toBe(
      'Design team',
    );
  });

  it('renders a link when href is set', () => {
    const element = create({ href: 'https://example.com/team' });
    expect(
      element.querySelector('a[href="https://example.com/team"]'),
    ).not.toBeNull();
  });

  it('hides overflow marker when users fit in max', () => {
    const element = create({ max: 5 });
    expect(
      element.querySelector('.solaris-avatar-group-badge__more'),
    ).toBeNull();
    expect(element.querySelectorAll('solaris-avatar').length).toBe(2);
  });

  it('falls back aria label when translation is missing', () => {
    const element = create({ labelKey: 'missing.key' });
    expect(element.getAttribute('aria-label')).not.toBeNull();
  });

  it('labels overflow through translation with fallback', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: { translations: { 'en-US': {} } },
        }),
      ],
    });
    fixture = TestBed.createComponent(SolarisAvatarGroupBadgeComponent);
    fixture.componentRef.setInput('users', [
      ...USERS,
      { userId: 'user-3', name: 'Elijah Cooper' },
      { userId: 'user-4', name: 'Henry Nguyen' },
    ]);
    fixture.componentRef.setInput('max', 2);
    fixture.detectChanges();
    const more = fixture.nativeElement.querySelector(
      '.solaris-avatar-group-badge__more',
    ) as HTMLElement | null;
    expect(more?.textContent).toContain('+2');
  });
});
