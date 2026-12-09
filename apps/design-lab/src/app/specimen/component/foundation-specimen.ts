import {
  ChangeDetectionStrategy,
  Component,
  input,
  inject,
  signal,
} from '@angular/core';
import { SolarisTranslateService } from '@solaris-ui/angular';

@Component({
  selector: 'app-foundation-specimen',
  templateUrl: './foundation-specimen.html',
  styleUrl: './foundation-specimen.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoundationSpecimen {
  readonly specimenId = input.required<string>();
  private readonly translate = inject(SolarisTranslateService);
  protected readonly saved = signal(false);
  protected readonly previewed = signal(false);

  protected t(key: string): string {
    return this.translate.translate(`design-lab.specimen.${key}`);
  }
}
