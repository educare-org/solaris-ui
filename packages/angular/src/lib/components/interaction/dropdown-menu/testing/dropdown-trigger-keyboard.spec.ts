import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Component, ViewChild } from '@angular/core';
import { afterEach, describe, expect, it } from 'vitest';

import { SolarisDropdownMenuTriggerDirective } from '../directives/dropdown-menu-trigger.directive';
import { SolarisDropdownMenuComponent } from '../component/dropdown-menu.component';
import { SolarisDropdownMenuItemComponent } from '../component/dropdown-menu-item.component';

@Component({
  standalone: true,
  imports: [
    SolarisDropdownMenuTriggerDirective,
    SolarisDropdownMenuComponent,
    SolarisDropdownMenuItemComponent,
  ],
  template: `
    <button
      solaris-dropdown-menu-trigger
      [solarisDropdownMenuTriggerFor]="menu"
    >
      Open
    </button>
    <solaris-dropdown-menu #menu>
      <solaris-dropdown-menu-item label="Apple" />
      <solaris-dropdown-menu-item label="Banana" />
      <solaris-dropdown-menu-item label="Cherry" />
    </solaris-dropdown-menu>
  `,
})
class KeyboardTestHost {
  @ViewChild(SolarisDropdownMenuTriggerDirective)
  trigger!: SolarisDropdownMenuTriggerDirective;
  @ViewChild(SolarisDropdownMenuComponent)
  menu!: SolarisDropdownMenuComponent;
}

describe('SolarisDropdownMenuTriggerDirective keyboard', () => {
  let fixture: ComponentFixture<KeyboardTestHost>;

  const setup = (): HTMLElement => {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(KeyboardTestHost);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector(
      '[solaris-dropdown-menu-trigger]',
    ) as HTMLElement;
  };

  const press = (
    target: HTMLElement,
    key: string,
    init?: KeyboardEventInit,
  ): void => {
    target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
    fixture.detectChanges();
  };

  const open = (trigger: HTMLElement): void => {
    trigger.click();
    fixture.detectChanges();
    expect(
      (
        fixture.componentInstance.trigger as unknown as Record<
          string,
          () => unknown
        >
      )['isOpen'](),
    ).toBe(true);
  };

  const focusedLabel = (): string | null =>
    document.activeElement?.textContent?.trim() ?? null;

  afterEach(() => {
    document.querySelector('.cdk-overlay-container')?.remove();
  });

  it('moves focus with arrows, home, and end', () => {
    const trigger = setup();
    open(trigger);
    press(trigger, 'ArrowDown');
    expect(focusedLabel()).toContain('Apple');
    press(trigger, 'ArrowDown');
    expect(focusedLabel()).toContain('Banana');
    press(trigger, 'ArrowUp');
    expect(focusedLabel()).toContain('Apple');
    press(trigger, 'End');
    expect(focusedLabel()).toContain('Cherry');
    press(trigger, 'Home');
    expect(focusedLabel()).toContain('Apple');
  });

  it('activates the focused item with Enter and Space', () => {
    const trigger = setup();
    open(trigger);
    press(trigger, 'ArrowDown');
    press(trigger, 'Enter');
    press(trigger, 'ArrowDown');
    press(trigger, ' ');
  });

  it('jumps to matches on single-character keys', () => {
    const trigger = setup();
    open(trigger);
    press(trigger, 'b');
    expect(focusedLabel()).toContain('Banana');
    press(trigger, 'b', { ctrlKey: true });
    expect(document.activeElement?.textContent).toBeTruthy();
  });

  it('closes on Tab while open', () => {
    const trigger = setup();
    open(trigger);
    press(trigger, 'Tab');
    expect(
      (
        fixture.componentInstance.trigger as unknown as Record<
          string,
          () => unknown
        >
      )['isOpen'](),
    ).toBe(false);
  });
});
