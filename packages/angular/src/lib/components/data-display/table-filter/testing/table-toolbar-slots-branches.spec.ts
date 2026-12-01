import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { describe, expect, it } from 'vitest';

import type { SolarisTableFilterableColumn } from '../model/filter.types';
import { SolarisTableToolbarComponent } from '../component/table-toolbar/table-toolbar.component';
import {
  SolarisTableToolbarLeadingDirective,
  SolarisTableToolbarTrailingDirective,
} from '../component/table-toolbar/table-toolbar-slots.directive';

interface Row {
  id: string;
}

const COLUMNS: readonly SolarisTableFilterableColumn<Row>[] = [
  { id: 'id', header: 'ID', accessor: 'id', type: 'text' },
];

@Component({
  standalone: true,
  imports: [
    SolarisTableToolbarComponent,
    SolarisTableToolbarLeadingDirective,
    SolarisTableToolbarTrailingDirective,
  ],
  template: `
    <solaris-table-toolbar [columns]="columns">
      <ng-template solaris-table-toolbar-leading>Leading</ng-template>
      <ng-template solaris-table-toolbar-trailing>Trailing</ng-template>
    </solaris-table-toolbar>
  `,
})
class SlotsHost {
  readonly columns = COLUMNS;
}

describe('SolarisTableToolbar slots directives', () => {
  it('projects leading and trailing templates', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(SlotsHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Leading');
    expect(fixture.nativeElement.textContent).toContain('Trailing');
  });
});
