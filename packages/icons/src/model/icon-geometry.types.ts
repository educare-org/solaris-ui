import type { SolarisIconNodeSemantics } from './icon-layer.types';

export type SolarisIconSvgTag =
  | 'g'
  | 'mask'
  | 'path'
  | 'circle'
  | 'rect'
  | 'line'
  | 'polyline'
  | 'polygon'
  | 'ellipse';

export interface SolarisIconSvgAttributes {
  readonly id?: string;
  readonly mask?: string;
  readonly d?: string;
  readonly points?: string;
  readonly cx?: number;
  readonly cy?: number;
  readonly r?: number;
  readonly rx?: number;
  readonly ry?: number;
  readonly x?: number;
  readonly y?: number;
  readonly x1?: number;
  readonly y1?: number;
  readonly x2?: number;
  readonly y2?: number;
  readonly width?: number;
  readonly height?: number;
  readonly fill?: string;
  readonly fillRule?: 'nonzero' | 'evenodd';
  readonly fillOpacity?: string | number;
  readonly clipRule?: 'nonzero' | 'evenodd';
  readonly stroke?: string;
  readonly strokeWidth?: string | number;
  readonly strokeLinecap?: 'butt' | 'round' | 'square';
  readonly strokeLinejoin?: 'miter' | 'round' | 'bevel' | 'arcs';
  readonly strokeOpacity?: string | number;
  readonly opacity?: string | number;
  readonly transform?: string;
  readonly vectorEffect?: string;
}

export interface SolarisIconSvgNode {
  readonly tag: SolarisIconSvgTag;
  readonly attrs: SolarisIconSvgAttributes;
  readonly children: readonly SolarisIconSvgNode[];
  readonly semantics?: SolarisIconNodeSemantics;
}

export type SolarisIconViewBox = string;

export interface SolarisIconRootPresentation {
  readonly fill?: string;
  readonly stroke?: string;
  readonly strokeWidth?: string | number;
  readonly strokeLinecap?: string;
  readonly strokeLinejoin?: string;
}
