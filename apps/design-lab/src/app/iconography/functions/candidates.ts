import {
  isSafeIconSvgInner,
  sanitizedInnerToNodes,
  type SolarisIconSvgNode,
} from '@solaris-ui/angular';
import type {
  CandidateArtwork,
  CandidateVariant,
  OrderedArtLayer,
} from '../model/icon-candidate.model';

const SVG_WRAPPER_RE = /<svg\b([^>]*)>([\s\S]*?)<\/svg\s*>/i;
const ROOT_ATTR_RE = /([a-zA-Z-]+)\s*=\s*"([^"]*)"/g;
const CANDIDATE_VIEWBOX = '0 0 24 24';
const CONTAINER_TAGS: ReadonlySet<string> = new Set(['g', 'mask']);
// Experimental secondary convention (explicit, sanitizer-safe):
// a secondary shape carries fill="currentColor" with a fill-opacity marker
// and stroke="none". A container may carry an opacity/fill-opacity marker
// only when every descendant follows the leaf convention. Opacity alone on
// an unfilled stroke never marks a secondary layer.
const SECONDARY_MARKERS: ReadonlySet<string> = new Set([
  'opacity',
  'fill-opacity',
  'stroke-opacity',
]);
const STRIPPED_SECONDARY_ATTRS: ReadonlySet<string> = new Set([
  'fill',
  'stroke',
  'stroke-width',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
]);

export interface CandidateFileReport {
  readonly label: string;
  readonly issues: readonly string[];
}

export function extractCandidateDocument(raw: string): {
  inner: string;
  viewBox: string;
  rootAttrs: Readonly<Record<string, string>>;
} | null {
  const trimmed = raw.trim();
  const match = SVG_WRAPPER_RE.exec(trimmed);
  if (!match || match[0] !== trimmed) return null;
  const rootAttrs: Record<string, string> = {};
  ROOT_ATTR_RE.lastIndex = 0;
  let found: RegExpExecArray | null;
  while ((found = ROOT_ATTR_RE.exec(match[1])) !== null) {
    rootAttrs[found[1].toLowerCase()] = found[2];
  }
  return {
    inner: match[2],
    viewBox: (rootAttrs['viewbox'] ?? '').trim(),
    rootAttrs,
  };
}

function hasSecondaryMarker(node: SolarisIconSvgNode): boolean {
  if (Object.keys(node.attrs).some((name) => SECONDARY_MARKERS.has(name))) {
    return true;
  }
  return (
    CONTAINER_TAGS.has(node.tag) &&
    node.children.length > 0 &&
    node.children.every(hasSecondaryMarker)
  );
}

function hasMixedContainer(node: SolarisIconSvgNode): boolean {
  if (!CONTAINER_TAGS.has(node.tag)) return false;
  const markers = node.children.map(hasSecondaryMarkerOrSelf);
  if (markers.includes(true) && markers.includes(false)) return true;
  return node.children.some(hasMixedContainer);
}

function hasSecondaryMarkerOrSelf(node: SolarisIconSvgNode): boolean {
  return hasSecondaryMarker(node);
}

function stripSecondaryPaint(node: SolarisIconSvgNode): SolarisIconSvgNode {
  const attrs: Record<string, string> = {};
  for (const [name, value] of Object.entries(node.attrs)) {
    if (!STRIPPED_SECONDARY_ATTRS.has(name)) attrs[name] = value;
  }
  return {
    tag: node.tag,
    attrs,
    children: node.children.map(stripSecondaryPaint),
  };
}

function stripDimPaint(node: SolarisIconSvgNode): SolarisIconSvgNode {
  const attrs: Record<string, string> = {};
  for (const [name, value] of Object.entries(node.attrs)) {
    if (!SECONDARY_MARKERS.has(name)) attrs[name] = value;
  }
  return {
    tag: node.tag,
    attrs,
    children: node.children.map(stripDimPaint),
  };
}

function isDimLeaf(node: SolarisIconSvgNode): boolean {
  if (CONTAINER_TAGS.has(node.tag)) return false;
  const fill = node.attrs['fill'];
  return fill === undefined || fill === 'none';
}

function isDimSecondary(node: SolarisIconSvgNode): boolean {
  if (CONTAINER_TAGS.has(node.tag)) {
    return (
      node.children.length > 0 && node.children.every(isDimSecondaryOrSelf)
    );
  }
  return isDimLeaf(node);
}

function isDimSecondaryOrSelf(node: SolarisIconSvgNode): boolean {
  return isDimSecondary(node);
}

function stripSecondary(
  node: SolarisIconSvgNode,
  dim: boolean,
): SolarisIconSvgNode {
  return dim ? stripDimPaint(node) : stripSecondaryPaint(node);
}

function splitNode(node: SolarisIconSvgNode): {
  primary: SolarisIconSvgNode | null;
  secondary: SolarisIconSvgNode | null;
  dim: boolean;
} {
  if (!CONTAINER_TAGS.has(node.tag)) {
    if (!hasSecondaryMarker(node))
      return { primary: node, secondary: null, dim: false };
    const dim = isDimLeaf(node);
    return {
      primary: null,
      secondary: stripSecondary(node, dim),
      dim,
    };
  }
  if (
    Object.keys(node.attrs).some((name) => SECONDARY_MARKERS.has(name)) &&
    !hasMixedContainer(node)
  ) {
    const dim = isDimSecondary(node);
    return { primary: null, secondary: stripSecondary(node, dim), dim };
  }
  const primaryChildren: SolarisIconSvgNode[] = [];
  const secondaryChildren: SolarisIconSvgNode[] = [];
  let dimSeen = false;
  let fillSeen = false;
  for (const child of node.children) {
    const split = splitNode(child);
    if (split.primary) primaryChildren.push(split.primary);
    if (split.secondary) {
      secondaryChildren.push(split.secondary);
      if (split.dim) dimSeen = true;
      else fillSeen = true;
    }
  }
  // Mixed containers are rejected by validation; the merged fallback below
  // only serves direct parse calls with invalid art and keeps one wrapper
  // per paint group. Flavor mixing inside it is not representable.
  return {
    primary:
      primaryChildren.length > 0
        ? { tag: node.tag, attrs: node.attrs, children: primaryChildren }
        : null,
    secondary:
      secondaryChildren.length > 0
        ? { tag: node.tag, attrs: {}, children: secondaryChildren }
        : null,
    dim: dimSeen && !fillSeen && secondaryChildren.length > 0,
  };
}

export function parseCandidateArtwork(raw: string): CandidateArtwork | null {
  const document = extractCandidateDocument(raw);
  if (!document || document.viewBox !== CANDIDATE_VIEWBOX) return null;
  const nodes = sanitizedInnerToNodes(document.inner);
  if (nodes.length === 0) return null;
  const primary: SolarisIconSvgNode[] = [];
  const secondary: SolarisIconSvgNode[] = [];
  const ordered: OrderedArtLayer[] = [];
  for (const node of nodes) {
    const split = splitNode(node);
    if (split.primary) {
      primary.push(split.primary);
      // Homogeneous top-level nodes keep file order; mixed containers are
      // rejected by validation so flattening never hides paint order here.
      ordered.push({ node: split.primary, secondary: false, dim: false });
    }
    if (split.secondary) {
      secondary.push(split.secondary);
      ordered.push({ node: split.secondary, secondary: true, dim: split.dim });
    }
  }
  if (primary.length === 0 && secondary.length === 0) return null;
  return { fileStroke: rootStrokeWidth(raw), primary, secondary, ordered };
}

export function rootStrokeWidth(raw: string): number | null {
  const document = extractCandidateDocument(raw);
  const value = document?.rootAttrs['stroke-width'];
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function validateCandidateFile(
  label: string,
  variant: CandidateVariant,
  raw: string,
): CandidateFileReport {
  const issues: string[] = [];
  const document = extractCandidateDocument(raw);
  if (!document) {
    return { label, issues: ['Requires a single root <svg> element.'] };
  }
  if (document.viewBox !== CANDIDATE_VIEWBOX) {
    issues.push(
      `Requires viewBox "${CANDIDATE_VIEWBOX}" but found "${document.viewBox || 'missing'}".`,
    );
  }
  if (document.inner.trim().length === 0) {
    issues.push('Requires at least one SVG shape element.');
  }
  if (!isSafeIconSvgInner(document.inner)) {
    issues.push(
      'Inner markup must pass the production icon sanitizer unchanged.',
    );
  }
  if (/\sid\s*=/i.test(raw)) {
    issues.push(
      'Candidate art must not declare id attributes, avoiding collisions between repeated instances.',
    );
  }
  if (
    /<\s*mask[\s>]/i.test(document.inner) ||
    /\smask\s*=/i.test(document.inner)
  ) {
    issues.push(
      'Candidate art must not use masks while authorship stays id-free.',
    );
  }
  if (
    /<\s*use[\s>]/i.test(document.inner) ||
    /url\s*\(/i.test(document.inner)
  ) {
    issues.push(
      'Candidate art must not reference external shapes or paint servers.',
    );
  }
  const nodes = sanitizedInnerToNodes(document.inner);
  const markers = nodes.filter(hasSecondaryMarkerOrSelf);
  if (variant === 'outline' && markers.length > 0) {
    issues.push('Outline art must keep every layer at full opacity.');
  }
  if (variant === 'solid' && markers.length > 0) {
    issues.push('Solid art must use flat fills without opacity layers.');
  }
  if (variant === 'duotone' && markers.length === 0) {
    issues.push(
      'Duotone art must mark at least one secondary shape with fill-opacity or opacity.',
    );
  }
  if (nodes.some(hasMixedContainer)) {
    issues.push(
      'Container elements must not mix primary and secondary descendants.',
    );
  }
  if (variant === 'duotone') {
    const secondaryLeaves: SolarisIconSvgNode[] = [];
    const collectSecondary = (node: SolarisIconSvgNode): void => {
      if (!CONTAINER_TAGS.has(node.tag)) {
        secondaryLeaves.push(node);
        return;
      }
      if (Object.keys(node.attrs).some((name) => SECONDARY_MARKERS.has(name))) {
        const collectAll = (child: SolarisIconSvgNode): void => {
          if (!CONTAINER_TAGS.has(child.tag)) {
            secondaryLeaves.push(child);
            return;
          }
          child.children.forEach(collectAll);
        };
        node.children.forEach(collectAll);
        return;
      }
      node.children.filter(hasSecondaryMarkerOrSelf).forEach(collectSecondary);
    };
    nodes.filter(hasSecondaryMarkerOrSelf).forEach(collectSecondary);
    if (
      secondaryLeaves.some(
        (leaf) =>
          leaf.tag !== 'g' &&
          leaf.tag !== 'mask' &&
          (leaf.attrs['fill'] === 'none' || !('fill' in leaf.attrs)) &&
          leaf.attrs['stroke'] === 'none',
      )
    ) {
      issues.push(
        'Secondary shapes must carry fill paint or a dimmed stroke, never stroke="none" without fill.',
      );
    }
  }
  return { label, issues };
}

export function availableCandidateVariants(entry: {
  readonly outline?: unknown;
  readonly solid?: unknown;
  readonly duotone?: unknown;
}): readonly CandidateVariant[] {
  const variants: CandidateVariant[] = ['outline'];
  if (entry.solid !== undefined) variants.push('solid');
  if (entry.duotone !== undefined) variants.push('duotone');
  return variants;
}
