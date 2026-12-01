import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi } from 'vitest';

import { SolarisPasswordFieldComponent } from '../component/password-field.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

interface PasswordSupplementSeam {
  readonly focused: boolean;
  readonly disabled: boolean;
  readonly readonly: boolean;
  readonly invalid: boolean;
  readonly required: boolean;
  focus(): void;
  onInputFocus(): void;
  onInputBlur(): void;
  toggleVisibility(): void;
}

@Component({
  standalone: true,
  imports: [SolarisPasswordFieldComponent, ReactiveFormsModule],
  template: `<solaris-password-field label="Senha" [required]="true" />`,
})
class RequiredHost {}

@Component({
  standalone: true,
  imports: [SolarisPasswordFieldComponent, ReactiveFormsModule],
  template: `<solaris-password-field label="Senha" [disabled]="true" />`,
})
class DisabledHost {}

describe('SolarisPasswordFieldComponent supplements', () => {
  function setup<T>(hostType: new () => T) {
    TestBed.configureTestingModule({
      imports: [hostType],
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(hostType);
    fixture.detectChanges();
    const component = fixture.debugElement.query(
      By.css('solaris-password-field'),
    ).componentInstance as unknown as PasswordSupplementSeam;
    return { fixture, component };
  }

  it('exposes control value accessor state', () => {
    const { component } = setup(RequiredHost);
    expect(component.required).toBe(true);
    expect(component.invalid).toBe(false);
    component.onInputFocus();
    expect(component.focused).toBe(true);
    const focused: unknown[] = [];
    component.onInputBlur();
    expect(component.focused).toBe(false);
    expect(focused).toEqual([]);
  });

  it('reports disabled state', () => {
    const { component } = setup(DisabledHost);
    expect(component.disabled).toBe(true);
    expect(component.readonly).toBe(false);
  });

  it('toggles visibility and restores focus', () => {
    const { fixture, component } = setup(RequiredHost);
    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;
    const focus = vi.spyOn(input, 'focus');
    component.toggleVisibility();
    expect(focus).toHaveBeenCalled();
    component.toggleVisibility();
    component.focus();
    expect(document.activeElement).toBe(input);
  });
});
