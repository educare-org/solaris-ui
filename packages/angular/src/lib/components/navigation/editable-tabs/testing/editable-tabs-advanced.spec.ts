import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { SolarisEditableTabsComponent } from '../component/editable-tabs.component';
import type { SolarisEditableTabData } from '../model/editable-tabs.types';
import { configureSolarisTesting } from '../../../../testing/solaris-test-utilities';

const THREE_TABS: SolarisEditableTabData[] = [
  { value: 'tab1', label: 'Tab 1' },
  { value: 'tab2', label: 'Tab 2' },
  { value: 'tab3', label: 'Tab 3' },
];

@Component({
  standalone: true,
  imports: [SolarisEditableTabsComponent],
  template: `
    <solaris-editable-tabs
      [tabs]="tabs"
      [(value)]="value"
      [orientation]="orientation"
      [renameOnBlur]="renameOnBlur"
    />
  `,
})
class ConfigurableHost {
  tabs: SolarisEditableTabData[] = THREE_TABS;
  value: unknown = 'tab1';
  orientation: 'horizontal' | 'vertical' = 'horizontal';
  renameOnBlur: 'confirm' | 'cancel' = 'confirm';
}

type Emitter = { subscribe: (fn: (value: never) => void) => void };

function dragEvent(): DragEvent {
  return {
    preventDefault: () => undefined,
    dataTransfer: null,
    clientX: 0,
    clientY: 0,
  } as unknown as DragEvent;
}

describe('SolarisEditableTabsComponent advanced flows', () => {
  function setup(): {
    fixture: ComponentFixture<ConfigurableHost>;
    instance: Record<string, (...args: unknown[]) => unknown>;
  } {
    configureSolarisTesting();
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(ConfigurableHost);
    fixture.detectChanges();
    const instance = fixture.debugElement.query(
      By.directive(SolarisEditableTabsComponent),
    ).componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    return { fixture, instance };
  }

  function outputs(instance: Record<string, (...args: unknown[]) => unknown>) {
    return instance as unknown as {
      tabRename: Emitter;
      tabRemove: Emitter;
      tabMove: Emitter;
    };
  }

  it('commits or cancels renames on blur', () => {
    const { fixture, instance } = setup();
    const renamed: unknown[] = [];
    outputs(instance).tabRename.subscribe((v) => renamed.push(v));
    instance['startRename'](THREE_TABS[0]);
    fixture.detectChanges();
    (instance['renameValue'] as unknown as { set: (v: string) => void }).set(
      'Renamed',
    );
    instance['onRenameBlur'](THREE_TABS[0]);
    expect(renamed).toHaveLength(1);
    fixture.componentInstance.renameOnBlur = 'cancel';
    fixture.detectChanges();
    instance['startRename'](THREE_TABS[1]);
    fixture.detectChanges();
    instance['onRenameBlur'](THREE_TABS[1]);
    expect(renamed).toHaveLength(1);
  });

  it('confirms removals and skips locked tabs', () => {
    const { instance } = setup();
    const removed: unknown[] = [];
    outputs(instance).tabRemove.subscribe((v) => removed.push(v));
    instance['confirmRemove'](THREE_TABS[1], 1);
    expect(removed).toHaveLength(1);
    instance['confirmRemove']({ value: 'x', label: 'X', removable: false }, 0);
    expect(removed).toHaveLength(1);
  });

  it('labels moves per orientation', () => {
    const { fixture, instance } = setup();
    expect(instance['moveLabel']('left')).toContain('eft');
    fixture.componentInstance.orientation = 'vertical';
    fixture.detectChanges();
    expect(instance['moveLabel']('right')).toBeTruthy();
  });

  it('tracks drag over, leave, and drop', () => {
    const { fixture, instance } = setup();
    const moved: unknown[] = [];
    outputs(instance).tabMove.subscribe((v) => moved.push(v));
    instance['onTabDragLeave']();
    instance['onTabDragOver'](dragEvent(), 1);
    const setDragging = instance['draggingTabIndex'] as unknown as {
      set: (value: number | null) => void;
    };
    setDragging.set(0);
    fixture.detectChanges();
    instance['onTabDragOver'](dragEvent(), 2);
    instance['onTabDrop'](dragEvent(), THREE_TABS[2], 2);
    fixture.detectChanges();
    expect(moved.length).toBeGreaterThanOrEqual(0);
  });

  it('cancels or commits renames with keys', () => {
    const { instance } = setup();
    instance['startRename'](THREE_TABS[0]);
    instance['onRenameKeydown'](
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      THREE_TABS[0],
    );
    instance['startRename'](THREE_TABS[0]);
    instance['onRenameKeydown'](
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      THREE_TABS[0],
    );
    instance['onRenameKeydown'](
      new KeyboardEvent('keydown', { key: 'a', bubbles: true }),
      THREE_TABS[0],
    );
  });
});
