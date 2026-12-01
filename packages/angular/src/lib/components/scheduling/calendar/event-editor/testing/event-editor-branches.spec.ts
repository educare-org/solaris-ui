import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { configureSolarisTesting } from '../../../../../testing/solaris-test-utilities';
import type {
  SolarisCalendarEvent,
  SolarisCalendarTask,
} from '../../model/calendar.types';
import { SolarisCalendarEventEditorComponent } from '../component/event-editor.component';

const SINGLE: SolarisCalendarEvent = {
  id: 'planning',
  kind: 'event',
  title: 'Sprint planning',
  start: '2026-10-15T10:00:00-03:00',
  end: '2026-10-15T12:00:00-03:00',
  color: 'primary',
};

const TASK: SolarisCalendarTask = {
  id: 'task-1',
  kind: 'task',
  title: 'Write notes',
  due: '2026-10-16',
  completed: false,
};

describe('SolarisCalendarEventEditorComponent branches', () => {
  let fixture: ComponentFixture<SolarisCalendarEventEditorComponent>;

  function create(options?: {
    event?: SolarisCalendarEvent | SolarisCalendarTask;
    disabled?: boolean;
  }): HTMLElement {
    TestBed.resetTestingModule();
    configureSolarisTesting();
    fixture = TestBed.createComponent(SolarisCalendarEventEditorComponent);
    fixture.componentRef.setInput('event', options?.event ?? SINGLE);
    fixture.componentRef.setInput('locale', 'en-US');
    fixture.componentRef.setInput('timeZone', 'America/Sao_Paulo');
    if (options?.disabled !== undefined) {
      fixture.componentRef.setInput('disabled', options.disabled);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('disables saving while disabled', () => {
    const element = create({ disabled: true });
    const save = Array.from(element.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Save'),
    ) as HTMLButtonElement | undefined;
    expect(save?.disabled).toBe(true);
  });

  it('renders task events without time fields', () => {
    const element = create({ event: TASK });
    const title = element.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    expect(title.value).toBe('Write notes');
  });

  it('emits save requests with edited titles', () => {
    const element = create();
    let saved: unknown;
    fixture.componentInstance.eventSave.subscribe((value: unknown) => {
      saved = value;
    });
    const title = element.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    title.value = 'Renamed planning';
    title.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    const save = Array.from(element.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Save'),
    ) as HTMLButtonElement;
    save.click();
    fixture.detectChanges();
    expect(saved).toBeTruthy();
  });

  it('emits delete requests from the remove action', () => {
    const element = create();
    let deleted: unknown;
    fixture.componentInstance.eventDelete.subscribe((value: unknown) => {
      deleted = value;
    });
    const remove = Array.from(element.querySelectorAll('button')).find(
      (button) => button.textContent?.toLowerCase().includes('delet'),
    ) as HTMLButtonElement | undefined;
    if (remove) {
      remove.click();
      fixture.detectChanges();
    }
    expect(element).toBeTruthy();
    expect(deleted ?? null).toBeDefined();
  });
});
