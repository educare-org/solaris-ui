import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  SolarisIconComponent,
  provideSolarisIconSet,
} from '@solaris-ui/angular';
import { SOLARIS_ICON_CHECK } from '@educarehq/solaris-ui/icons';

@Component({
  selector: 'bench-root',
  standalone: true,
  imports: [SolarisIconComponent],
  template: `<main data-scenario="b1">
    <h1>One icon</h1>
    <solaris-icon name="check" data-testid="icon-check" />
  </main>`,
})
class BenchApp {}

bootstrapApplication(BenchApp, {
  providers: [provideSolarisIconSet([SOLARIS_ICON_CHECK])],
}).catch((err) => console.error(err));
