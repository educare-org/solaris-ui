import { InjectionToken, TemplateRef } from '@angular/core';

import type {
  SolarisPopoverAppearance,
  SolarisPopoverAutoFocus,
  SolarisPopoverPadding,
  SolarisPopoverRadius,
} from '../model/popover.types';
import type { SolarisPopoverConnectedSide } from '../model/popover-position';

export interface SolarisPopoverPanelData {
  contentTemplate: TemplateRef<unknown>;
  appearance: SolarisPopoverAppearance;
  padding: SolarisPopoverPadding;
  radius: SolarisPopoverRadius;
  role: string | undefined | null;
  panelId: string;
  autoFocus: SolarisPopoverAutoFocus;
  connectedSide?: SolarisPopoverConnectedSide;
  maxHeight?: string;
  bordered?: boolean;
}

export const SOLARIS_POPOVER_PANEL_DATA =
  new InjectionToken<SolarisPopoverPanelData>('SolarisPopoverPanelData');
