import { Injectable, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, DOCUMENT } from '@angular/core';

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

const PRESET_CONTEXT_ATTRIBUTES = ['data-preset', 'data-theme'] as const;

@Injectable({ providedIn: 'root' })
export class SolarisThemeService {
  private readonly config = inject(SOLARIS_THEME_CONFIG, { optional: true });
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);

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
      'normal'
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
    for (const attribute of PRESET_CONTEXT_ATTRIBUTES) {
      if (overlayElement.hasAttribute(attribute)) {
        continue;
      }
      const value = scope?.closest?.(`[${attribute}]`)?.getAttribute(attribute);
      if (value) {
        overlayElement.setAttribute(attribute, value);
      }
    }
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
