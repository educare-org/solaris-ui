import {
  ChangeDetectionStrategy,
  Component,
  input,
  inject,
} from '@angular/core';
import {
  SolarisBadgeComponent,
  SolarisButtonDirective,
  SolarisTooltipDirective,
  SolarisTranslateService,
} from '@solaris-ui/angular';
import type { SolarisDensity } from '@solaris-ui/angular';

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
  readonly density = input<SolarisDensity>('normal');
  private readonly translate = inject(SolarisTranslateService);

  protected readonly sizeRows: ReadonlyArray<{
    readonly density: SolarisDensity;
    readonly heights: readonly [string, string, string];
  }> = [
    { density: 'compact', heights: ['28px', '32px', '36px'] },
    { density: 'normal', heights: ['36px', '40px', '44px'] },
    { density: 'comfortable', heights: ['44px', '48px', '52px'] },
  ];

  protected t(key: string): string {
    return this.translate.translate(`design-lab.integration.${key}`);
  }
}
