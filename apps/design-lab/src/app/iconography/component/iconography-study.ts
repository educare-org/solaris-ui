import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { SolarisTranslateService } from '@solaris-ui/angular';
import { createUrlFetcher, loadIconCandidates } from '../icon-candidates';
import type { DuotoneMode, IconCandidate } from '../model/icon-candidate.model';
import {
  DEFAULT_ICONOGRAPHY_PREFERENCES,
  ICON_PREVIEW_SIZES,
  ICONOGRAPHY_PREFERENCES_KEY,
  OUTLINE_STROKE_OPTIONS,
  SECONDARY_OPACITY_OPTIONS,
  restoreIconographyPreferences,
  serializeIconographyPreferences,
} from '../functions/icon-preferences';
import { IconCandidateArtwork } from './icon-candidate-artwork';
import { IconCandidateCard } from './icon-candidate-card';

function readStoredPreferences() {
  try {
    if (typeof localStorage === 'undefined')
      return DEFAULT_ICONOGRAPHY_PREFERENCES;
    return restoreIconographyPreferences(
      localStorage.getItem(ICONOGRAPHY_PREFERENCES_KEY),
    );
  } catch {
    return DEFAULT_ICONOGRAPHY_PREFERENCES;
  }
}

@Component({
  selector: 'app-iconography-study',
  imports: [IconCandidateArtwork, IconCandidateCard],
  templateUrl: './iconography-study.html',
  styleUrl: './iconography-study.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconographyStudy {
  private readonly translate = inject(SolarisTranslateService);
  private readonly document = inject(DOCUMENT);
  private readonly initial = readStoredPreferences();

  protected readonly candidates = signal<readonly IconCandidate[]>([]);
  protected readonly loadIssues = signal<readonly string[]>([]);
  protected readonly sizes = ICON_PREVIEW_SIZES;
  protected readonly strokes = OUTLINE_STROKE_OPTIONS;
  protected readonly opacities = SECONDARY_OPACITY_OPTIONS;
  protected readonly secondarySwatches = [
    '#2956de',
    '#7848d6',
    '#b53a20',
    '#19734a',
    '#6b4e00',
  ];

  protected readonly size = signal(this.initial.size);
  protected readonly strokeWidth = signal(this.initial.strokeWidth);
  protected readonly duotoneMode = signal<DuotoneMode>(
    this.initial.duotoneMode,
  );
  protected readonly secondaryColor = signal(this.initial.secondaryColor);
  protected readonly secondaryOpacity = signal(this.initial.secondaryOpacity);
  protected readonly showGrid = signal(this.initial.showGrid);

  protected readonly searchCandidate = computed(() =>
    this.candidates().find((candidate) => candidate.id === 'search'),
  );
  protected readonly navCandidates = computed(() =>
    (['home', 'search', 'settings', 'user'] as const)
      .map((id) => this.candidates().find((candidate) => candidate.id === id))
      .filter(
        (candidate): candidate is IconCandidate => candidate !== undefined,
      ),
  );
  protected readonly heartCandidate = computed(() =>
    this.candidates().find((candidate) => candidate.id === 'heart'),
  );
  protected readonly notificationCandidate = computed(() =>
    this.candidates().find((candidate) => candidate.id === 'notification'),
  );
  protected readonly fileCandidate = computed(() =>
    this.candidates().find((candidate) => candidate.id === 'file-text'),
  );
  protected readonly plusCandidate = computed(() =>
    this.candidates().find((candidate) => candidate.id === 'plus'),
  );
  protected readonly trashCandidate = computed(() =>
    this.candidates().find((candidate) => candidate.id === 'trash'),
  );

  constructor() {
    void this.loadCandidates();
    effect(() => {
      const serialized = serializeIconographyPreferences({
        version: 1,
        size: this.size(),
        strokeWidth: this.strokeWidth(),
        duotoneMode: this.duotoneMode(),
        secondaryColor: this.secondaryColor(),
        secondaryOpacity: this.secondaryOpacity(),
        showGrid: this.showGrid(),
      });
      try {
        localStorage.setItem(ICONOGRAPHY_PREFERENCES_KEY, serialized);
      } catch {
        return;
      }
    });
  }

  protected t(key: string): string {
    return this.translate.translate(`design-lab.${key}`);
  }

  private async loadCandidates(): Promise<void> {
    try {
      const { candidates, issues } = await loadIconCandidates(
        createUrlFetcher(this.document.baseURI),
      );
      this.candidates.set(candidates);
      this.loadIssues.set(issues);
      if (issues.length > 0) console.warn(issues.join('\n'));
    } catch {
      this.candidates.set([]);
      this.loadIssues.set([this.t('iconographyLoadError')]);
    }
  }

  protected formatStroke(value: number): string {
    return value.toFixed(2);
  }

  protected formatPercent(value: number): string {
    return `${Math.round(value * 100)}%`;
  }

  protected chooseSize(value: number): void {
    this.size.set(value);
  }

  protected chooseStroke(value: number): void {
    this.strokeWidth.set(value);
  }

  protected chooseDuotoneMode(value: DuotoneMode): void {
    this.duotoneMode.set(value);
  }

  protected chooseSecondaryColor(value: string): void {
    this.secondaryColor.set(value);
    this.duotoneMode.set('bicolor');
  }

  protected inputSecondaryColor(value: string): void {
    if (/^#[0-9a-f]{6}$/i.test(value)) {
      this.secondaryColor.set(value);
      this.duotoneMode.set('bicolor');
    }
  }

  protected onSecondaryColorInput(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.inputSecondaryColor(target.value);
    }
  }

  protected chooseOpacity(value: number): void {
    this.secondaryOpacity.set(value);
  }

  protected toggleGrid(): void {
    this.showGrid.update((value) => !value);
  }

  protected reset(): void {
    this.size.set(DEFAULT_ICONOGRAPHY_PREFERENCES.size);
    this.strokeWidth.set(DEFAULT_ICONOGRAPHY_PREFERENCES.strokeWidth);
    this.duotoneMode.set(DEFAULT_ICONOGRAPHY_PREFERENCES.duotoneMode);
    this.secondaryColor.set(DEFAULT_ICONOGRAPHY_PREFERENCES.secondaryColor);
    this.secondaryOpacity.set(DEFAULT_ICONOGRAPHY_PREFERENCES.secondaryOpacity);
    this.showGrid.set(DEFAULT_ICONOGRAPHY_PREFERENCES.showGrid);
  }
}
