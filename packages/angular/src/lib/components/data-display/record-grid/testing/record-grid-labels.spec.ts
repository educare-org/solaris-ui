import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisRecordGridComponent } from '../component/record-grid.component';
import type { SolarisRecordGridColumn } from '../model/record-grid.types';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

interface FixtureRow {
  id: string;
  student: string;
}

const COLUMNS: readonly SolarisRecordGridColumn<FixtureRow>[] = [
  { id: 'student', headerKey: 'grid.student', accessor: 'student' },
];

const ROWS: readonly FixtureRow[] = [{ id: 'a', student: 'Ada' }];

function getTestTranslations() {
  return {
    'grid.student': 'Student',
    'grid.label': 'Grades',
    'grid.empty': 'No rows',
    'grid.loading': 'Loading rows',
    'grid.error': 'Failed to load',
  };
}

describe('SolarisRecordGridComponent labels', () => {
  function setup(inputs: Record<string, unknown> = {}): {
    fixture: ComponentFixture<SolarisRecordGridComponent<FixtureRow>>;
    instance: Record<string, (...args: unknown[]) => unknown>;
  } {
    TestBed.configureTestingModule({
      providers: [
        provideSolarisTesting({
          translate: { translations: { 'en-US': getTestTranslations() } },
        }),
      ],
    });
    const fixture = TestBed.createComponent(
      SolarisRecordGridComponent<FixtureRow>,
    );
    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.componentRef.setInput('data', ROWS);
    fixture.componentRef.setInput('rowId', 'id');
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    const instance = fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    return { fixture, instance };
  }

  it('resolves key-based texts with fallbacks', () => {
    const { instance } = setup({
      ariaLabelKey: 'grid.label',
      emptyTextKey: 'grid.empty',
      loadingTextKey: 'grid.loading',
      errorKey: 'grid.error',
    });
    expect(
      instance['headerLabel']({ id: 'student', headerKey: 'grid.student' }),
    ).toBe('Student');
    expect(instance['headerLabel']({ id: 'x', header: 'Plain' })).toBe('Plain');
    expect(instance['headerLabel']({ id: 'y' })).toBe('y');
    expect(instance['resolvedAriaLabel']()).toBe('Grades');
    expect(instance['resolvedEmptyText']()).toBe('No rows');
    expect(instance['resolvedLoadingText']()).toBe('Loading rows');
    expect(instance['resolvedErrorText']()).toBe('Failed to load');
  });

  it('falls back to direct texts without keys', () => {
    const { instance } = setup({
      ariaLabel: 'Direct',
      emptyText: 'Nothing',
      loadingText: 'Wait',
      error: 'Oops',
    });
    expect(instance['resolvedAriaLabel']()).toBe('Direct');
    expect(instance['resolvedEmptyText']()).toBe('Nothing');
    expect(instance['resolvedLoadingText']()).toBe('Wait');
    expect(instance['resolvedErrorText']()).toBe('Oops');
    expect(instance['sectionLabel']('nope')).toBe('nope');
  });

  it('resolves group and section labels', () => {
    const { instance } = setup();
    expect(
      instance['groupLabel']({
        id: 'g',
        header: 'Group',
      } as never),
    ).toBe('Group');
    expect(
      instance['groupLabel']({ id: 'h', headerKey: 'grid.label' } as never),
    ).toBe('Grades');
    expect(instance['groupLabel']({ id: 'i' } as never)).toBe('i');
  });
});
