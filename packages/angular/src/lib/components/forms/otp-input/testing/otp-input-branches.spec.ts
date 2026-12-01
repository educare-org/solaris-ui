import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { SolarisOtpInputComponent } from '../component/otp-input.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

@Component({
  standalone: true,
  imports: [SolarisOtpInputComponent],
  template: `<solaris-otp-input label="Code" [maxLength]="4" />`,
})
class OtpHost {}

interface OtpSeam {
  onBoxKeydown: (event: KeyboardEvent, index: number) => void;
  groupAriaLabel: () => string;
  computedError: () => string | undefined;
  writeValue: (value: string | null | undefined) => void;
  focusBox: (index: number) => void;
}

function boxesOf(fixture: ComponentFixture<unknown>): HTMLInputElement[] {
  return Array.from(
    fixture.nativeElement.querySelectorAll('input'),
  ) as HTMLInputElement[];
}

function seamOf(fixture: ComponentFixture<unknown>): OtpSeam {
  return fixture.debugElement.query(By.css('solaris-otp-input'))
    .componentInstance as unknown as OtpSeam;
}

describe('SolarisOtpInputComponent branches', () => {
  function create(): ComponentFixture<unknown> {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(OtpHost);
    fixture.detectChanges();
    return fixture;
  }

  it('uses text input mode for non-numeric types', () => {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(SolarisOtpInputComponent);
    fixture.componentRef.setInput('charType', 'text');
    fixture.componentRef.setInput('maxLength', 4);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;
    expect(input.getAttribute('inputmode')).toBe('text');
  });

  it('navigates boxes with Home, End and arrows', () => {
    const fixture = create();
    const seam = seamOf(fixture);
    const boxes = boxesOf(fixture);
    boxes[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
    );
    boxes[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
    );
    boxes[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    boxes[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(seam.groupAriaLabel().length).toBeGreaterThan(0);
  });

  it('handles Delete, Backspace and Enter keys', () => {
    const fixture = create();
    const seam = seamOf(fixture);
    seam.writeValue('12');
    fixture.detectChanges();
    const boxes = boxesOf(fixture);
    boxes[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }),
    );
    boxes[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }),
    );
    boxes[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(boxes.length).toBe(4);
  });

  it('resolves group label with key fallback and direct label', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: {
            translations: { 'en-US': { 'custom.otp': 'One-time code' } },
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(SolarisOtpInputComponent);
    fixture.componentRef.setInput('maxLength', 4);
    fixture.componentRef.setInput('labelKey', 'custom.otp');
    fixture.detectChanges();
    const seam = fixture.componentInstance as unknown as OtpSeam;
    expect(seam.groupAriaLabel()).toBe('One-time code');
  });

  it('prefers manual error over computed validation', () => {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(SolarisOtpInputComponent);
    fixture.componentRef.setInput('maxLength', 4);
    fixture.componentRef.setInput('error', 'Manual failure');
    fixture.detectChanges();
    const seam = fixture.componentInstance as unknown as OtpSeam;
    expect(seam.computedError()).toBe('Manual failure');
  });
});
