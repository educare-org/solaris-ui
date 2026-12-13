import {
  ChangeDetectionStrategy,
  Component,
  input,
  inject,
} from '@angular/core';
import { SolarisBadgeComponent } from '@solaris-ui/angular';
import { SolarisButtonDirective } from '@solaris-ui/angular';
import { SolarisTooltipDirective } from '@solaris-ui/angular';
import type { SolarisDensity } from '@solaris-ui/angular';
import { SolarisTranslateService } from '@solaris-ui/angular';

@Component({
  selector: 'app-integration-specimen',
  imports: [
    SolarisBadgeComponent,
    SolarisButtonDirective,
    SolarisTooltipDirective,
  ],
  templateUrl: './integration-specimen.html',
  styleUrl: './integration-specimen.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IntegrationSpecimen {
  readonly specimenId = input.required<string>();
  readonly density = input<SolarisDensity>('compact');
  private readonly translate = inject(SolarisTranslateService);

  protected t(key: string): string {
    return this.translate.translate(`design-lab.integration.${key}`);
  }
}
