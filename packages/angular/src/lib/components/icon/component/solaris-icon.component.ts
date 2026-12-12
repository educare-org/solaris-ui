import {
  Component,
  computed,
  inject,
  input,
  isDevMode,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import { SOLARIS_ICONS_CONFIG } from '../../../services/icon/token/solaris-icon.tokens';
import {
  SOLARIS_ICON_DIAGNOSTICS,
  SOLARIS_ICON_STRICT_RESOLUTION,
} from '../../../services/icon/token/solaris-icon-consumption.tokens';
import type { SolarisIconRenderConcept } from '../../../services/icon/model/solaris-icon-render.types';
import type { SolarisIconSvgNode } from '../../../services/icon/service/solaris-icon-nodes';
import type { SolarisIconVariant } from '../../../services/icon/model/solaris-icon-variant.types';
import { SolarisIconRegistryService } from '../../../services/icon/service/solaris-icon-registry.service';
import {
  resolveSolarisIconVariant,
  resolveSolarisRegisteredIcon,
  type SolarisIconResolution,
  type SolarisIconResolutionDiagnostic,
} from '../../../services/icon/service/solaris-icon-resolution';
import {
  buildRenderView,
  detectOwnColors,
} from '../../../services/icon/service/solaris-icon-render';
import { SolarisIconInstanceIds } from '../../../services/icon/service/solaris-icon-id';
import { SOLARIS_ICON_DEFINITIONS } from '../../../services/icon/token/solaris-icon-definitions.tokens';

interface IconViewModel {
  viewBox: string;
  fill: string | null;
  stroke: string | null;
  strokeWidth: string | number | null;
  linecap: string;
  linejoin: string;
  variant: SolarisIconVariant;
  nodes: SolarisIconSvgNode[];
}

const NO_VARIANT_ICONS = new Set([
  'loader',
  'dot',
  'slash',
  'ellipsis',
  'ellipsis-vertical',
  'grip-vertical',
]);

@Component({
  selector: 'solaris-icon',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './solaris-icon.component.html',
  styleUrls: ['./solaris-icon.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.width]': 'sizeCss()',
    '[style.height]': 'sizeCss()',
    '[attr.data-variant]': 'resolvedVariant()',
    '[attr.data-effective-variant]': 'effectiveVariant()',
    '[attr.data-unavailable]': 'isUnavailable() ? "" : null',
  },
})
export class SolarisIconComponent {
  private readonly registry = inject(SolarisIconRegistryService);
  private readonly config = inject(SOLARIS_ICONS_CONFIG, { optional: true });
  private readonly strictResolution =
    inject(SOLARIS_ICON_STRICT_RESOLUTION, { optional: true }) ?? false;
  private readonly diagnosticsHandler = inject(SOLARIS_ICON_DIAGNOSTICS, {
    optional: true,
  });
  private readonly instanceIds = inject(SolarisIconInstanceIds);
  private readonly idPrefix = `${this.instanceIds.next()}`;
  private readonly warnedDiagnostics = new Set<string>();
  // Exception: shared-definitions — provisioned definition arrays and concepts
  // Exception: shared-definitions — are frozen at provision time and shared by
  // Exception: shared-definitions — reference across component instances; this
  // Exception: shared-definitions — component only scans for its own name.
  private readonly definitionSets =
    inject(SOLARIS_ICON_DEFINITIONS, { optional: true }) ?? [];

  readonly name = input.required<string>();
  readonly variant = input<SolarisIconVariant>();
  readonly size = input<number | string>();
  readonly strokeWidth = input<number>();
  readonly absoluteStrokeWidth = input(false);
  readonly secondaryColor = input<string>();
  readonly secondaryOpacity = input<number>();
  readonly ariaLabel = input<string>();
  readonly decorative = input(true);
  readonly inheritColor = input<boolean>(true);

  protected readonly renderConcept = computed<
    SolarisIconRenderConcept | undefined
  >(() => {
    const iconName = this.name();
    return (
      this.findLocalConcept(iconName) ??
      this.registry.getRenderConcept(iconName)
    );
  });

  readonly resolvedVariant = computed<SolarisIconVariant>(
    () => this.variant() ?? this.config?.defaultVariant ?? 'outline',
  );

  readonly effectiveVariant = computed<SolarisIconVariant | null>(
    () => this.resolution().resolved,
  );

  readonly isFallback = computed(() => {
    const resolution = this.resolution();
    return resolution.fallback && resolution.available;
  });

  readonly isUnavailable = computed(() => !this.resolution().available);

  protected readonly sizeCss = computed<string | null>(() => {
    const size = this.size() ?? this.config?.defaultSize ?? null;
    if (size === null || size === undefined) return null;
    // Exception: arbitrary CSS values are forbidden by default — icon size
    // Exception: arbitrary CSS values are forbidden by default — accepts
    // Exception: arbitrary CSS values are forbidden by default — developer-provided
    // Exception: arbitrary CSS values are forbidden by default — strings under Angular style sanitization.
    return typeof size === 'number' ? `${size}px` : size;
  });

  protected readonly isHidden = computed(() => this.decorative());
  protected readonly accessibleLabel = computed(() => this.ariaLabel() ?? '');
  protected readonly hasSemanticLabel = computed(
    () => !this.decorative() && !!this.ariaLabel(),
  );

  protected readonly viewModel = computed<IconViewModel | undefined>(() => {
    const concept = this.renderConcept();
    const resolution = this.resolution();
    if (!concept || !resolution.available || resolution.resolved === null) {
      return undefined;
    }
    const artwork = concept.artworks[resolution.resolved];
    if (!artwork) return undefined;
    const view = buildRenderView({
      artwork,
      strokeWidth: this.strokeWidth(),
      defaultStrokeWidth: this.config?.defaultStrokeWidth,
      inheritColor: this.inheritColor(),
      vectorEffectWrap:
        this.absoluteStrokeWidth() &&
        resolution.resolved === 'outline' &&
        !this.hasOwnColors(),
      secondaryColor: this.secondaryColor(),
      secondaryOpacity: this.secondaryOpacity(),
      idPrefix: this.idPrefix,
    });
    return {
      viewBox: view.viewBox,
      fill: view.root['fill'] ?? null,
      stroke: view.root['stroke'] ?? null,
      strokeWidth: view.root['stroke-width'] ?? null,
      linecap: view.root['stroke-linecap'] ?? 'round',
      linejoin: view.root['stroke-linejoin'] ?? 'round',
      variant: resolution.resolved,
      nodes: view.nodes as unknown as SolarisIconSvgNode[],
    };
  });

  protected readonly hasOwnColors = computed(() => {
    const concept = this.renderConcept();
    const resolution = this.resolution();
    const artwork =
      concept?.artworks[resolution.resolved ?? 'outline'] ??
      concept?.artworks['outline'];
    if (!artwork) return false;
    return detectOwnColors(artwork.nodes, artwork.root);
  });

  private findLocalConcept(name: string): SolarisIconRenderConcept | undefined {
    for (const set of this.definitionSets) {
      for (const concept of set) {
        if (concept.name === name) return concept;
      }
    }
    return undefined;
  }

  private readonly resolution = computed<SolarisIconResolution>(() => {
    const iconName = this.name();
    const requested = NO_VARIANT_ICONS.has(iconName)
      ? 'outline'
      : this.resolvedVariant();
    const local = this.findLocalConcept(iconName);
    if (local !== undefined) {
      const resolution = resolveSolarisIconVariant(
        local.availability,
        requested,
        {
          strict: this.strictResolution,
        },
      );
      if (resolution.reason === 'fallback-outline') {
        this.emitDiagnostic({
          code: 'solaris.icon.variant-fallback',
          concept: iconName,
          requested,
          resolved: resolution.resolved,
          strict: this.strictResolution,
        });
      } else if (resolution.reason === 'strict-unavailable') {
        this.emitDiagnostic({
          code: 'solaris.icon.variant-unavailable',
          concept: iconName,
          requested,
          resolved: null,
          strict: this.strictResolution,
        });
      }
      return resolution;
    }
    return resolveSolarisRegisteredIcon({
      knownNames: this.registry.knownNames,
      availabilityByName: this.registry.availabilityByName,
      name: iconName,
      requested,
      options: { strict: this.strictResolution },
      onDiagnostic: (event) => this.emitDiagnostic(event),
    });
  });

  private emitDiagnostic(event: SolarisIconResolutionDiagnostic): void {
    if (this.diagnosticsHandler) {
      this.diagnosticsHandler(event);
      return;
    }
    if (!isDevMode()) return;
    const key = `${event.code}:${event.concept}:${String(event.requested)}`;
    if (this.warnedDiagnostics.has(key)) return;
    this.warnedDiagnostics.add(key);
    const shown =
      event.resolved === null ? 'unavailable' : `showing "${event.resolved}"`;
    console.warn(
      `[solaris-icon] ${event.code}: "${event.concept}" requested "${String(event.requested)}", ${shown}.`,
    );
  }
}
