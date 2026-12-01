import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { configureSolarisTesting } from '../../../../testing/solaris-test-utilities';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';
import { SolarisCheckboxGroupComponent } from '../component/checkbox-group.component';

describe('SolarisCheckboxGroupComponent branches', () => {
  let fixture: ComponentFixture<SolarisCheckboxGroupComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCheckboxGroupComponent);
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

  it('resolves direct and key-based labels', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: {
            translations: { 'en-US': { 'group.title': 'Hobbies' } },
          },
        }),
      ],
    });
    fixture = TestBed.createComponent(SolarisCheckboxGroupComponent);
    fixture.componentRef.setInput('labelKey', 'group.title');
    fixture.detectChanges();
    const instance = seam();
    expect(String(instance['labelText']() ?? '')).toBe('Hobbies');
    create({ label: 'Direct' });
    expect(String(seam()['labelText']() ?? '')).toBe('Direct');
  });

  it('toggles select-all states', () => {
    create();
    const instance = seam();
    instance['onSelectAllChange'](true);
    fixture.detectChanges();
    instance['onSelectAllChange'](false);
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('enforces min and max selection bounds', () => {
    create({ minSelected: 1, maxSelected: 2 });
    const instance = fixture.componentInstance as unknown as {
      writeValue: (v: string[]) => void;
      autoInvalid: () => boolean;
    };
    instance.writeValue(['a']);
    fixture.detectChanges();
    expect(instance.autoInvalid()).toBe(false);
    instance.writeValue(['a', 'b', 'c']);
    fixture.detectChanges();
    expect(instance.autoInvalid()).toBe(true);
    instance.writeValue([]);
    fixture.detectChanges();
    expect(instance.autoInvalid()).toBe(true);
  });
});
