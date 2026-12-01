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
  { id: 'student', header: 'Student', accessor: 'student' },
];

const ROWS: readonly FixtureRow[] = [
  { id: 'a', student: 'Ada' },
  { id: 'b', student: 'Grace' },
];

describe('SolarisRecordGridComponent branches', () => {
  function setup(inputs: Record<string, unknown> = {}): {
    fixture: ComponentFixture<SolarisRecordGridComponent<FixtureRow>>;
    instance: Record<string, (...args: unknown[]) => unknown>;
  } {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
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

  it('disables selection in none mode', () => {
    const { fixture } = setup({ selectionMode: 'none' });
    expect(
      fixture.nativeElement.querySelector('input[type="checkbox"]'),
    ).toBeNull();
  });

  it('renders loading state instead of rows', () => {
    const { fixture } = setup({ loading: true });
    expect(fixture.nativeElement.textContent).toContain('Loading');
  });

  it('renders error state with fallback text', () => {
    const { fixture } = setup({ error: 'Failed to load' });
    expect(fixture.nativeElement.textContent).toContain('Failed');
  });

  it('blocks cell editing while readonly', () => {
    const { instance } = setup({ readonly: true });
    const entry = { id: 'a', row: ROWS[0] };
    expect(instance['isCellEditable'](entry, COLUMNS[0])).toBe(false);
  });

  it('sorts rows via header toggle', () => {
    const { fixture, instance } = setup();
    instance['toggleSort'](COLUMNS[0]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Ada');
    instance['toggleSort'](COLUMNS[0]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Grace');
  });
});
