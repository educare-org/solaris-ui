import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { provideSolarisTesting } from '@solaris-ui/angular';

import { IntegrationSpecimen } from '../integration-specimen';
import { LAB_TRANSLATIONS } from '../../../translation';

describe('IntegrationSpecimen', () => {
  let fixture: ComponentFixture<IntegrationSpecimen>;
  let root: HTMLElement;

  function element<T extends HTMLElement = HTMLElement>(selector: string): T {
    const found = root.querySelector<T>(selector);
    if (!found) throw new Error(`Missing test element: ${selector}`);
    return found;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IntegrationSpecimen],
      providers: [
        provideSolarisTesting({
          translate: {
            locale: 'en-US',
            fallbackLocale: 'en-US',
            useBrowserLocale: false,
            persistKey: false,
            translations: LAB_TRANSLATIONS,
          },
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(IntegrationSpecimen);
    fixture.componentRef.setInput('specimenId', 'integration-test');
    root = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('renders library components bound to live preset tokens', () => {
    expect(element('h3').textContent).not.toBe('');
    expect(element('button[solaris-button]').textContent?.trim()).not.toBe('');
    expect(
      root.querySelectorAll('solaris-badge').length,
    ).toBeGreaterThanOrEqual(4);
  });

  it('keeps label and hint associations per instance identifier', () => {
    const input = element<HTMLInputElement>('#integration-test-name');

    expect(
      element<HTMLLabelElement>('label[for="integration-test-name"]').control,
    ).toBe(input);
    expect(input.getAttribute('aria-describedby')).toBe(
      'integration-test-hint',
    );
    expect(element('#integration-test-hint').textContent).not.toBe('');
  });

  it('exposes a tooltip trigger for overlay context evidence', () => {
    const buttons = Array.from(
      root.querySelectorAll<HTMLButtonElement>('button[solaris-button]'),
    );
    expect(buttons.length).toBeGreaterThanOrEqual(3);
    const preview = buttons.find(
      (button) => button.textContent?.trim() === 'Preview',
    );
    expect(preview).toBeDefined();
  });

  it('renders the type hierarchy in preset stacks', () => {
    expect(element('.integration__type h4').textContent).not.toBe('');
    expect(element('.integration__body').textContent).not.toBe('');
    expect(element('.integration__caption code').textContent).not.toBe('');
  });

  it('renders the control-size matrix for the three densities', () => {
    const rows = Array.from(root.querySelectorAll('.integration__size-row'));
    expect(rows).toHaveLength(3);
    for (const row of rows) {
      expect(row.querySelectorAll('button[solaris-button]')).toHaveLength(3);
    }
  });
});
