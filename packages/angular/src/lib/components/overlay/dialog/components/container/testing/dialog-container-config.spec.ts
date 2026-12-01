import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Component } from '@angular/core';
import { describe, expect, it } from 'vitest';

import { configureSolarisTesting } from '../../../../../../testing/solaris-test-utilities';
import { provideSolaris } from '../../../../../../providers/provide-solaris';
import { SOLARIS_BUILT_IN_ICONS } from '../../../../../../services/icon/icons/solaris-built-in-icons';
import { SolarisDialogContainerComponent } from '../component/dialog-container.component';
import { SolarisDialogRef } from '../../../service/dialog-ref';
import { SOLARIS_DIALOG_REF } from '../../../token/dialog-data.token';
import type {
  SolarisDialogOptions,
  SolarisDialogComponentConfig,
} from '../../root/model/dialog.types';

function createDialogRef(): SolarisDialogRef<unknown> {
  return new SolarisDialogRef<unknown>('test-dialog-id');
}

function createSimpleFixture(
  options: SolarisDialogOptions,
): ComponentFixture<SolarisDialogContainerComponent> {
  configureSolarisTesting();
  TestBed.configureTestingModule({
    providers: [
      ...provideSolaris({ icons: { extraIcons: SOLARIS_BUILT_IN_ICONS } }),
      { provide: SOLARIS_DIALOG_REF, useValue: createDialogRef() },
    ],
  });
  const fixture = TestBed.createComponent(SolarisDialogContainerComponent);
  fixture.componentRef.setInput('simpleOptions', options);
  fixture.detectChanges();
  return fixture;
}

@Component({
  standalone: true,
  template: '<p>External Component</p>',
})
class ExternalTestComponent {}

function createExternalFixture(
  config?: SolarisDialogComponentConfig,
): ComponentFixture<SolarisDialogContainerComponent> {
  configureSolarisTesting();
  TestBed.configureTestingModule({
    providers: [
      ...provideSolaris({ icons: { extraIcons: SOLARIS_BUILT_IN_ICONS } }),
      { provide: SOLARIS_DIALOG_REF, useValue: createDialogRef() },
    ],
  });
  const fixture = TestBed.createComponent(SolarisDialogContainerComponent);
  fixture.componentRef.setInput('externalComponent', ExternalTestComponent);
  if (config) {
    fixture.componentRef.setInput('externalComponentConfig', config);
  }
  fixture.detectChanges();
  return fixture;
}

describe('SolarisDialogContainerComponent sheet and density', () => {
  for (const placement of ['top', 'bottom', 'left', 'right'] as const) {
    it(`renders sheet placement ${placement}`, () => {
      const hostEl = createSimpleFixture({
        title: 'Sheet',
        sheet: true,
        placement,
      }).nativeElement as HTMLElement;
      expect(hostEl.getAttribute('data-placement')).toBe(placement);
    });
  }

  it('keeps placement when sheet goes fullscreen', () => {
    const hostEl = createSimpleFixture({
      title: 'Sheet',
      sheet: true,
      placement: 'bottom',
      fullscreen: true,
    }).nativeElement as HTMLElement;
    expect(hostEl.getAttribute('data-fullscreen')).not.toBeNull();
    expect(hostEl.getAttribute('data-placement')).toBe('bottom');
  });

  it('applies radius, backdrop, and density from simple options', () => {
    const hostEl = createSimpleFixture({
      title: 'Sheet',
      radius: 'sm',
      backdrop: false,
      density: 'compact',
    }).nativeElement as HTMLElement;
    expect(hostEl.getAttribute('data-radius')).toBe('sm');
    expect(hostEl.getAttribute('data-backdrop')).toBe('false');
    expect(hostEl.getAttribute('data-density')).toBe('compact');
  });

  it('falls back to external component config values', () => {
    const hostEl = createExternalFixture({
      radius: 'sm',
      density: 'compact',
      backdrop: false,
      placement: 'left',
      sheet: true,
    }).nativeElement as HTMLElement;
    expect(hostEl.getAttribute('data-radius')).toBe('sm');
    expect(hostEl.getAttribute('data-density')).toBe('compact');
    expect(hostEl.getAttribute('data-backdrop')).toBe('false');
    expect(hostEl.getAttribute('data-placement')).toBe('left');
  });

  it('uses defaults without any radius or density source', () => {
    const hostEl = createExternalFixture().nativeElement as HTMLElement;
    expect(hostEl.getAttribute('data-radius')).toBe('lg');
    expect(hostEl.getAttribute('data-placement')).toBe('center');
  });
});
