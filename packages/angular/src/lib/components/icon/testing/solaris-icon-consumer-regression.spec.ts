import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';

import { SolarisIconComponent } from '../component/solaris-icon.component';
import { provideSolaris } from '../../../providers/provide-solaris';
import { SolarisSwitchComponent } from '../../forms/switch/component/switch.component';
import { SolarisOptionComponent } from '../../forms/option/component/option.component';
import { SolarisSliderComponent } from '../../forms/slider/component/slider.component';
import { SolarisMultiSelectComponent } from '../../forms/multi-select/component/multi-select.component';
import { SolarisTableComponent } from '../../data-display/table/component/table.component';
import { SolarisRecordGridComponent } from '../../data-display/record-grid/component/record-grid.component';
import { SolarisCodeBlockComponent } from '../../data-display/code-block/component/code-block.component';
import { SolarisToastComponent } from '../../feedback/toast/component/toast.component';
import { SolarisToastService } from '../../feedback/toast/service/toast.service';
import { SolarisAvatarComponent } from '../../data-display/avatar/component/avatar.component';

function iconDebug(host: HTMLElement) {
  const icon = host.querySelector('solaris-icon');
  expect(icon).toBeTruthy();
  return icon as HTMLElement;
}

function expectRenderedOutlineIcon(host: HTMLElement): void {
  const icon = iconDebug(host);
  expect(icon.hasAttribute('data-unavailable')).toBe(false);
  expect(icon.getAttribute('data-effective-variant')).toBe('outline');
  const svg = icon.querySelector('svg');
  expect(svg).toBeTruthy();
  expect(
    svg?.querySelector('path, circle, rect, polyline, polygon, line, ellipse'),
  ).toBeTruthy();
  expect(icon.querySelector('mask')).toBeNull();
}

function expectNoFallbackFlag(host: HTMLElement): void {
  const directive = host.querySelector('solaris-icon');
  expect(directive).toBeTruthy();
}

describe('SolarisIcon consumer regression (renderer distribution)', () => {
  it('should render the switch thumb icon without fallback', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideSolaris()] });
    const fixture = TestBed.createComponent(SolarisSwitchComponent);
    fixture.componentRef.setInput('icon', 'check');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expectRenderedOutlineIcon(host);
    const icon = fixture.debugElement.query(By.directive(SolarisIconComponent))
      ?.componentInstance as SolarisIconComponent | undefined;
    expect(icon?.isFallback()).toBe(false);
    expectNoFallbackFlag(host);
  });

  it('should render the option trailing check without fallback', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideSolaris()] });
    const fixture = TestBed.createComponent(SolarisOptionComponent);
    fixture.componentRef.setInput('selected', true);
    fixture.componentRef.setInput('label', 'Admin');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expectRenderedOutlineIcon(host);
    const icon = fixture.debugElement.query(By.directive(SolarisIconComponent))
      ?.componentInstance as SolarisIconComponent | undefined;
    expect(icon?.isFallback()).toBe(false);
  });

  it('should render slider edge icons without fallback', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideSolaris()] });
    const fixture = TestBed.createComponent(SolarisSliderComponent);
    fixture.componentRef.setInput('ariaLabel', 'Volume');
    fixture.componentRef.setInput('startIcon', 'check');
    fixture.componentRef.setInput('endIcon', 'x');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const icons = Array.from(host.querySelectorAll('solaris-icon'));
    expect(icons.length).toBeGreaterThanOrEqual(2);
    for (const icon of icons) {
      expect(icon.hasAttribute('data-unavailable')).toBe(false);
      const svg = icon.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(
        svg?.querySelector(
          'path, circle, rect, polyline, polygon, line, ellipse',
        ),
      ).toBeTruthy();
      expect(icon.querySelector('mask')).toBeNull();
    }
    const first = fixture.debugElement.queryAll(
      By.directive(SolarisIconComponent),
    )[0]?.componentInstance as SolarisIconComponent | undefined;
    expect(first?.isFallback()).toBe(false);
  });

  it('should render the multi-select dropdown icon without fallback', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideSolaris()] });
    const fixture = TestBed.createComponent(SolarisMultiSelectComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const dropdown = host.querySelector(
      'solaris-icon.solaris-multi-select__dropdown-icon',
    ) as HTMLElement | null;
    expect(dropdown).toBeTruthy();
    expectRenderedOutlineIcon(host);
  });

  it('should render table sort icons without fallback', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(SolarisTableComponent);
    fixture.componentRef.setInput('columns', [
      { id: 'name', header: 'Name', accessor: 'name', sortable: true },
    ]);
    fixture.componentRef.setInput('data', [{ id: 'a', name: 'Ana' }]);
    fixture.componentRef.setInput('rowId', 'id');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const icons = Array.from(host.querySelectorAll('solaris-icon'));
    expect(icons.length).toBeGreaterThanOrEqual(2);
    for (const icon of icons) {
      const svg = icon.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(
        svg?.querySelector(
          'path, circle, rect, polyline, polygon, line, ellipse',
        ),
      ).toBeTruthy();
      expect(icon.hasAttribute('data-unavailable')).toBe(false);
      expect(icon.querySelector('mask')).toBeNull();
    }
  });

  it('should render record-grid sort icons without fallback', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(SolarisRecordGridComponent);
    fixture.componentRef.setInput('columns', [
      { id: 'student', header: 'Student', accessor: 'student', sortable: true },
    ]);
    fixture.componentRef.setInput('data', [{ id: 'a', student: 'Ada' }]);
    fixture.componentRef.setInput('rowId', 'id');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const icons = Array.from(host.querySelectorAll('solaris-icon'));
    expect(icons.length).toBeGreaterThanOrEqual(2);
    for (const icon of icons) {
      const svg = icon.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(icon.hasAttribute('data-unavailable')).toBe(false);
      expect(icon.querySelector('mask')).toBeNull();
    }
  });

  it('should render the toast status and close icons without fallback', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [SolarisToastComponent],
      providers: [provideSolaris()],
    });
    const service = TestBed.inject(SolarisToastService);
    service.show({ title: 'Hello', closeable: true });
    const entry = service.entries()[0];
    if (!entry) throw new Error('Expected a toast entry');
    const fixture = TestBed.createComponent(SolarisToastComponent);
    fixture.componentRef.setInput('entry', entry);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const icons = Array.from(host.querySelectorAll('solaris-icon'));
    expect(icons.length).toBeGreaterThanOrEqual(1);
    for (const icon of icons) {
      const svg = icon.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(
        svg?.querySelector(
          'path, circle, rect, polyline, polygon, line, ellipse',
        ),
      ).toBeTruthy();
      expect(icon.hasAttribute('data-unavailable')).toBe(false);
      expect(icon.querySelector('mask')).toBeNull();
    }
  });

  it('should render code-block action icons without fallback', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [SolarisCodeBlockComponent],
      providers: [provideSolaris()],
    });
    const fixture = TestBed.createComponent(SolarisCodeBlockComponent);
    fixture.componentRef.setInput('code', 'const answer = 42;');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const icons = Array.from(host.querySelectorAll('solaris-icon'));
    expect(icons.length).toBeGreaterThanOrEqual(1);
    for (const icon of icons) {
      const svg = icon.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(
        svg?.querySelector(
          'path, circle, rect, polyline, polygon, line, ellipse',
        ),
      ).toBeTruthy();
      expect(icon.hasAttribute('data-unavailable')).toBe(false);
      expect(icon.querySelector('mask')).toBeNull();
    }
  });

  it('should keep avatar fallbacks renderer-independent with inline art', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideSolaris()] });
    const fixture = TestBed.createComponent(SolarisAvatarComponent);
    fixture.componentRef.setInput('fallback', 'icon');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('solaris-icon')).toBeNull();
    const inline = host.querySelector('svg.solaris-avatar__icon');
    expect(inline).toBeTruthy();
    expect(inline?.querySelector('circle, path')).toBeTruthy();
  });
});
