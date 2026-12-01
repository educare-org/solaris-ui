import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { SolarisTableToolbarComponent } from '../component/table-toolbar/table-toolbar.component';
import type {
  SolarisTableFilterableColumn,
  SolarisTableFilterCondition,
} from '../model/filter.types';

interface Row {
  id: string;
  name: string;
  city: string;
  age: number;
}

const COLUMNS: readonly SolarisTableFilterableColumn<Row>[] = [
  { id: 'name', header: 'Name', accessor: 'name', type: 'text' },
  { id: 'city', header: 'City', accessor: 'city', type: 'text' },
  { id: 'age', header: 'Age', accessor: 'age', type: 'number' },
];

type Seam = Record<string, (...args: unknown[]) => unknown>;

describe('SolarisTableToolbarComponent conditions', () => {
  function createFixture(): {
    fixture: ComponentFixture<SolarisTableToolbarComponent<Row>>;
    seam: Seam;
  } {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(SolarisTableToolbarComponent<Row>);
    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.detectChanges();
    const seam = fixture.componentInstance as unknown as Seam;
    return { fixture, seam };
  }

  function condition(
    overrides: Partial<SolarisTableFilterCondition> = {},
  ): SolarisTableFilterCondition {
    return {
      columnId: 'name',
      operator: 'contains',
      value: 'Ada',
      ...overrides,
    } as SolarisTableFilterCondition;
  }

  it('renders value text per operator kind', () => {
    const { seam } = createFixture();
    expect(seam['conditionValueText'](condition({ operator: 'isEmpty' }))).toBe(
      '',
    );
    expect(
      seam['conditionValueText'](
        condition({ operator: 'in', value: ['a', 'b'] }),
      ),
    ).toBe('a, b');
    expect(
      seam['conditionValueText'](condition({ operator: 'in', value: null })),
    ).toBe('');
    expect(
      seam['conditionValueText'](condition({ operator: 'in', value: 'x' })),
    ).toBe('x');
    expect(
      seam['conditionValueText'](
        condition({ operator: 'between', value: { from: 1, to: 5 } }),
      ),
    ).toContain('1');
    expect(
      seam['conditionValueText'](
        condition({ operator: 'contains', value: null }),
      ),
    ).toBe('');
    expect(
      seam['conditionValueText'](condition({ operator: 'contains', value: 7 })),
    ).toBe('7');
  });

  it('labels chips with unknown columns', () => {
    const { seam } = createFixture();
    expect(
      seam['chipLabel'](condition({ columnId: 'missing', value: undefined })),
    ).toContain('missing');
    expect(seam['chipLabel'](condition())).toContain('Name');
  });

  it('debounces search input and clears pending searches', () => {
    vi.useFakeTimers();
    try {
      const { fixture, seam } = createFixture();
      seam['handleSearchInput']('Ada');
      seam['handleSearchInput']('Ada L');
      expect(fixture.componentInstance.filter().globalSearch).toBe('');
      vi.advanceTimersByTime(1000);
      fixture.detectChanges();
      expect(fixture.componentInstance.filter().globalSearch).toBe('Ada L');
      seam['handleSearchInput']('Ada Lo');
      seam['clearSearch']();
      vi.advanceTimersByTime(1000);
      expect(fixture.componentInstance.filter().globalSearch).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });

  it('adds conditions until columns run out', () => {
    const { fixture, seam } = createFixture();
    seam['addCondition']();
    seam['addCondition']();
    seam['addCondition']();
    expect(fixture.componentInstance.filter().conditions).toHaveLength(3);
  });

  it('rejects unknown condition columns and operators', () => {
    const { fixture, seam } = createFixture();
    seam['addCondition']();
    seam['updateConditionColumn'](0, 'nope');
    expect(fixture.componentInstance.filter().conditions[0].columnId).toBe(
      'name',
    );
    seam['updateConditionColumn'](0, 'age');
    expect(fixture.componentInstance.filter().conditions[0].columnId).toBe(
      'age',
    );
    seam['updateConditionOperator'](0, 'bogus');
    seam['updateConditionOperator'](9, 'contains');
    expect(fixture.componentInstance.filter().conditions[0].operator).toBe(
      'equals',
    );
  });
});
