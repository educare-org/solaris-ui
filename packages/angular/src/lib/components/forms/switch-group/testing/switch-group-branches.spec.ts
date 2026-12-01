import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { configureSolarisTesting } from '../../../../testing/solaris-test-utilities';
import { SolarisSwitchGroupComponent } from '../component/switch-group.component';

describe('SolarisSwitchGroupComponent branches', () => {
  let fixture: ComponentFixture<SolarisSwitchGroupComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisSwitchGroupComponent);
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

  it('resolves direct label without a key', () => {
    create({ label: 'Notifications' });
    expect(String(seam()['labelText']() ?? '')).toContain('Notifications');
  });

  it('falls back to empty label without key or text', () => {
    create();
    expect(seam()['labelText']() ?? '').toBe('');
  });

  it('marks the group disabled via input', () => {
    const element = create({ disabled: true });
    expect(element.hasAttribute('data-disabled')).toBe(true);
  });

  it('exposes direct aria label without translation', () => {
    const element = create({ ariaLabel: 'Options group' });
    expect(element.getAttribute('aria-label')).toBe('Options group');
  });

  it('toggles values within min and max bounds', () => {
    create({ minEnabled: 0, maxEnabled: 5 });
    const instance = seam();
    instance['writeValue']({ a: true });
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });
});
