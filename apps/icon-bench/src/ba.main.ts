import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { SolarisIconComponent, provideSolarisIcons } from '@solaris-ui/angular';
import { SOLARIS_FULL_ICON_SET } from '@educarehq/solaris-ui/icons';

@Component({
  selector: 'bench-root',
  standalone: true,
  imports: [SolarisIconComponent],
  template: `
    <main data-scenario="ba">
      <h1>Full collection</h1>
      <solaris-icon name="check" />
      <solaris-icon name="search" variant="duotone" />
      <solaris-icon name="google" />
      <solaris-icon name="settings" variant="duotone" />
    </main>
  `,
})
class BenchApp {}

bootstrapApplication(BenchApp, {
  providers: [provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })],
}).catch((err) => console.error(err));
