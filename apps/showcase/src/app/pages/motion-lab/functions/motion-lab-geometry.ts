export interface CurveEditorGeometry {
  readonly viewWidth: number;
  readonly viewHeight: number;
  readonly originX: number;
  readonly originY: number;
  readonly destinationX: number;
  readonly destinationY: number;
  readonly trackWidth: number;
  readonly trackHeight: number;
}

export const MOTION_LAB_CURVE_EDITOR: CurveEditorGeometry = {
  viewWidth: 252,
  viewHeight: 159,
  originX: 31,
  originY: 111,
  destinationX: 233,
  destinationY: 45,
  trackWidth: 202,
  trackHeight: 66,
};

export function curvePathFor(
  curve: readonly [number, number, number, number],
  geometry: CurveEditorGeometry = MOTION_LAB_CURVE_EDITOR,
): string {
  const [x1, y1, x2, y2] = curve;
  return (
    `M${geometry.originX} ${geometry.originY} ` +
    `C${geometry.originX + geometry.trackWidth * x1} ${geometry.originY - geometry.trackHeight * y1} ` +
    `${geometry.originX + geometry.trackWidth * x2} ${geometry.originY - geometry.trackHeight * y2} ` +
    `${geometry.destinationX} ${geometry.destinationY}`
  );
}

export function curveHandlePosition(
  curve: readonly [number, number, number, number],
  handle: number,
  geometry: CurveEditorGeometry = MOTION_LAB_CURVE_EDITOR,
): { readonly x: number; readonly y: number } {
  const coordinate = handle === 0 ? 0 : 2;
  return {
    x: geometry.originX + geometry.trackWidth * curve[coordinate],
    y: geometry.originY - geometry.trackHeight * curve[coordinate + 1],
  };
}

export function curvePointerToValues(
  clientX: number,
  clientY: number,
  rect: {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
  },
  geometry: CurveEditorGeometry = MOTION_LAB_CURVE_EDITOR,
): { readonly x: number; readonly y: number } {
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: 0, y: 0 };
  }
  const viewX = ((clientX - rect.left) / rect.width) * geometry.viewWidth;
  const viewY = ((clientY - rect.top) / rect.height) * geometry.viewHeight;
  return {
    x: (viewX - geometry.originX) / geometry.trackWidth,
    y: (geometry.originY - viewY) / geometry.trackHeight,
  };
}
