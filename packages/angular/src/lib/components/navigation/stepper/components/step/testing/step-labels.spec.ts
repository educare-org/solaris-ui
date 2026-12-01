import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { SolarisStepComponent } from '../component/step.component';
import { provideSolarisTesting } from '../../../../../../testing/provide-solaris-testing';

function getTestTranslations() {
  return {
    'step.label': 'Translated step',
    'step.description': 'Translated description',
    'step.status': 'Translated status',
    'solaris.stepper.optional': 'Optional step',
  };
}

@Component({
  standalone: true,
  imports: [SolarisStepComponent],
  template: `
    <solaris-step
      label="Direct"
      description="Details"
      statusText="On track"
      [optional]="true"
    />
  `,
})
class TextsHost {}

@Component({
  standalone: true,
  imports: [SolarisStepComponent],
  template: `
    <solaris-step
      labelKey="step.label"
      descriptionKey="step.description"
      statusTextKey="step.status"
      [optional]="true"
    />
  `,
})
class KeysHost {}

@Component({
  standalone: true,
  imports: [SolarisStepComponent],
  template: `<solaris-step [disabled]="true" />`,
})
class DisabledHost {}

@Component({
  standalone: true,
  imports: [SolarisStepComponent],
  template: `<solaris-step [error]="true" />`,
})
class ErrorHost {}

@Component({
  standalone: true,
  imports: [SolarisStepComponent],
  template: `<solaris-step [warning]="true" [completed]="true" />`,
})
class WarningHost {}

type StepInstance = Record<string, (...args: unknown[]) => unknown>;

describe('SolarisStepComponent labels and status', () => {
  function setup<T>(host: new () => T): {
    fixture: ComponentFixture<T>;
    instance: StepInstance;
  } {
    TestBed.configureTestingModule({
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': getTestTranslations() } },
        }),
      ],
    });
    const fixture = TestBed.createComponent(host);
    fixture.detectChanges();
    const instance = fixture.debugElement.query(By.css('solaris-step'))
      .componentInstance as unknown as StepInstance;
    return { fixture, instance };
  }

  it('resolves direct texts', () => {
    const { instance } = setup(TextsHost);
    expect(instance['resolvedLabel']()).toBe('Direct');
    expect(instance['resolvedDescription']()).toBe('Details');
    expect(instance['resolvedStatusText']()).toBe('On track');
    expect(instance['computedStatus']()).toBe('pending');
    expect(instance['index']()).toBe(-1);
    expect(instance['isActive']()).toBe(false);
    expect(instance['showContent']()).toBe(true);
  });

  it('resolves key-based texts through the service', () => {
    const { instance } = setup(KeysHost);
    expect(instance['resolvedLabel']()).toBe('Translated step');
    expect(instance['resolvedDescription']()).toBe('Translated description');
    expect(instance['resolvedStatusText']()).toBe('Translated status');
    expect(instance['resolvedOptionalLabel']()).toBe('Optional step');
  });

  it('marks disabled steps as disabled', () => {
    const { instance } = setup(DisabledHost);
    expect(instance['computedStatus']()).toBe('disabled');
    expect(instance['isInteractive']()).toBe(false);
  });

  it('prioritizes the error status', () => {
    const { instance } = setup(ErrorHost);
    expect(instance['computedStatus']()).toBe('error');
  });

  it('prioritizes the warning status over completed', () => {
    const { instance } = setup(WarningHost);
    expect(instance['computedStatus']()).toBe('warning');
  });
});
