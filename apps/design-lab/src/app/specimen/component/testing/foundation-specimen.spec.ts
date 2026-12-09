import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  provideSolarisTesting,
  SolarisTranslateService,
} from '@solaris-ui/angular';

import { FoundationSpecimen } from '../foundation-specimen';
import { LAB_TRANSLATIONS } from '../../../translation';

describe('FoundationSpecimen', () => {
  let fixture: ComponentFixture<FoundationSpecimen>;
  let root: HTMLElement;

  function element<T extends HTMLElement = HTMLElement>(selector: string): T {
    const found = root.querySelector<T>(selector);
    if (!found) throw new Error(`Missing test element: ${selector}`);
    return found;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FoundationSpecimen],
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
    fixture = TestBed.createComponent(FoundationSpecimen);
    fixture.componentRef.setInput('specimenId', 'test-specimen');
    root = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('renders a labelled, editable field with associated help text', () => {
    const input = element<HTMLInputElement>('#test-specimen-name');

    expect(element('h3').textContent).toBe('A place for good work.');
    expect(input.value).toBe('Orbital workspace');
    expect(input.disabled).toBe(false);
    expect(input.readOnly).toBe(false);
    expect(
      element<HTMLLabelElement>('label[for="test-specimen-name"]').control,
    ).toBe(input);
    expect(input.getAttribute('aria-describedby')).toBe('test-specimen-hint');
    expect(element('#test-specimen-hint').textContent).toBe(
      'Visible to everyone in your workspace.',
    );
    expect(element('[role="status"]').textContent?.trim()).toBe('');
  });

  it('updates label and hint associations when its instance identifier changes', () => {
    fixture.componentRef.setInput('specimenId', 'another-specimen');
    fixture.detectChanges();

    const input = element<HTMLInputElement>('#another-specimen-name');
    expect(
      element<HTMLLabelElement>('label[for="another-specimen-name"]').control,
    ).toBe(input);
    expect(input.getAttribute('aria-describedby')).toBe(
      'another-specimen-hint',
    );
    expect(element('#another-specimen-hint').textContent).not.toBe('');
    expect(root.querySelector('#test-specimen-name')).toBeNull();
    expect(root.querySelector('#test-specimen-hint')).toBeNull();
  });

  it('announces saving and clears saved state when the name is edited', () => {
    const save = element<HTMLButtonElement>(
      '.specimen__actions button:first-child',
    );
    const input = element<HTMLInputElement>('#test-specimen-name');
    save.click();
    fixture.detectChanges();

    expect(save.textContent?.trim()).toBe('Changes saved');
    expect(element('[role="status"]').textContent?.trim()).toBe(
      'Changes saved',
    );

    input.value = 'Edited workspace';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(input.value).toBe('Edited workspace');
    expect(save.textContent?.trim()).toBe('Save changes');
    expect(element('[role="status"]').textContent?.trim()).toBe('');
  });

  it('toggles preview state with pressed semantics and a live announcement', () => {
    const preview = element<HTMLButtonElement>(
      '.specimen__actions button:nth-child(2)',
    );

    expect(preview.getAttribute('aria-pressed')).toBe('false');
    preview.focus();
    preview.click();
    fixture.detectChanges();

    expect(document.activeElement).toBe(preview);
    expect(preview.getAttribute('aria-pressed')).toBe('true');
    expect(element('[role="status"]').textContent?.trim()).toBe(
      'This is a foundation specimen, not a production component.',
    );

    preview.click();
    fixture.detectChanges();
    expect(preview.getAttribute('aria-pressed')).toBe('false');
    expect(element('[role="status"]').textContent?.trim()).toBe('');
  });

  it('prioritizes the saved announcement without discarding preview state', () => {
    const preview = element<HTMLButtonElement>(
      '.specimen__actions button:nth-child(2)',
    );
    preview.click();
    element('.specimen__actions button:first-child').click();
    fixture.detectChanges();

    expect(preview.getAttribute('aria-pressed')).toBe('true');
    expect(element('[role="status"]').textContent?.trim()).toBe(
      'Changes saved',
    );

    element('input:not([type])').dispatchEvent(
      new Event('input', { bubbles: true }),
    );
    fixture.detectChanges();

    expect(preview.getAttribute('aria-pressed')).toBe('true');
    expect(element('[role="status"]').textContent).toContain(
      'not a production component',
    );
  });

  it('uses native checkbox behavior and prevents activation of the disabled action', () => {
    const checkbox = element<HTMLInputElement>('input[type="checkbox"]');
    const disabled = element<HTMLButtonElement>('button[disabled]');
    const input = element<HTMLInputElement>('#test-specimen-name');

    expect(checkbox.checked).toBe(true);
    expect(checkbox.labels?.[0].textContent?.trim()).toBe(
      'Send a weekly activity summary',
    );
    checkbox.click();
    expect(checkbox.checked).toBe(false);
    checkbox.click();
    expect(checkbox.checked).toBe(true);

    input.focus();
    disabled.focus();
    expect(document.activeElement).toBe(input);
    expect(disabled.disabled).toBe(true);
    disabled.click();
    fixture.detectChanges();
    expect(element('[role="status"]').textContent?.trim()).toBe('');
    expect(
      element('.specimen__actions button:nth-child(2)').getAttribute(
        'aria-pressed',
      ),
    ).toBe('false');
    expect(
      element('.specimen__actions button:first-child').textContent?.trim(),
    ).toBe('Save changes');
    for (const button of root.querySelectorAll<HTMLButtonElement>('button')) {
      expect(button.type).toBe('button');
    }
  });

  it.each([
    [
      'pt-BR',
      'Um lugar para trabalhar bem.',
      'Nome da área de trabalho',
      'Visível para todos na sua área de trabalho.',
      'Enviar um resumo semanal de atividades',
      'Alterações salvas',
      'Esta é uma amostra de fundamentos, não um componente de produção.',
    ],
    [
      'es-419',
      'Un lugar para trabajar bien.',
      'Nombre del espacio de trabajo',
      'Visible para todos en tu espacio de trabajo.',
      'Enviar un resumen semanal de actividad',
      'Cambios guardados',
      'Esta es una muestra de fundamentos, no un componente de producción.',
    ],
    [
      'en-US',
      'A place for good work.',
      'Workspace name',
      'Visible to everyone in your workspace.',
      'Send a weekly activity summary',
      'Changes saved',
      'This is a foundation specimen, not a production component.',
    ],
  ] as const)(
    'updates accessible content and announcements for %s without losing interaction state or focus',
    (locale, title, label, hint, checkboxLabel, saved, previewMessage) => {
      const preview = element<HTMLButtonElement>(
        '.specimen__actions button:nth-child(2)',
      );
      preview.click();
      element('.specimen__actions button:first-child').click();
      fixture.detectChanges();
      const input = element<HTMLInputElement>('#test-specimen-name');
      input.focus();

      TestBed.inject(SolarisTranslateService).setLocale(locale);
      fixture.detectChanges();

      expect(element('h3').textContent).toBe(title);
      const inputLabel = element<HTMLLabelElement>(
        'label[for="test-specimen-name"]',
      );
      expect(inputLabel.textContent).toBe(label);
      expect(inputLabel.control).toBe(input);
      expect(input.getAttribute('aria-describedby')).toBe('test-specimen-hint');
      expect(element('#test-specimen-hint').textContent).toBe(hint);
      expect(
        element<HTMLInputElement>(
          'input[type="checkbox"]',
        ).labels?.[0].textContent?.trim(),
      ).toBe(checkboxLabel);
      expect(element('[role="status"]').textContent?.trim()).toBe(saved);
      expect(preview.getAttribute('aria-pressed')).toBe('true');
      expect(document.activeElement).toBe(input);
      expect(root.textContent).not.toContain('design-lab.');

      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();

      expect(element('[role="status"]').textContent?.trim()).toBe(
        previewMessage,
      );
      expect(preview.getAttribute('aria-pressed')).toBe('true');
      expect(element<HTMLButtonElement>('button[disabled]').disabled).toBe(
        true,
      );
    },
  );
});
