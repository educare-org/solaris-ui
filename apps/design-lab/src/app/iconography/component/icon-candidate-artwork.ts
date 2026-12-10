import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import type {
  CandidateArtwork,
  CandidateVariant,
  DuotoneMode,
} from '../model/icon-candidate.model';

@Component({
  selector: 'app-icon-candidate-artwork',
  imports: [NgTemplateOutlet],
  templateUrl: './icon-candidate-artwork.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'candidate-artwork',
  },
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        line-height: 0;
      }
      :host svg {
        display: block;
      }
    `,
  ],
})
export class IconCandidateArtwork {
  readonly artwork = input.required<CandidateArtwork>();
  readonly variant = input.required<CandidateVariant>();
  readonly size = input.required<number>();
  readonly strokeWidth = input.required<number>();
  readonly duotoneMode = input<DuotoneMode>('mono');
  readonly secondaryColor = input('#2956de');
  readonly secondaryOpacity = input(0.2);
  readonly label = input<string | null>(null);

  protected readonly isSolid = computed(() => this.variant() === 'solid');
  protected readonly sizeCss = computed(() => `${this.size()}px`);
  protected readonly secondaryFill = computed(() => {
    if (this.duotoneMode() !== 'bicolor') return 'currentColor';
    return /^#[0-9a-f]{6}$/i.test(this.secondaryColor())
      ? this.secondaryColor()
      : 'currentColor';
  });
}
