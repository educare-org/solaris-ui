import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { describe, expect, it } from 'vitest';

import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';
import { SolarisDropdownMenuItemComponent } from '../component/dropdown-menu-item.component';

@Component({
  standalone: true,
  imports: [SolarisDropdownMenuItemComponent],
  template: `<solaris-dropdown-menu-item
    label="Save"
    description="Saves the file"
    shortcut="Ctrl+S"
    icon="save"
    type="checkbox"
    [checked]="true"
  />`,
})
class FullHost {}

@Component({
  standalone: true,
  imports: [SolarisDropdownMenuItemComponent],
  template: `<solaris-dropdown-menu-item
    labelKey="custom.save"
    descriptionKey="custom.desc"
    [disabled]="true"
  />`,
})
class KeysHost {}

describe('SolarisDropdownMenuItemComponent branches', () => {
  it('renders description, shortcut, icon and checked state', () => {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    const fixture = TestBed.createComponent(FullHost);
    fixture.detectChanges();
    const element = fixture.nativeElement.querySelector(
      'solaris-dropdown-menu-item',
    ) as HTMLElement;
    expect(element.textContent).toContain('Saves the file');
    expect(element.textContent).toContain('Ctrl+S');
    expect(element.getAttribute('aria-checked')).toBe('true');
  });

  it('resolves key-based labels with fallbacks', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: {
            translations: {
              'en-US': {
                'custom.save': 'Salvar',
                'custom.desc': 'Salva o arquivo',
              },
            },
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(KeysHost);
    fixture.detectChanges();
    const element = fixture.nativeElement.querySelector(
      'solaris-dropdown-menu-item',
    ) as HTMLElement;
    expect(element.textContent).toContain('Salvar');
    expect(element.textContent).toContain('Salva o arquivo');
    expect(element.hasAttribute('data-disabled')).toBe(true);
  });
});
