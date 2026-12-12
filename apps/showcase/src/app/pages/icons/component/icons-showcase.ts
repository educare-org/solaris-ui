import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  SolarisButtonDirective,
  SolarisAnimatedIconComponent,
  SolarisDialogRef,
  SolarisDialogService,
  SolarisFormFieldComponent,
  SolarisIconComponent,
  SolarisIconButtonDirective,
  SolarisInputDirective,
  SolarisMenuToggleDirective,
  SolarisTabComponent,
  SolarisTabsComponent,
  SolarisTranslatePipe,
  SolarisFormPrefixDirective,
  type SolarisIconVariant,
} from '@solaris-ui/angular';

import {
  SHOWCASE_ICON_CATALOG,
  SHOWCASE_ICON_COUNTS,
  isVariantDedicated,
  matchesCatalogQuery,
  type ShowcaseIconAvailabilityFilter,
  type ShowcaseIconEntry,
  type ShowcaseIconReviewFilter,
} from '../model/icons-catalog';
import {
  IconUsageSheetComponent,
  type IconUsageSheetData,
} from './icon-usage-sheet';

interface IconColorSwatch {
  label: string;
  value: string;
}

export type ShowcaseIconFilter = ShowcaseIconReviewFilter | 'all' | 'animated';

const ICON_VARIANTS: SolarisIconVariant[] = ['outline', 'solid', 'duotone'];

const REVIEW_FILTERS: ShowcaseIconFilter[] = [
  'all',
  'reviewed',
  'legacy',
  'unreviewed',
  'review-required',
  'animated',
];

@Component({
  standalone: true,
  imports: [
    SolarisButtonDirective,
    SolarisAnimatedIconComponent,
    SolarisFormFieldComponent,
    SolarisIconComponent,
    SolarisIconButtonDirective,
    SolarisInputDirective,
    SolarisMenuToggleDirective,
    SolarisTabComponent,
    SolarisTabsComponent,
    SolarisTranslatePipe,
    SolarisFormPrefixDirective,
  ],
  templateUrl: './icons-showcase.html',
  styleUrls: ['./icons-showcase.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconsShowcasePage {
  private readonly dialogService = inject(SolarisDialogService);
  private usageDialogRef: SolarisDialogRef | null = null;

  protected readonly reviewFilters = REVIEW_FILTERS;
  protected readonly iconVariants = ICON_VARIANTS;
  protected readonly iconCounts = SHOWCASE_ICON_COUNTS;

  protected readonly query = signal('');
  protected readonly activeFilter = signal<ShowcaseIconFilter>('reviewed');
  protected readonly selectedVariant = signal<SolarisIconVariant>('outline');
  protected readonly availabilityFilter =
    signal<ShowcaseIconAvailabilityFilter>('all');
  protected readonly selectedIcon = signal<string | null>(null);
  protected readonly menuToggleOpen = signal(false);

  protected readonly iconWidth = signal(24);
  protected readonly iconStrokeWidth = signal<number | undefined>(undefined);
  protected readonly absoluteStrokeWidth = signal(false);
  protected readonly iconColor = signal<string | null>(null);
  protected readonly secondaryColor = signal<string | undefined>(undefined);
  protected readonly secondaryOpacity = signal<number | undefined>(undefined);

  protected readonly colorSwatches: IconColorSwatch[] = [
    { label: 'primary', value: 'var(--solaris-primary-solid)' },
    { label: 'success', value: 'var(--solaris-success-solid)' },
    { label: 'warning', value: 'var(--solaris-warning-solid)' },
    { label: 'danger', value: 'var(--solaris-danger-solid)' },
    { label: 'info', value: 'var(--solaris-info-solid)' },
    { label: 'accent', value: 'var(--solaris-accent-solid)' },
    { label: 'violet', value: 'var(--solaris-violet-solid)' },
  ];

  protected readonly iconWidthCss = computed(() => `${this.iconWidth()}px`);
  protected readonly isAnimatedCategory = computed(
    () => this.activeFilter() === 'animated',
  );

  protected readonly isSecondaryGloballyApplicable = computed(
    () => this.selectedVariant() === 'duotone',
  );

  protected readonly colorHex = computed(() => {
    const color = this.iconColor();
    if (!color) {
      return this.resolveTokenHex('--solaris-neutral-text-heading');
    }
    if (color.startsWith('var(')) {
      return this.resolveTokenHex(color.slice(4, -1));
    }
    return color;
  });

  protected readonly secondaryHex = computed(() => {
    const color = this.secondaryColor();
    if (!color) return '#000000';
    if (color.startsWith('var(')) {
      return this.resolveTokenHex(color.slice(4, -1));
    }
    return color;
  });

  private resolveTokenHex(token: string): string {
    if (
      typeof document === 'undefined' ||
      typeof getComputedStyle === 'undefined'
    ) {
      return '#000000';
    }
    return (
      getComputedStyle(document.documentElement)
        .getPropertyValue(token)
        .trim() || '#000000'
    );
  }

  protected readonly icons = computed<ShowcaseIconEntry[]>(() => {
    if (this.activeFilter() === 'animated') return [];
    const query = this.query();
    const review = this.activeFilter();
    const variant = this.selectedVariant();
    const availability = this.availabilityFilter();
    const result: ShowcaseIconEntry[] = [];
    for (const entry of SHOWCASE_ICON_CATALOG) {
      if (review !== 'all' && entry.reviewState !== review) continue;
      if (
        availability === 'dedicated-only' &&
        !isVariantDedicated(entry, variant)
      ) {
        continue;
      }
      if (!matchesCatalogQuery(entry, query)) continue;
      result.push(entry);
    }
    return result;
  });

  protected readonly hasActiveFilters = computed(() => {
    return (
      this.query().trim() !== '' ||
      this.activeFilter() !== 'reviewed' ||
      this.availabilityFilter() !== 'all'
    );
  });

  protected isFallback(entry: ShowcaseIconEntry): boolean {
    return !isVariantDedicated(entry, this.selectedVariant());
  }

  protected effectiveVariant(entry: ShowcaseIconEntry): SolarisIconVariant {
    return isVariantDedicated(entry, this.selectedVariant())
      ? this.selectedVariant()
      : 'outline';
  }

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  selectFilter(filter: ShowcaseIconFilter): void {
    this.activeFilter.set(filter);
  }

  selectVariant(variant: SolarisIconVariant): void {
    this.selectedVariant.set(variant);
  }

  selectAvailability(filter: ShowcaseIconAvailabilityFilter): void {
    this.availabilityFilter.set(filter);
  }

  clearFilters(): void {
    this.query.set('');
    this.activeFilter.set('reviewed');
    this.availabilityFilter.set('all');
  }

  restorePresentation(): void {
    this.iconWidth.set(24);
    this.iconStrokeWidth.set(undefined);
    this.absoluteStrokeWidth.set(false);
    this.iconColor.set(null);
    this.secondaryColor.set(undefined);
    this.secondaryOpacity.set(undefined);
  }

  selectIcon(name: string): void {
    this.selectedIcon.set(name);

    this.usageDialogRef?.close();

    const data: IconUsageSheetData = {
      name,
      variant: this.selectedVariant,
      width: this.iconWidth,
      strokeWidth: this.iconStrokeWidth,
      absoluteStrokeWidth: this.absoluteStrokeWidth,
      color: this.iconColor,
      secondaryColor: this.secondaryColor,
      secondaryOpacity: this.secondaryOpacity,
    };

    this.usageDialogRef = this.dialogService.openComponent(
      IconUsageSheetComponent,
      {
        placement: 'center',
        width: 'min(720px, calc(100vw - 32px))',
        backdrop: true,
        closeable: true,
        closeOnBackdropClick: true,
        closeOnEscape: true,
        restoreFocus: true,
        data,
      },
    );
  }

  onWidthChange(event: Event): void {
    this.iconWidth.set(Number((event.target as HTMLInputElement).value));
  }

  onStrokeChange(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    this.iconStrokeWidth.set(Number.isFinite(raw) ? raw : undefined);
  }

  restoreStroke(): void {
    this.iconStrokeWidth.set(undefined);
  }

  onAbsoluteChange(event: Event): void {
    this.absoluteStrokeWidth.set((event.target as HTMLInputElement).checked);
  }

  selectColor(color: string | null): void {
    this.iconColor.set(color);
  }

  onColorPicker(event: Event): void {
    this.iconColor.set((event.target as HTMLInputElement).value);
  }

  onHexChange(event: Event): void {
    const hex = (event.target as HTMLInputElement).value.trim();
    if (/^#[0-9a-f]{6}$/i.test(hex)) {
      this.iconColor.set(hex);
    }
  }

  selectSecondaryColor(color: string | undefined): void {
    this.secondaryColor.set(color);
  }

  onSecondaryPicker(event: Event): void {
    this.secondaryColor.set((event.target as HTMLInputElement).value);
  }

  onSecondaryOpacityChange(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(raw)) {
      this.secondaryOpacity.set(undefined);
      return;
    }
    if (raw <= 0) {
      this.secondaryOpacity.set(0);
      return;
    }
    if (raw >= 1) {
      this.secondaryOpacity.set(1);
      return;
    }
    this.secondaryOpacity.set(raw);
  }

  restoreSecondary(): void {
    this.secondaryColor.set(undefined);
    this.secondaryOpacity.set(undefined);
  }
}
