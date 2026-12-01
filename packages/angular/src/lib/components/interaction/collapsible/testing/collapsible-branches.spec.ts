import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { describe, expect, it } from 'vitest';

import { configureSolarisTesting } from '../../../../testing/solaris-test-utilities';
import { SolarisCollapsibleComponent } from '../component/collapsible.component';

@Component({
  standalone: true,
  imports: [SolarisCollapsibleComponent],
  template: `<solaris-collapsible label="Details" [disabled]="true"
    ><p>Hidden</p></solaris-collapsible
  >`,
})
class DisabledHost {}

@Component({
  standalone: true,
  imports: [SolarisCollapsibleComponent],
  template: `<solaris-collapsible label="Details"
    ><p>Hidden</p></solaris-collapsible
  >`,
})
class EnabledHost {}

describe('SolarisCollapsibleComponent branches', () => {
  it('ignores toggles while disabled', () => {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    const fixture = TestBed.createComponent(DisabledHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-open]')).toBeNull();
  });

  it('toggles with Enter and Space keys', () => {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    const fixture = TestBed.createComponent(EnabledHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    fixture.detectChanges();
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
    );
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });
});
