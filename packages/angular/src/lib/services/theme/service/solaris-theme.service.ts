import { Injectable, inject, PLATFORM_ID, DOCUMENT } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import type {
  SolarisDensity,
  SolarisPreset,
} from '../model/solaris-theme.types';
import { SOLARIS_THEME_CONFIG } from '../token/solaris-theme.tokens';

export const SOLARIS_DENSITY_DEFAULT_ATTRIBUTE = 'data-density-default';
export const SOLARIS_PRESET_DEFAULT_ATTRIBUTE = 'data-preset-default';

const DENSITIES: ReadonlySet<string> = new Set([
  'compact',
  'normal',
  'comfortable',
]);

const PRESETS: ReadonlySet<string> = new Set(['obsidian', 'graphite']);

const PRESET_CONTEXT_ATTRIBUTES = [
  'data-preset',
  'data-theme',
  'data-density',
] as const;

type PresetContextAttribute = (typeof PRESET_CONTEXT_ATTRIBUTES)[number];

const PRESET_DENSITY_DEFAULT: Record<SolarisPreset, SolarisDensity> = {
  graphite: 'compact',
  obsidian: 'normal',
};

@Injectable({ providedIn: 'root' })
export class SolarisThemeService {
  private readonly config = inject(SOLARIS_THEME_CONFIG, { optional: true });
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly propagated = new WeakMap<
    HTMLElement,
    Partial<Record<PresetContextAttribute, string | null>>
  >();
  private readonly staticScopes = new WeakMap<
    HTMLElement,
    Set<PresetContextAttribute>
  >();

  get colorScheme(): string {
    return this.config?.colorScheme ?? 'system';
  }

  get density(): SolarisDensity {
    const explicit = this.config?.density;
    if (explicit) {
      return explicit;
    }
    return (
      this.readDensityDefaultAttribute() ??
      this.readDensityDefaultCss() ??
      PRESET_DENSITY_DEFAULT[this.preset]
    );
  }

  get preset(): SolarisPreset {
    const explicit = this.config?.preset;
    if (explicit) {
      return explicit;
    }
    return (
      this.readPresetDefaultAttribute() ??
      this.readPresetDefaultCss() ??
      'obsidian'
    );
  }

  get reducedMotion(): string {
    return this.config?.reducedMotion ?? 'auto';
  }

  applyOverlayThemeContext(
    overlayElement: HTMLElement,
    origin?: Element | null,
  ): void {
    const scope = origin ?? this.document.activeElement;
    const previous = this.propagated.get(overlayElement) ?? {};
    const next: Partial<Record<PresetContextAttribute, string | null>> = {
      ...previous,
    };
    let statics = this.staticScopes.get(overlayElement);
    for (const attribute of PRESET_CONTEXT_ATTRIBUTES) {
      const value =
        scope?.closest?.(`[${attribute}]`)?.getAttribute(attribute) ?? null;
      const current = overlayElement.getAttribute(attribute);
      if (current !== null && previous[attribute] === undefined) {
        // Exception: overlay-owned scope — an attribute present before any
        // propagation is a static declaration and is never overwritten or
        // removed, no matter how often the overlay is reused. Static
        // identity is recorded once so a later origin carrying the same
        // value cannot launder it into propagated state.
        (statics ??= new Set()).add(attribute);
        this.staticScopes.set(overlayElement, statics);
      }
      if (statics?.has(attribute)) {
        next[attribute] = current;
        continue;
      }
      if (value === null) {
        if (previous[attribute] != null) {
          overlayElement.removeAttribute(attribute);
        }
        next[attribute] = null;
      } else {
        if (current !== value) {
          overlayElement.setAttribute(attribute, value);
        }
        next[attribute] = value;
      }
    }
    this.propagated.set(overlayElement, next);
  }

  private readDensityDefaultAttribute(): SolarisDensity | null {
    const value = this.document.documentElement
      .getAttribute(SOLARIS_DENSITY_DEFAULT_ATTRIBUTE)
      ?.trim();
    if (value && DENSITIES.has(value)) {
      return value as SolarisDensity;
    }
    return null;
  }

  private readDensityDefaultCss(): SolarisDensity | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    const value = getComputedStyle(this.document.documentElement)
      .getPropertyValue('--solaris-density-default')
      .trim();
    if (DENSITIES.has(value)) {
      return value as SolarisDensity;
    }
    return null;
  }

  private readPresetDefaultAttribute(): SolarisPreset | null {
    const value = this.document.documentElement
      .getAttribute(SOLARIS_PRESET_DEFAULT_ATTRIBUTE)
      ?.trim();
    if (value && PRESETS.has(value)) {
      return value as SolarisPreset;
    }
    return null;
  }

  private readPresetDefaultCss(): SolarisPreset | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    const value = getComputedStyle(this.document.documentElement)
      .getPropertyValue('--solaris-preset-default')
      .trim();
    if (PRESETS.has(value)) {
      return value as SolarisPreset;
    }
    return null;
  }
}
