import { Component, signal } from '@angular/core';

import {
  SolarisSegmentedControlComponent,
  SolarisSegmentedItemComponent,
} from '@solaris-ui/angular';

@Component({
  standalone: true,
  selector: 'app-segmented-speed-example',
  imports: [SolarisSegmentedControlComponent, SolarisSegmentedItemComponent],
  templateUrl: './speed.component.html',
})
export class SegmentedSpeedExample {
  readonly speed = signal<unknown>(1);
}
