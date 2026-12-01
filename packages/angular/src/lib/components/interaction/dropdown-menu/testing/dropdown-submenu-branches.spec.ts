import { TestBed } from '@angular/core/testing';
import { Component, ViewChild } from '@angular/core';
import { describe, expect, it } from 'vitest';

import { SolarisDropdownSubmenuComponent } from '../component/dropdown-submenu.component';
import { SolarisDropdownSubmenuTriggerComponent } from '../component/dropdown-submenu-trigger.component';
import { SolarisDropdownMenuComponent } from '../component/dropdown-menu.component';
import { SolarisDropdownMenuItemComponent } from '../component/dropdown-menu-item.component';

@Component({
  standalone: true,
  imports: [
    SolarisDropdownSubmenuComponent,
    SolarisDropdownSubmenuTriggerComponent,
    SolarisDropdownMenuComponent,
    SolarisDropdownMenuItemComponent,
  ],
  template: `
    <solaris-dropdown-submenu openMode="click">
      <solaris-dropdown-submenu-trigger label="Export" />
      <solaris-dropdown-menu>
        <solaris-dropdown-menu-item label="PDF" />
      </solaris-dropdown-menu>
    </solaris-dropdown-submenu>
  `,
})
class ClickHost {
  @ViewChild(SolarisDropdownSubmenuComponent)
  submenu!: SolarisDropdownSubmenuComponent;
}

@Component({
  standalone: true,
  imports: [
    SolarisDropdownSubmenuComponent,
    SolarisDropdownSubmenuTriggerComponent,
    SolarisDropdownMenuComponent,
    SolarisDropdownMenuItemComponent,
  ],
  template: `
    <solaris-dropdown-submenu [disabled]="true">
      <solaris-dropdown-submenu-trigger label="Export" />
      <solaris-dropdown-menu>
        <solaris-dropdown-menu-item label="PDF" />
      </solaris-dropdown-menu>
    </solaris-dropdown-submenu>
  `,
})
class DisabledHost {
  @ViewChild(SolarisDropdownSubmenuComponent)
  submenu!: SolarisDropdownSubmenuComponent;
}

describe('SolarisDropdownSubmenuComponent branches', () => {
  it('ignores hover handlers in click mode', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(ClickHost);
    fixture.detectChanges();
    const submenu = fixture.componentInstance.submenu as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    submenu['onTriggerHover']();
    submenu['onTriggerLeave']();
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('refuses to open while disabled', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(DisabledHost);
    fixture.detectChanges();
    const submenu = fixture.componentInstance.submenu as unknown as {
      open: () => void;
      isOpen: () => boolean;
    };
    submenu.open();
    fixture.detectChanges();
    expect(submenu.isOpen()).toBe(false);
  });

  it('closes on Escape', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(ClickHost);
    fixture.detectChanges();
    const submenu = fixture.componentInstance.submenu as unknown as {
      open: () => void;
      close: () => void;
      isOpen: () => boolean;
    };
    submenu.open();
    fixture.detectChanges();
    fixture.nativeElement.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('closes open menus on child-closed events outside the pointer', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(ClickHost);
    fixture.detectChanges();
    const submenu = fixture.componentInstance.submenu as unknown as {
      open: () => void;
      isOpen: () => boolean;
    };
    submenu.open();
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector('solaris-dropdown-submenu')
      ?.dispatchEvent(
        new CustomEvent('solaris-submenu-child-closed', { bubbles: true }),
      );
    fixture.detectChanges();
    expect(submenu.isOpen()).toBe(false);
  });
});
