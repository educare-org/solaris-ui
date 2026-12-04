import { InjectionToken, type Signal } from '@angular/core';

import type {
  SolarisSegmentedControlOrientation,
  SolarisSegmentedControlAppearance,
  SolarisSegmentedControlDistribution,
  SolarisSegmentedControlSize,
  SolarisSegmentedControlDensity,
  SolarisSegmentedControlRadius,
} from '../model/segmented-control.types';
import type { SolarisSegmentedItemComponent } from '../item/segmented-item.component';

export interface SolarisSegmentedControlInterface {
  value: Signal<unknown>;
  items: Signal<ReadonlyArray<SolarisSegmentedItemComponent>>;
  orientation: Signal<SolarisSegmentedControlOrientation>;
  appearance: Signal<SolarisSegmentedControlAppearance>;
  size: Signal<SolarisSegmentedControlSize>;
  effectiveDensity: Signal<SolarisSegmentedControlDensity>;
  radius: Signal<SolarisSegmentedControlRadius>;
  disabled: Signal<boolean>;
  isEffectivelyDisabled: Signal<boolean>;
  readonly: Signal<boolean>;
  invalid: Signal<boolean>;
  distribution: Signal<SolarisSegmentedControlDistribution>;
  indicator: Signal<boolean>;
  compareFn: Signal<(a: unknown, b: unknown) => boolean>;
  selectItem: (item: SolarisSegmentedItemComponent) => void;
  focusItem: (item: SolarisSegmentedItemComponent) => void;
}

export const SOLARIS_SEGMENTED_CONTROL =
  new InjectionToken<SolarisSegmentedControlInterface>(
    'SolarisSegmentedControl',
  );
