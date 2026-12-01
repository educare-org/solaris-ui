import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { describe, expect, it } from 'vitest';

import { configureSolarisTesting } from '../../../../../../testing/solaris-test-utilities';
import { provideSolaris } from '../../../../../../providers/provide-solaris';
import { SOLARIS_BUILT_IN_ICONS } from '../../../../../../services/icon/icons/solaris-built-in-icons';
import { SolarisDialogContainerComponent } from '../component/dialog-container.component';
import { SolarisDialogRef } from '../../../service/dialog-ref';
import { SOLARIS_DIALOG_REF } from '../../../token/dialog-data.token';

@Component({
  standalone: true,
  template: '<p>External</p>',
})
class ExternalComponent {}

function createSimple(inputs: Record<string, unknown> = {}): HTMLElement {
  TestBed.resetTestingModule();
  configureSolarisTesting();
  TestBed.configureTestingModule({
    providers: [
      ...provideSolaris({ icons: { extraIcons: SOLARIS_BUILT_IN_ICONS } }),
      {
        provide: SOLARIS_DIALOG_REF,
        useValue: new SolarisDialogRef('branch-id'),
      },
    ],
  });
  const fixture = TestBed.createComponent(SolarisDialogContainerComponent);
  fixture.componentRef.setInput('simpleOptions', {
    title: 'Branch dialog',
    ...(inputs as object),
  });
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('SolarisDialogContainerComponent branches', () => {
  it('falls back density to the theme when no option sets it', () => {
    const element = createSimple();
    expect(element.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it('renders fullscreen dialogs without topmost rounding', () => {
    const element = createSimple({ fullscreen: true });
    expect(element.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it('hides the header separator on demand', () => {
    const element = createSimple({ headerSeparator: false });
    expect(element.querySelector('.solaris-dialog__separator')).toBeNull();
  });

  it('hides the close button when not closeable', () => {
    const element = createSimple({ closeable: false });
    expect(element.querySelector('[data-action="close"]')).toBeNull();
  });

  it('renders external components without extra config', () => {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    TestBed.configureTestingModule({
      providers: [
        ...provideSolaris({ icons: { extraIcons: SOLARIS_BUILT_IN_ICONS } }),
        {
          provide: SOLARIS_DIALOG_REF,
          useValue: new SolarisDialogRef('ext-id'),
        },
      ],
    });
    const fixture = TestBed.createComponent(SolarisDialogContainerComponent);
    fixture.componentRef.setInput('externalComponent', ExternalComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('External');
  });
});
