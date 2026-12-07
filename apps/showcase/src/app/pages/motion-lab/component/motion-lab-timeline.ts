import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

import {
  SolarisButtonDirective,
  SolarisSegmentedControlComponent,
  SolarisSegmentedItemComponent,
  SolarisSliderComponent,
  SolarisSwitchComponent,
  SolarisTranslatePipe,
} from '@solaris-ui/angular';

import {
  staggerBarLeftFor,
  staggerBarWidthFor,
  staggerFillWidthFor,
  timelineCursorLeftFor,
} from '../functions/motion-lab-timeline';

@Component({
  standalone: true,
  selector: 'app-motion-lab-timeline',
  imports: [
    SolarisButtonDirective,
    SolarisSegmentedControlComponent,
    SolarisSegmentedItemComponent,
    SolarisSliderComponent,
    SolarisSwitchComponent,
    SolarisTranslatePipe,
  ],
  templateUrl: './motion-lab-timeline.html',
  styleUrls: ['./motion-lab-timeline.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MotionLabTimeline {
  readonly timelineVisible = input.required<boolean>();
  readonly elapsed = input.required<number>();
  readonly total = input.required<number>();
  readonly elapsedLabel = input.required<string>();
  readonly timeTitle = input.required<string>();
  readonly staggerVisible = input.required<boolean>();
  readonly staggerItems = input.required<readonly number[]>();
  readonly staggerStep = input.required<number>();
  readonly staggerDuration = input.required<number>();
  readonly playing = input.required<boolean>();
  readonly motionReduced = input.required<boolean>();
  readonly reduced = input.required<boolean>();
  readonly showPlay = input.required<boolean>();
  readonly playLabelKey = input.required<string>();
  readonly speed = input.required<number>();
  readonly speedOptions =
    input.required<
      readonly { readonly value: number; readonly label: string }[]
    >();

  readonly playRequested = output<void>();
  readonly pauseRequested = output<void>();
  readonly resetRequested = output<void>();
  readonly seekRequested = output<number>();
  readonly speedChange = output<number>();
  readonly reducedChange = output<boolean>();

  protected staggerBarLeft(item: number): number {
    return staggerBarLeftFor(item, this.staggerStep(), this.total());
  }

  protected staggerBarWidth(): number {
    return staggerBarWidthFor(this.staggerDuration(), this.total());
  }

  protected staggerFillWidth(item: number): number {
    return staggerFillWidthFor(
      this.elapsed(),
      item,
      this.staggerStep(),
      this.staggerDuration(),
    );
  }

  protected timelineCursorLeft(): number {
    return timelineCursorLeftFor(this.elapsed(), this.total());
  }
}
