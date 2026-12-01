import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisGradebookComponent } from '../component/gradebook.component';
import type {
  SolarisGradebookColumn,
  SolarisGradebookRow,
} from '../model/gradebook.types';

interface FixtureRow extends SolarisGradebookRow {
  id: string;
  name: string;
}

const COLUMNS: readonly SolarisGradebookColumn<FixtureRow>[] = [
  { id: 'name', header: 'Disciplina', accessor: 'name', sortable: true },
  {
    id: 'gs1',
    header: 'GS1',
    assignmentId: 'gs1',
    maxScore: 20,
    accessor: (row: FixtureRow) => row.scores['gs1'] ?? null,
  },
];

const ROWS: readonly FixtureRow[] = [
  { id: 'a', name: 'Java Advanced', scores: { gs1: 18 } },
  { id: 'b', name: 'Mobile Development', scores: { gs1: null } },
];

describe('SolarisGradebookComponent branches', () => {
  function create(inputs: Record<string, unknown> = {}): {
    fixture: ComponentFixture<SolarisGradebookComponent<FixtureRow>>;
    element: HTMLElement;
  } {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(
      SolarisGradebookComponent<FixtureRow>,
    );
    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.componentRef.setInput('data', ROWS);
    fixture.componentRef.setInput('rowId', 'id');
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  function seam(
    fixture: ComponentFixture<SolarisGradebookComponent<FixtureRow>>,
  ): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  it('disables editing while readonly', () => {
    const { fixture } = create({ readonly: true });
    expect(seam(fixture)['editable']()).toBe(false);
  });

  it('renders scores without rounding configuration', () => {
    const { element } = create({ rounding: undefined });
    expect(element.textContent).toContain('18');
  });

  it('resolves headers without translation keys', () => {
    const { fixture } = create();
    const instance = seam(fixture);
    expect(
      String(instance['headerLabel']({ id: 'name', header: 'Plain' })),
    ).toContain('Plain');
  });

  it('handles empty score cells', () => {
    const { element } = create();
    expect(element.textContent).toContain('Mobile');
  });
});
