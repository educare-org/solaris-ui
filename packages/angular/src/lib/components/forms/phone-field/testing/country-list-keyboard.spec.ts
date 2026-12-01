import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { SolarisPhoneCountryListComponent } from '../component/country-list.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';
import type { SolarisCountry } from '../model/country.types';

const COUNTRIES: SolarisCountry[] = [
  { code: 'BR', callingCode: '55', name: 'Brazil', flag: '' },
  { code: 'US', callingCode: '1', name: 'United States', flag: '' },
  { code: 'PT', callingCode: '351', name: 'Portugal', flag: '' },
];

@Component({
  standalone: true,
  imports: [SolarisPhoneCountryListComponent],
  template: `
    <solaris-phone-country-list
      [countries]="countries"
      [selectedCode]="'BR'"
    ></solaris-phone-country-list>
  `,
})
class KeysHost {
  countries = COUNTRIES;
}

describe('SolarisPhoneCountryListComponent keyboard', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [KeysHost],
      providers: [provideZonelessChangeDetection(), provideSolarisTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(KeysHost);
    fixture.detectChanges();
    const debug = fixture.debugElement.query(
      By.directive(SolarisPhoneCountryListComponent),
    );
    const component = debug.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    const list = debug.query(By.css('.solaris-phone-country-list__list'))
      .nativeElement as HTMLElement;
    const search = debug.query(
      By.css('input.solaris-phone-country-list__search-input'),
    ).nativeElement as HTMLInputElement;
    return { fixture, component, list, search };
  }

  function key(target: HTMLElement, key: string): void {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  }

  it('moves and selects through search shortcuts', async () => {
    const { fixture, component, search } = await setup();
    const selected: unknown[] = [];
    const closed: unknown[] = [];
    (
      component as unknown as {
        countrySelected: { subscribe: (fn: (v: unknown) => void) => void };
        closeRequest: { subscribe: (fn: () => void) => void };
      }
    ).countrySelected.subscribe((v) => selected.push(v));
    (
      component as unknown as {
        closeRequest: { subscribe: (fn: () => void) => void };
      }
    ).closeRequest.subscribe(() => closed.push(true));
    key(search, 'ArrowDown');
    key(search, 'ArrowUp');
    key(search, 'Enter');
    expect(selected.length).toBeGreaterThan(0);
    key(search, 'Escape');
    fixture.detectChanges();
    key(search, 'Tab');
    expect(closed.length).toBeGreaterThan(0);
  });

  it('activates list options with keys and clicks', async () => {
    const { fixture, list } = await setup();
    key(list, 'ArrowDown');
    key(list, 'ArrowUp');
    key(list, 'Home');
    key(list, 'End');
    key(list, 'Enter');
    key(list, ' ');
    key(list, 'Escape');
    key(list, 'Tab');
    key(list, 'x');
    fixture.detectChanges();
    const option = list.querySelector(
      '[data-country-index="1"]',
    ) as HTMLElement;
    option.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const empty = document.createElement('div');
    list.appendChild(empty);
    try {
      empty.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    } finally {
      empty.remove();
    }
    fixture.detectChanges();
  });
});
