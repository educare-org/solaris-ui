import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  SolarisAlertComponent,
  SolarisOptionComponent,
  SolarisTableComponent,
} from '@solaris-ui/angular';
import type { SolarisTableColumn } from '@solaris-ui/angular';

interface BenchRow {
  id: string;
  name: string;
}

@Component({
  selector: 'bench-root',
  standalone: true,
  imports: [
    SolarisAlertComponent,
    SolarisOptionComponent,
    SolarisTableComponent,
  ],
  template: `
    <main data-scenario="bc">
      <h1>Components with internal dependencies</h1>
      <solaris-alert variant="success">Saved</solaris-alert>
      <solaris-table
        [columns]="columns"
        [data]="rows"
        rowId="id"
      ></solaris-table>
      <solaris-option [selected]="true" label="Admin"></solaris-option>
    </main>
  `,
})
class BenchApp {
  readonly columns: SolarisTableColumn<BenchRow>[] = [
    { id: 'name', header: 'Name', accessor: 'name', sortable: true },
  ];
  readonly rows: BenchRow[] = [{ id: 'a', name: 'Ada' }];
}

bootstrapApplication(BenchApp).catch((err) => console.error(err));
