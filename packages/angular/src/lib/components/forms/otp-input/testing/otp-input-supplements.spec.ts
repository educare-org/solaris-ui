import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { describe, expect, it, vi } from 'vitest';

import { SolarisOtpInputComponent } from '../component/otp-input.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

interface OtpSupplementSeam {
  readonly focused: boolean;
  readonly disabled: boolean;
  readonly readonly: boolean;
  readonly required: boolean;
  focus(): void;
  handleDelete(index: number): void;
  handleBackspace(index: number): void;
  onBoxFocus(index: number): void;
  onBoxBlur(): void;
  onBoxPaste(event: ClipboardEvent, index: number): void;
  focusBox(index: number): void;
  writeValue(value: string | null | undefined): void;
}

@Component({
  standalone: true,
  imports: [SolarisOtpInputComponent, ReactiveFormsModule],
  template: `<solaris-otp-input label="Code" [maxLength]="4" />`,
})
class BasicHost {}

@Component({
  standalone: true,
  imports: [SolarisOtpInputComponent, ReactiveFormsModule],
  template: `<solaris-otp-input
    label="Code"
    [maxLength]="4"
    [formControl]="control"
  />`,
})
class FormsHost {
  control = new FormControl<string>('12');
}

function boxesOf(fixture: ComponentFixture<unknown>): HTMLInputElement[] {
  return Array.from(
    fixture.nativeElement.querySelectorAll('input'),
  ) as HTMLInputElement[];
}

function pasteEvent(text: string): ClipboardEvent {
  return {
    preventDefault: () => undefined,
    clipboardData: {
      getData: () => text,
    },
  } as unknown as ClipboardEvent;
}

describe('SolarisOtpInputComponent supplements', () => {
  async function setup<T>(hostType: new () => T) {
    await TestBed.configureTestingModule({
      imports: [hostType],
      providers: [...provideSolarisTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(hostType);
    fixture.detectChanges();
    await fixture.whenStable();
    const component = fixture.debugElement.query(By.css('solaris-otp-input'))
      .componentInstance as unknown as OtpSupplementSeam;
    return { fixture, component };
  }

  it('exposes control value accessor state', async () => {
    const { component } = await setup(BasicHost);
    expect(component.focused).toBe(false);
    expect(component.disabled).toBe(false);
    expect(component.readonly).toBe(false);
    expect(component.required).toBe(false);
    component.focus();
    expect(document.activeElement?.tagName).toBe('INPUT');
  });

  it('pastes code across boxes with overflow', async () => {
    const { fixture, component } = await setup(BasicHost);
    component.onBoxPaste(pasteEvent(''), 0);
    component.onBoxPaste(pasteEvent('12ab34cd'), 0);
    fixture.detectChanges();
    const values = boxesOf(fixture).map((box) => box.value);
    expect(values).toEqual(['1', '2', '3', '4']);
    component.onBoxPaste(pasteEvent('!@#'), 0);
    fixture.detectChanges();
  });

  it('tracks focus and blur per box', async () => {
    const { fixture, component } = await setup(FormsHost);
    component.onBoxFocus(1);
    expect(component.focused).toBe(true);
    const focus = vi.spyOn(boxesOf(fixture)[0], 'focus');
    component.focusBox(0);
    expect(focus).toHaveBeenCalled();
    component.onBoxBlur();
    expect(component.focused).toBe(false);
  });

  it('deletes and backspaces across boxes', async () => {
    const { fixture, component } = await setup(FormsHost);
    component.writeValue('12');
    fixture.detectChanges();
    component.handleDelete(0);
    fixture.detectChanges();
    expect(boxesOf(fixture)[0].value).toBe('');
    component.handleBackspace(1);
    fixture.detectChanges();
    component.handleBackspace(0);
    fixture.detectChanges();
  });
});
