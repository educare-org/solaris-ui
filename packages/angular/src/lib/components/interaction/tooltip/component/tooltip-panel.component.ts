import {
  Component,
  inject,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import { SolarisIconComponent } from '../../../icon';

import {
  SOLARIS_TOOLTIP_PANEL_DATA,
  type SolarisTooltipPanelData,
} from '../token/tooltip.tokens';

import { provideSolarisIconSet } from '../../../../services/icon/provider/provide-solaris-icon-set';
import { SOLARIS_TOOLTIP_PANEL_ICONS } from '@educarehq/solaris-ui/icons';

@Component({
  selector: 'solaris-tooltip-panel',
  standalone: true,
  providers: [provideSolarisIconSet(SOLARIS_TOOLTIP_PANEL_ICONS)],
  imports: [NgTemplateOutlet, SolarisIconComponent],
  templateUrl: './tooltip-panel.component.html',
  styleUrls: ['./tooltip-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'solaris-tooltip-panel',
  },
})
export class SolarisTooltipPanelComponent {
  readonly data: SolarisTooltipPanelData = inject(SOLARIS_TOOLTIP_PANEL_DATA);
  private readonly cdr = inject(ChangeDetectorRef);

  updatePlacement(placement: string, arrowClass: string): void {
    this.data.placement = placement;
    this.data.arrowClass = arrowClass;
    this.cdr.markForCheck();
  }
}
