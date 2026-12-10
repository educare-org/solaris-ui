import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  SOLARIS_DUOTONE_SVG,
  SOLARIS_SOLID_SVG,
  SolarisIconComponent,
  SolarisIconRegistryService,
  SolarisTranslateService,
} from '@solaris-ui/angular';
import type {
  CandidateVariant,
  CurrentArtworkStatus,
  DuotoneMode,
  IconCandidate,
} from '../model/icon-candidate.model';
import { availableCandidateVariants } from '../functions/candidates';
import { IconCandidateArtwork } from './icon-candidate-artwork';

const AMPLIFIED_SIZE = 96;
const GRID_UNITS = 24;
const GRID_MAJOR_STEP = 4;
const GRID_CENTER = 12;
const GRID_OPTICAL_INSET = 2;

function range(until: number): readonly number[] {
  return Array.from({ length: until + 1 }, (_, index) => index);
}

function majors(): readonly number[] {
  const lines: number[] = [];
  for (let unit = 0; unit <= GRID_UNITS; unit += GRID_MAJOR_STEP) {
    lines.push(unit);
  }
  return lines;
}

@Component({
  selector: 'app-icon-candidate-card',
  imports: [SolarisIconComponent, IconCandidateArtwork],
  templateUrl: './icon-candidate-card.html',
  styleUrl: './icon-candidate-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconCandidateCard {
  readonly candidate = input.required<IconCandidate>();
  readonly size = input.required<number>();
  readonly strokeWidth = input.required<number>();
  readonly duotoneMode = input<DuotoneMode>('mono');
  readonly secondaryColor = input('#2956de');
  readonly secondaryOpacity = input(0.2);
  readonly showGrid = input(false);

  private readonly registry = inject(SolarisIconRegistryService);
  private readonly translate = inject(SolarisTranslateService);

  protected readonly variant = signal<CandidateVariant>('outline');
  protected readonly amplified = signal(false);

  protected readonly variants = computed(() =>
    availableCandidateVariants(this.candidate()),
  );
  protected readonly status = computed<CurrentArtworkStatus>(() => {
    if (!this.registry.getIcon(this.candidate().id)) return 'absent';
    const selected = this.variant();
    if (selected === 'outline') return 'dedicated';
    const dedicated =
      selected === 'solid' ? SOLARIS_SOLID_SVG : SOLARIS_DUOTONE_SVG;
    return Object.hasOwn(dedicated, this.candidate().id)
      ? 'dedicated'
      : 'fallback';
  });
  protected readonly artwork = computed(() => {
    const candidate = this.candidate();
    const selected = this.variant();
    if (selected === 'solid') return candidate.solid;
    if (selected === 'duotone') return candidate.duotone;
    return candidate.outline;
  });
  protected readonly fileStroke = computed(
    () => this.candidate().outline.fileStroke,
  );
  protected readonly previewSize = computed(() =>
    this.amplified() ? AMPLIFIED_SIZE : this.size(),
  );
  protected readonly gridVisible = computed(
    () => this.showGrid() || this.amplified(),
  );
  protected readonly detailedGrid = computed(
    () => this.gridVisible() && this.previewSize() >= 48,
  );
  protected readonly gridUnits = range(GRID_UNITS);
  protected readonly gridMajors = majors();
  protected readonly gridCenter = GRID_CENTER;
  protected readonly gridOpticalInset = GRID_OPTICAL_INSET;
  protected readonly gridOpticalSize = GRID_UNITS - GRID_OPTICAL_INSET * 2;
  protected readonly headingId = computed(
    () => `icon-candidate-heading-${this.candidate().id}`,
  );

  protected t(key: string): string {
    return this.translate.translate(`design-lab.${key}`);
  }

  protected selectVariant(variant: CandidateVariant): void {
    this.variant.set(variant);
  }

  protected toggleAmplified(): void {
    this.amplified.update((value) => !value);
  }
}
