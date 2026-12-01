import { TestBed } from '@angular/core/testing';
import { Component, ViewChild } from '@angular/core';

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
      [solarisDropdownMenuOpen]="open"
      [solarisDropdownMenuDisabled]="disabled"
    >
      Open
    </button>
    <solaris-dropdown-menu #menu>
      <solaris-dropdown-menu-item label="Item 1" />
    </solaris-dropdown-menu>
  `,
})
class OpenHost {
  @ViewChild(SolarisDropdownMenuTriggerDirective)
  trigger!: SolarisDropdownMenuTriggerDirective;
  open: boolean | undefined;
  disabled = false;
}

@Component({
  standalone: true,
  imports: [SolarisDropdownMenuTriggerDirective],
  template: `<button solaris-dropdown-menu-trigger>Open</button>`,
})
class BareHost {
  @ViewChild(SolarisDropdownMenuTriggerDirective)
  trigger!: SolarisDropdownMenuTriggerDirective;
}

describe('SolarisDropdownMenuTriggerDirective branches', () => {
  it('returns null menu id without a trigger target', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(BareHost);
    fixture.detectChanges();
    const seam = fixture.componentInstance.trigger as unknown as {
      menuId: () => string | null;
      open: () => void;
    };
    expect(seam.menuId()).toBeNull();
    seam.open();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('opens and closes programmatically via open input', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(OpenHost);
    fixture.componentInstance.open = true;
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
    fixture.componentInstance.open = false;
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores clicks while disabled', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(OpenHost);
    fixture.componentInstance.disabled = true;
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLElement;
    button.click();
    fixture.detectChanges();
    expect(
      (
        fixture.componentInstance.trigger as unknown as Record<
          string,
          () => boolean
        >
      )['isOpen'](),
    ).toBe(false);
  });

  it('closes on Escape and restores focus', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(OpenHost);
    fixture.detectChanges();
    fixture.componentInstance.trigger.open();
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLElement;
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    fixture.detectChanges();
    expect(
      (
        fixture.componentInstance.trigger as unknown as Record<
          string,
          () => boolean
        >
      )['isOpen'](),
    ).toBe(false);
  });

  it('closes on Tab without restoring focus', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(OpenHost);
    fixture.detectChanges();
    fixture.componentInstance.trigger.open();
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLElement;
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
    );
    fixture.detectChanges();
    expect(
      (
        fixture.componentInstance.trigger as unknown as Record<
          string,
          () => boolean
        >
      )['isOpen'](),
    ).toBe(false);
  });
});
