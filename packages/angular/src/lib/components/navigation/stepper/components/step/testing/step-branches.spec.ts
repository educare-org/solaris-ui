import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisStepComponent } from '../component/step.component';
import { provideSolarisTesting } from '../../../../../../testing/provide-solaris-testing';

describe('SolarisStepComponent branches', () => {
  let fixture: ComponentFixture<SolarisStepComponent>;

  function create(
    inputs: Record<string, unknown> = {},
  ): Record<string, () => unknown> {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    fixture = TestBed.createComponent(SolarisStepComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture.componentInstance as unknown as Record<
      string,
      () => unknown
    >;
  }

  it('prioritizes disabled over other statuses', () => {
    expect(create({ disabled: true, error: true })['computedStatus']()).toBe(
      'disabled',
    );
  });

  it('resolves error status', () => {
    expect(create({ error: true })['computedStatus']()).toBe('error');
  });

  it('resolves warning status', () => {
    expect(create({ warning: true })['computedStatus']()).toBe('warning');
  });

  it('resolves completed status', () => {
    expect(create({ completed: true })['computedStatus']()).toBe('completed');
  });

  it('falls back to the raw status', () => {
    expect(create({ status: 'pending' })['computedStatus']()).toBe('pending');
  });

  it('resolves direct labels', () => {
    expect(create({ label: 'Direct' })['resolvedLabel']()).toBe('Direct');
  });

  it('falls back missing keys to the key itself', () => {
    expect(create({ labelKey: 'missing.key' })['resolvedLabel']()).toBe(
      'missing.key',
    );
  });

  it('resolves descriptions', () => {
    expect(create({ description: 'Desc' })['resolvedDescription']()).toBe(
      'Desc',
    );
  });

  it('resolves status texts', () => {
    expect(create({ statusText: 'Wait' })['resolvedStatusText']()).toBe('Wait');
  });

  it('shows check icons for completed steps', () => {
    expect(create({ completed: true })['showCheckIcon']()).toBe(true);
  });

  it('shows error icons for failed steps', () => {
    expect(create({ error: true })['showErrorIcon']()).toBe(true);
  });

  it('shows warning icons for attention steps', () => {
    expect(create({ warning: true })['showWarningIcon']()).toBe(true);
  });

  it('hides status icons with custom icons', () => {
    expect(create({ completed: true, icon: 'check' })['showCheckIcon']()).toBe(
      false,
    );
  });
});
