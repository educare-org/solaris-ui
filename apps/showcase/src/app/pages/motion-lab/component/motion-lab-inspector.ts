import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

import {
  SolarisButtonDirective,
  SolarisCollapsibleComponent,
  SolarisOptionComponent,
  SolarisSelectComponent,
  SolarisSliderComponent,
  SolarisTranslatePipe,
} from '@solaris-ui/angular';

import type { CubicBezierCurve } from '../functions/motion-lab-curves';
import {
  MOTION_LAB_EASINGS,
  MOTION_LAB_OVERRIDE_TARGETS,
  type MotionLabButtonState,
  type MotionLabEasingName,
  type MotionLabInspectorEntry,
  type MotionLabInteraction,
  type MotionLabMode,
  type MotionLabOverride,
  type MotionLabOverrideTarget,
  type MotionLabProfile,
  type MotionLabSpatial,
} from '../model/motion-lab.data';
import { MotionLabCurveEditor } from './motion-lab-curve-editor';

@Component({
  standalone: true,
  selector: 'app-motion-lab-inspector',
  imports: [
    NgTemplateOutlet,
    SolarisButtonDirective,
    SolarisCollapsibleComponent,
    SolarisOptionComponent,
    SolarisSelectComponent,
    SolarisSliderComponent,
    SolarisTranslatePipe,
    MotionLabCurveEditor,
  ],
  templateUrl: './motion-lab-inspector.html',
  styleUrls: ['./motion-lab-inspector.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MotionLabInspector {
  readonly mode = input.required<MotionLabMode>();
  readonly studyPosition = input.required<string>();
  readonly profileRows = input.required<
    readonly {
      readonly profile: MotionLabProfile;
      readonly duration: string;
      readonly distance: string;
      readonly stagger: string;
    }[]
  >();
  readonly duration = input.required<number>();
  readonly durationLabel = input.required<string>();
  readonly journeyPct = input.required<number>();
  readonly journeyLabel = input.required<string>();
  readonly overrideTarget = input.required<MotionLabOverrideTarget>();
  readonly overrides =
    input.required<
      Partial<Record<MotionLabOverrideTarget, MotionLabOverride>>
    >();
  readonly applyStatusKey = input.required<string>();
  readonly interaction = input.required<MotionLabInteraction>();
  readonly buttonStates = input.required<readonly MotionLabButtonState[]>();
  readonly buttonState = input.required<MotionLabButtonState>();
  readonly spatial = input.required<MotionLabSpatial>();
  readonly staggerStep = input.required<number>();
  readonly staggerStepOptions =
    input.required<
      readonly { readonly value: number; readonly label: string }[]
    >();
  readonly orbitalSize = input.required<number>();
  readonly orbitalSizeOptions =
    input.required<
      readonly { readonly value: number; readonly label: string }[]
    >();
  readonly entries = input.required<readonly MotionLabInspectorEntry[]>();
  readonly exportStatus = input.required<string | null>();
  readonly selected = input.required<MotionLabEasingName>();
  readonly curve = input.required<CubicBezierCurve>();
  readonly code = input.required<string>();
  readonly progressText = input.required<string>();

  readonly durationChange = output<number>();
  readonly durationCommit = output<void>();
  readonly journeyChange = output<number>();
  readonly journeyCommit = output<void>();
  readonly overrideTargetChange = output<MotionLabOverrideTarget>();
  readonly overrideApply = output<void>();
  readonly overrideClear = output<void>();
  readonly buttonStateChange = output<MotionLabButtonState>();
  readonly staggerStepChange = output<number>();
  readonly orbitalSizeChange = output<number>();
  readonly exportProduction = output<void>();
  readonly exportExperimental = output<void>();
  readonly presetSelect = output<MotionLabEasingName>();
  readonly curveChange = output<CubicBezierCurve>();

  protected readonly overrideTargets = MOTION_LAB_OVERRIDE_TARGETS;
  protected readonly easings = MOTION_LAB_EASINGS;

  protected readonly effectiveEntries = computed(() =>
    this.entries().filter((entry) => entry.kind === 'effective'),
  );
  protected readonly stateEntries = computed(() =>
    this.entries().filter((entry) => entry.kind === 'override'),
  );
  protected readonly technicalEntries = computed(() =>
    this.entries().filter(
      (entry) => entry.kind === 'production' || entry.kind === 'experimental',
    ),
  );
}
