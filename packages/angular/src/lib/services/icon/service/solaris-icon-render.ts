import type { SolarisIconDefinition } from '../model/solaris-icon-definition.interface';
import type {
  SolarisIconRenderArtwork,
  SolarisIconRenderConcept,
  SolarisIconRenderNode,
} from '../model/solaris-icon-render.types';

const KEBAB: Record<string, string> = {
  fillRule: 'fill-rule',
  clipRule: 'clip-rule',
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  fillOpacity: 'fill-opacity',
  strokeOpacity: 'stroke-opacity',
  vectorEffect: 'vector-effect',
};

function toKebab(key: string): string {
  return KEBAB[key] ?? key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

const FORBIDDEN_ATTRS = new Set(['__proto__', 'constructor', 'prototype']);

function toRenderAttrs(
  attrs: Record<string, string | number | undefined>,
): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || FORBIDDEN_ATTRS.has(key)) continue;
    const kebab = toKebab(key);
    if (FORBIDDEN_ATTRS.has(kebab)) continue;
    out[kebab] = value;
  }
  return out;
}

const ALLOWED_RENDER_TAGS = new Set([
  'g',
  'mask',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
]);

const ALLOWED_RENDER_ATTRS = new Set([
  'id',
  'mask',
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
  'fill-rule',
  'fill-opacity',
  'clip-rule',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-opacity',
  'opacity',
  'transform',
  'vector-effect',
]);

const UNSAFE_RENDER_VALUE_RE =
  /<\s*script|javascript:|vbscript:|data:text\/html|expression\s*\(|on\w+\s*=/i;
const EXTERNAL_URL_RE = /url\(\s*["']?(?!#)/i;

function isUnsafeRenderValue(value: string | number): boolean {
  if (typeof value !== 'string') return false;
  return (
    UNSAFE_RENDER_VALUE_RE.test(value) ||
    EXTERNAL_URL_RE.test(value) ||
    /data:/i.test(value)
  );
}

export function customDefinitionToRenderConcept(
  definition: SolarisIconDefinition,
): SolarisIconRenderConcept {
  const root: Record<string, string | number> = {};
  if (definition.fill !== undefined && !isUnsafeRenderValue(definition.fill))
    root['fill'] = definition.fill;
  if (
    definition.stroke !== undefined &&
    !isUnsafeRenderValue(definition.stroke)
  )
    root['stroke'] = definition.stroke;
  if (definition.strokeWidth !== undefined)
    root['stroke-width'] = definition.strokeWidth;
  if (
    definition.strokeLinecap !== undefined &&
    !isUnsafeRenderValue(definition.strokeLinecap)
  )
    root['stroke-linecap'] = definition.strokeLinecap;
  if (
    definition.strokeLinejoin !== undefined &&
    !isUnsafeRenderValue(definition.strokeLinejoin)
  )
    root['stroke-linejoin'] = definition.strokeLinejoin;
  const nodes: SolarisIconRenderNode[] = [];
  for (const element of definition.elements) {
    const { type, ...rest } = element as unknown as Record<
      string,
      string | number | undefined
    >;
    if (typeof type !== 'string' || !ALLOWED_RENDER_TAGS.has(type)) continue;
    const attrs = toRenderAttrs(rest);
    const safe: Record<string, string | number> = {};
    for (const [key, value] of Object.entries(attrs)) {
      if (!ALLOWED_RENDER_ATTRS.has(key)) continue;
      if (isUnsafeRenderValue(value)) continue;
      safe[key] = value;
    }
    nodes.push({
      tag: type as SolarisIconRenderNode['tag'],
      attrs: safe,
      children: [],
    });
  }
  return {
    name: definition.name,
    availability: { outline: 'dedicated', solid: 'absent', duotone: 'absent' },
    artworks: {
      outline: {
        viewBox: definition.viewBox,
        root,
        semanticsProvenance: 'legacy-unconfirmed',
        nodes,
      },
    },
  };
}

function isConcretePaint(value: string | number | undefined): boolean {
  return (
    typeof value === 'string' && value !== 'none' && value !== 'currentColor'
  );
}

export function detectOwnColors(
  nodes: SolarisIconRenderNode[],
  root?: Record<string, string | number>,
): boolean {
  if (isConcretePaint(root?.['fill'])) return true;
  if (isConcretePaint(root?.['stroke'])) return true;
  const stack = [...nodes];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    if (isConcretePaint(node.attrs['fill'])) return true;
    if (isConcretePaint(node.attrs['stroke'])) return true;
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      const child = node.children[index];
      if (child) stack.push(child);
    }
  }
  return false;
}

function numericAttr(value: string | number | undefined): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface SolarisIconStrokeOverride {
  readonly effectiveWidth: number;
  readonly scale: number | null;
}

export function resolveStrokeOverride(
  root: Record<string, string | number>,
  overrideWidth: number | undefined,
): SolarisIconStrokeOverride | null {
  if (overrideWidth === undefined || !Number.isFinite(overrideWidth)) {
    return null;
  }
  const base = numericAttr(root['stroke-width']);
  if (base === null || base <= 0) return null;
  if (overrideWidth === base) return null;
  return { effectiveWidth: overrideWidth, scale: overrideWidth / base };
}

const UNSAFE_COLOR_RE = /url\(|javascript:|data:|expression\(|[;"'<>\\]/i;

const COLOR_KEYWORDS = new Set([
  'currentcolor',
  'transparent',
  'inherit',
  'initial',
  'unset',
  'revert',
]);

const SAFE_COLOR_RE =
  /^(?:#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|(?:rgb|hsl)a?\([^()]*\)|[a-zA-Z][a-zA-Z0-9-]{0,30})$/;

export function sanitizeSecondaryColor(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed === '' || UNSAFE_COLOR_RE.test(trimmed)) return null;
  const lower = trimmed.toLowerCase();
  if (COLOR_KEYWORDS.has(lower)) return trimmed;
  if (!SAFE_COLOR_RE.test(trimmed)) return null;
  return trimmed;
}

export function normalizeSecondaryOpacity(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function isCurrentColorPaint(value: string | number | undefined): boolean {
  return value === undefined || value === 'currentColor';
}

const URL_REF_RE = /url\(\s*["']?#([^)"'\s]+)["']?\s*\)/gi;

export function namespaceRenderIds(
  nodes: SolarisIconRenderNode[],
  prefix: string,
): SolarisIconRenderNode[] {
  if (!prefix) return nodes;
  const ids = new Set<string>();
  const collect = (list: SolarisIconRenderNode[]): void => {
    for (const node of list) {
      const id = node.attrs['id'];
      if (typeof id === 'string' && id !== '') ids.add(id);
      collect(node.children);
    }
  };
  collect(nodes);
  if (ids.size === 0) return nodes;
  const rewrite = (value: string): string =>
    value.replace(URL_REF_RE, (full: string, target: string) =>
      ids.has(target) ? `url(#${prefix}-${target})` : full,
    );
  const mapNode = (node: SolarisIconRenderNode): SolarisIconRenderNode => {
    const attrs: Record<string, string | number> = {};
    for (const [key, value] of Object.entries(node.attrs)) {
      if (typeof value === 'string' && value.includes('url(')) {
        attrs[key] = rewrite(value);
      } else {
        attrs[key] = value;
      }
    }
    const id = attrs['id'];
    if (typeof id === 'string' && ids.has(id)) {
      attrs['id'] = `${prefix}-${id}`;
    }
    return {
      ...node,
      attrs,
      children: node.children.map(mapNode),
    };
  };
  return nodes.map(mapNode);
}

export interface SolarisIconDuotoneCustomization {
  readonly color: string | null;
  readonly opacity: number | null;
}

interface CustomizationScope {
  readonly role: 'primary' | 'secondary';
  readonly treatment: 'fill' | 'dim' | null;
  readonly sealed: boolean;
}

function isContainerTag(tag: string): boolean {
  return tag === 'g' || tag === 'mask';
}

function childScope(
  node: SolarisIconRenderNode,
  scope: CustomizationScope,
): CustomizationScope {
  const semantics = node.semantics;
  if (semantics?.role === 'secondary') {
    return { role: 'secondary', treatment: semantics.treatment, sealed: false };
  }
  if (semantics?.role === 'primary') {
    return { role: 'primary', treatment: null, sealed: scope.sealed };
  }
  return scope;
}

export function applyDuotoneCustomization(
  nodes: SolarisIconRenderNode[],
  semanticsProvenance: string,
  customization: SolarisIconDuotoneCustomization,
): SolarisIconRenderNode[] {
  const { color, opacity } = customization;
  if (semanticsProvenance !== 'authored') return nodes;
  if (color === null && opacity === null) return nodes;
  const mapNode = (
    node: SolarisIconRenderNode,
    scope: CustomizationScope,
  ): SolarisIconRenderNode => {
    if (node.tag === 'mask') return node;
    const semantics = node.semantics;
    const role = semantics?.role ?? scope.role;
    const treatment =
      semantics?.role === 'secondary' ? semantics.treatment : scope.treatment;
    if (role !== 'secondary' || scope.sealed) {
      if (node.children.length === 0) return node;
      return {
        ...node,
        children: node.children.map((child) =>
          mapNode(child, childScope(node, scope)),
        ),
      };
    }
    if (isContainerTag(node.tag)) {
      return {
        ...node,
        children: node.children.map((child) =>
          mapNode(child, childScope(node, scope)),
        ),
      };
    }
    if (treatment !== 'fill' && treatment !== 'dim') {
      return {
        ...node,
        children: node.children.map((child) =>
          mapNode(child, childScope(node, scope)),
        ),
      };
    }
    const attrs = { ...node.attrs };
    if (treatment === 'fill') {
      if (color !== null && isCurrentColorPaint(attrs['fill'])) {
        attrs['fill'] = color;
      }
      if (opacity !== null) {
        if ('fill-opacity' in attrs) attrs['fill-opacity'] = String(opacity);
        else attrs['opacity'] = String(opacity);
      }
    } else {
      if (color !== null && isCurrentColorPaint(attrs['stroke'])) {
        attrs['stroke'] = color;
      }
      if (opacity !== null) {
        if ('opacity' in attrs) attrs['opacity'] = String(opacity);
        else if ('stroke-opacity' in attrs)
          attrs['stroke-opacity'] = String(opacity);
        else attrs['opacity'] = String(opacity);
      }
    }
    return {
      ...node,
      attrs,
      children: node.children.map((child) =>
        mapNode(child, { role: 'secondary', treatment, sealed: true }),
      ),
    };
  };
  return nodes.map((node) =>
    mapNode(node, { role: 'primary', treatment: null, sealed: false }),
  );
}

export function applyStrokeScale(
  nodes: SolarisIconRenderNode[],
  scale: number | null,
): SolarisIconRenderNode[] {
  if (scale === null || scale === 1) return nodes;
  const mapNode = (node: SolarisIconRenderNode): SolarisIconRenderNode => {
    const attrs = { ...node.attrs };
    const width = numericAttr(attrs['stroke-width']);
    if (width !== null) attrs['stroke-width'] = round2(width * scale);
    if (node.children.length === 0) return { ...node, attrs };
    return { ...node, attrs, children: node.children.map(mapNode) };
  };
  return nodes.map(mapNode);
}

const ABSOLUTE_STROKE_TAGS = new Set([
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
]);

export function applyAbsoluteStrokeWidth(
  nodes: SolarisIconRenderNode[],
): SolarisIconRenderNode[] {
  const mapNode = (node: SolarisIconRenderNode): SolarisIconRenderNode => {
    const children = node.children.map(mapNode);
    if (!ABSOLUTE_STROKE_TAGS.has(node.tag)) {
      return node.children === children ? node : { ...node, children };
    }
    if (node.attrs['vector-effect'] === 'non-scaling-stroke') {
      return node.children === children ? node : { ...node, children };
    }
    return {
      ...node,
      attrs: { ...node.attrs, 'vector-effect': 'non-scaling-stroke' },
      children,
    };
  };
  return nodes.map(mapNode);
}
export function sanitizeStrokeWidth(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return undefined;
  }
  return value;
}

export interface SolarisIconRenderViewInput {
  readonly artwork: SolarisIconRenderArtwork;
  readonly strokeWidth?: number;
  readonly defaultStrokeWidth?: number;
  readonly inheritColor?: boolean;
  readonly vectorEffectWrap?: boolean;
  readonly secondaryColor?: string;
  readonly secondaryOpacity?: number;
  readonly idPrefix?: string;
}

export interface SolarisIconRenderView {
  readonly viewBox: string;
  readonly root: Record<string, string>;
  readonly nodes: SolarisIconRenderNode[];
  readonly ownColors: boolean;
  readonly effectiveStrokeWidth: number | null;
}

export function buildRenderView(
  input: SolarisIconRenderViewInput,
): SolarisIconRenderView {
  const { artwork } = input;
  const ownColors = detectOwnColors(artwork.nodes, artwork.root);
  const root: Record<string, string> = {};
  for (const [key, value] of Object.entries(artwork.root)) {
    root[key] = String(value);
  }
  const override = resolveStrokeOverride(
    artwork.root,
    sanitizeStrokeWidth(input.strokeWidth) ??
      sanitizeStrokeWidth(input.defaultStrokeWidth),
  );
  const effectiveStrokeWidth = override?.effectiveWidth ?? null;
  let nodes = artwork.nodes;
  nodes = applyStrokeScale(nodes, override?.scale ?? null);
  nodes = applyDuotoneCustomization(nodes, artwork.semanticsProvenance, {
    color: sanitizeSecondaryColor(input.secondaryColor),
    opacity: normalizeSecondaryOpacity(input.secondaryOpacity),
  });
  if (input.idPrefix) {
    nodes = namespaceRenderIds(nodes, input.idPrefix);
  }
  if (input.vectorEffectWrap === true && !ownColors && nodes.length > 0) {
    nodes = applyAbsoluteStrokeWidth(nodes);
  }
  if (ownColors) {
    if (!('stroke' in root)) root['stroke'] = 'none';
    if (!('stroke-width' in root)) root['stroke-width'] = '0';
  } else if (effectiveStrokeWidth !== null) {
    if (root['stroke'] !== 'none' || 'stroke-width' in root) {
      root['stroke-width'] = String(effectiveStrokeWidth);
    }
  } else if (root['fill'] !== undefined && root['fill'] !== 'none') {
    root['stroke'] ??= 'none';
    root['stroke-width'] ??= '0';
  }
  const inheritColor = input.inheritColor ?? true;
  if (!inheritColor && !ownColors) {
    root['stroke'] = 'none';
    root['stroke-width'] = '0';
  }
  return {
    viewBox: artwork.viewBox,
    root,
    nodes,
    ownColors,
    effectiveStrokeWidth,
  };
}
