import { Injectable, inject } from '@angular/core';

import { SolarisIconRenderRegistry } from '../runtime/icon-registry';

import type {
  SolarisIconDefinition,
  SvgElement,
} from '../model/solaris-icon-definition.interface';
import type {
  SolarisIconRenderConcept,
  SolarisIconRenderNode,
} from '../model/solaris-icon-render.types';
import type { SolarisIconVariantAvailability } from './solaris-icon-resolution';
import { SOLARIS_ICONS_CONFIG } from '../token/solaris-icon.tokens';
import {
  SOLARIS_ICON_CATALOG,
  SOLARIS_ICON_DEFINITIONS,
} from '../token/solaris-icon-definitions.tokens';
import { customDefinitionToRenderConcept } from './solaris-icon-render';

const NAME_RE = /^[a-z0-9-]+$/;
const UNSAFE_RE =
  /<\s*script|javascript:|vbscript:|data:|expression\s*\(|on\w+\s*=/i;
const EXTERNAL_URL_RE = /url\(\s*["']?(?!#)/i;

function hasUnsafeValue(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  return UNSAFE_RE.test(value) || EXTERNAL_URL_RE.test(value);
}

const ALLOWED_ELEMENT_TYPES = new Set([
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
]);

const ALLOWED_ELEMENT_KEYS = new Set([
  'type',
  'd',
  'points',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'width',
  'height',
  'fill',
  'fillRule',
  'clipRule',
  'stroke',
  'strokeWidth',
  'strokeLinecap',
  'strokeLinejoin',
]);

function isValidDefinition(icon: SolarisIconDefinition): boolean {
  if (!icon || !NAME_RE.test(icon.name)) return false;
  if (hasUnsafeValue(icon.viewBox)) return false;
  if (
    hasUnsafeValue(icon.fill) ||
    hasUnsafeValue(icon.stroke) ||
    hasUnsafeValue(icon.strokeLinecap) ||
    hasUnsafeValue(icon.strokeLinejoin)
  ) {
    return false;
  }
  if (!Array.isArray(icon.elements) || icon.elements.length === 0) return false;
  return icon.elements.every((el) => {
    if (!el || !ALLOWED_ELEMENT_TYPES.has(el.type)) return false;
    return Object.entries(el).every(
      ([key, value]) => ALLOWED_ELEMENT_KEYS.has(key) && !hasUnsafeValue(value),
    );
  });
}

export function isValidSolarisIconDefinition(
  icon: SolarisIconDefinition,
): boolean {
  return isValidDefinition(icon);
}

const KEBAB_TO_CAMEL: Record<string, string> = {
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'fill-opacity': 'fillOpacity',
  'stroke-opacity': 'strokeOpacity',
  'vector-effect': 'vectorEffect',
};

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function toLegacyKey(key: string): string {
  const mapped = KEBAB_TO_CAMEL[key];
  if (mapped !== undefined) return mapped;
  return key.replace(/-([a-z])/g, (_match: string, letter: string) =>
    String(letter).toUpperCase(),
  );
}

function isSafeKey(key: string): boolean {
  return !FORBIDDEN_KEYS.has(key) && !FORBIDDEN_KEYS.has(toLegacyKey(key));
}

function toRenderKey(key: string): string {
  return key.replace(
    /([A-Z])/g,
    (letter: string) => `-${letter.toLowerCase()}`,
  );
}

const FLATTENED_CONTAINER_TAGS = new Set(['g', 'mask']);

function flattenRenderNodes(
  nodes: readonly SolarisIconRenderNode[],
): Array<Record<string, string | number>> {
  const elements: Array<Record<string, string | number>> = [];
  const stack = [...nodes].reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    if (FLATTENED_CONTAINER_TAGS.has(node.tag)) {
      for (let index = node.children.length - 1; index >= 0; index -= 1) {
        const child = node.children[index];
        if (child) stack.push(child);
      }
      continue;
    }
    const element: Record<string, string | number> = { type: node.tag };
    for (const [key, value] of Object.entries(node.attrs)) {
      if (value !== undefined && isSafeKey(key))
        element[toLegacyKey(key)] = value;
    }
    elements.push(element);
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      const child = node.children[index];
      if (child) stack.push(child);
    }
  }
  return elements;
}

const ROOT_PAINT_KEYS = [
  'fill',
  'stroke',
  'strokeWidth',
  'strokeLinecap',
  'strokeLinejoin',
] as const;

/**
 * Projects a provisioned render concept back to the legacy definition
 * shape for `getIcon` compatibility. The projection is lossy by design:
 * container nodes (`g`, `mask`) are flattened and their attributes are
 * not carried over; rendering always uses the render concept itself.
 */
export function renderConceptToLegacyDefinition(
  concept: SolarisIconRenderConcept,
): SolarisIconDefinition {
  const outline = concept.artworks['outline'];
  const definition: SolarisIconDefinition = {
    name: concept.name,
    viewBox: outline.viewBox,
    elements: flattenRenderNodes(outline.nodes) as unknown as SvgElement[],
  };
  const paint: Record<string, string | number> = {};
  for (const key of ROOT_PAINT_KEYS) {
    if (!isSafeKey(key)) continue;
    const value = outline.root[toRenderKey(key)];
    if (value !== undefined) {
      paint[key] = value;
    }
  }
  return { ...definition, ...paint } as SolarisIconDefinition;
}

@Injectable({ providedIn: 'root' })
export class SolarisIconRegistryService {
  private readonly renderRegistry =
    new SolarisIconRenderRegistry<SolarisIconRenderConcept>();
  private readonly legacyByName = new Map<string, SolarisIconDefinition>();
  private readonly catalogNames: ReadonlySet<string>;
  private availabilityCache: ReadonlyMap<
    string,
    SolarisIconVariantAvailability
  > | null = null;

  constructor() {
    const sets = inject(SOLARIS_ICON_DEFINITIONS, { optional: true }) ?? [];
    const config = inject(SOLARIS_ICONS_CONFIG, { optional: true });
    const catalog =
      inject(SOLARIS_ICON_CATALOG, { optional: true }) ??
      ([] as unknown as readonly string[]);

    this.catalogNames = new Set(catalog);

    for (const set of sets) {
      for (const concept of set) {
        this.addRenderConcept(concept);
      }
    }

    if (config?.extraIcons) {
      for (const icon of config.extraIcons) {
        this.registerIcon(icon);
      }
    }
  }

  get knownNames(): ReadonlySet<string> {
    return this.catalogNames;
  }

  get availabilityByName(): ReadonlyMap<
    string,
    SolarisIconVariantAvailability
  > {
    if (this.availabilityCache === null) {
      const availability = new Map<string, SolarisIconVariantAvailability>();
      for (const name of this.renderRegistry.names()) {
        const concept = this.renderRegistry.get(name);
        if (concept) availability.set(name, concept.availability);
      }
      this.availabilityCache = availability;
    }
    return this.availabilityCache;
  }

  hasIcon(name: string): boolean {
    return this.renderRegistry.has(name);
  }

  getIcon(name: string): SolarisIconDefinition | undefined {
    return this.legacyByName.get(name);
  }

  getRenderConcept(name: string): SolarisIconRenderConcept | undefined {
    return this.renderRegistry.get(name);
  }

  registerIcon(icon: SolarisIconDefinition): void {
    if (!isValidDefinition(icon)) return;
    if (this.renderRegistry.has(icon.name)) return;
    this.addRenderConcept(customDefinitionToRenderConcept(icon), icon);
  }

  registerIcons(icons: SolarisIconDefinition[]): void {
    for (const icon of icons) {
      this.registerIcon(icon);
    }
  }

  private addRenderConcept(
    concept: SolarisIconRenderConcept,
    legacy?: SolarisIconDefinition,
  ): void {
    if (this.renderRegistry.register(concept)) {
      this.legacyByName.set(
        concept.name,
        legacy ?? renderConceptToLegacyDefinition(concept),
      );
      this.availabilityCache = null;
    }
  }
}
