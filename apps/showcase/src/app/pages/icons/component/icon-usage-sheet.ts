import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  DestroyRef,
  type Signal,
} from '@angular/core';

import {
  SolarisIconComponent,
  SolarisTranslatePipe,
  SOLARIS_DIALOG_DATA,
  SolarisButtonDirective,
  SolarisIconRegistryService,
  SolarisTranslateService,
  type SolarisIconVariant,
} from '@solaris-ui/angular';

import {
  SHOWCASE_ICON_CATALOG,
  describeIcon,
  isVariantDedicated,
} from '../model/icons-catalog';

export interface IconUsageSheetData {
  name: string;
  variant: Signal<SolarisIconVariant>;
  width: Signal<number>;
  strokeWidth: Signal<number | undefined>;
  absoluteStrokeWidth: Signal<boolean>;
  color: Signal<string | null>;
  secondaryColor: Signal<string | undefined>;
  secondaryOpacity: Signal<number | undefined>;
}

@Component({
  standalone: true,
  imports: [SolarisIconComponent, SolarisTranslatePipe, SolarisButtonDirective],
  templateUrl: './icon-usage-sheet.html',
  styleUrls: ['./icon-usage-sheet.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconUsageSheetComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly registry = inject(SolarisIconRegistryService);
  private readonly translateService = inject(SolarisTranslateService);

  protected readonly data = inject<IconUsageSheetData>(SOLARIS_DIALOG_DATA);

  protected readonly copiedName = signal(false);
  protected readonly copiedAngular = signal(false);

  protected readonly widthCss = computed(() => `${this.data.width()}px`);
  protected readonly color = computed(() => this.data.color());
  protected readonly requestedVariant = computed(() => this.data.variant());

  protected readonly entry = computed(() =>
    SHOWCASE_ICON_CATALOG.find((item) => item.name === this.data.name),
  );

  protected readonly effectiveVariant = computed<SolarisIconVariant>(() => {
    const current = this.entry();
    const requested = this.data.variant();
    if (current && isVariantDedicated(current, requested)) return requested;
    return 'outline';
  });

  protected readonly isFallback = computed(() => {
    const current = this.entry();
    if (!current) return false;
    return !isVariantDedicated(current, this.data.variant());
  });

  protected readonly description = computed(() => {
    const current = this.entry();
    if (!current) return '';
    return describeIcon(current, this.translateService.locale());
  });

  protected readonly reviewState = computed(
    () => this.entry()?.reviewState ?? '',
  );

  protected readonly availabilityLabel = computed(() => {
    const current = this.entry();
    if (!current) return '';
    const requested = this.data.variant();
    return current.availability[requested];
  });

  protected readonly isSecondaryApplicable = computed(() => {
    const current = this.entry();
    if (!current) return false;
    if (!isVariantDedicated(current, 'duotone')) return false;
    if (this.effectiveVariant() !== 'duotone') return false;
    const concept = this.registry.getRenderConcept(current.name);
    const artwork =
      concept?.artworks['duotone'] ?? concept?.artworks['outline'];
    if (!artwork || artwork.semanticsProvenance !== 'authored') return false;
    const stack = [...artwork.nodes];
    while (stack.length > 0) {
      const node = stack.pop();
      if (!node) continue;
      if (node.semantics?.role === 'secondary') return true;
      for (const child of node.children) stack.push(child);
    }
    return false;
  });

  protected readonly angularSnippet = computed(() => {
    const effective = this.effectiveVariant();
    const attrs: string[] = [
      `name="${this.data.name}"`,
      `variant="${effective}"`,
    ];
    const color = this.data.color();
    if (color !== null && color !== undefined && !color.includes('"'))
      attrs.push(`style="color: ${color}"`);
    if (this.data.width() !== 24) attrs.push(`[size]="${this.data.width()}"`);
    const stroke = this.data.strokeWidth();
    if (stroke !== undefined) attrs.push(`[strokeWidth]="${stroke}"`);
    if (this.data.absoluteStrokeWidth())
      attrs.push(`[absoluteStrokeWidth]="true"`);
    if (this.isSecondaryApplicable()) {
      const secondaryColor = this.data.secondaryColor();
      if (secondaryColor !== undefined)
        attrs.push(`secondaryColor="${secondaryColor}"`);
      const secondaryOpacity = this.data.secondaryOpacity();
      if (secondaryOpacity !== undefined)
        attrs.push(`[secondaryOpacity]="${secondaryOpacity}"`);
    }
    return `<solaris-icon ${attrs.join(' ')} />`;
  });

  copyName(): void {
    this.copy(this.data.name, this.copiedName);
  }

  copyAngular(): void {
    this.copy(this.angularSnippet(), this.copiedAngular);
  }

  private copy(text: string, flag: ReturnType<typeof signal<boolean>>): void {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      return;
    }
    void navigator.clipboard.writeText(text).then(() => {
      flag.set(true);
      const timer = setTimeout(() => flag.set(false), 2000);
      this.destroyRef.onDestroy(() => clearTimeout(timer));
    });
  }
}
