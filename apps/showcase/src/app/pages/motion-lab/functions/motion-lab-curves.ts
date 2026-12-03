export type CubicBezierCurve = readonly [number, number, number, number];

export function clampCurveCoordinate(index: number, value: number): number {
  const minimum = index % 2 === 0 ? 0 : -0.5;
  const maximum = index % 2 === 0 ? 1 : 1.5;
  return Math.round(Math.min(maximum, Math.max(minimum, value)) * 100) / 100;
}

export function updateCurveCoordinate(
  curve: CubicBezierCurve,
  index: number,
  value: number,
): CubicBezierCurve {
  const next: [number, number, number, number] = [...curve];
  next[index] = clampCurveCoordinate(index, value);
  return next;
}

export function cubicBezierCss(curve: CubicBezierCurve): string {
  return `cubic-bezier(${curve.join(', ')})`;
}

export function easingProgress(
  curve: CubicBezierCurve,
  fraction: number,
): number {
  if (fraction <= 0) {
    return 0;
  }
  if (fraction >= 1) {
    return 1;
  }
  const x1 = curve[0];
  const y1 = curve[1];
  const x2 = curve[2];
  const y2 = curve[3];
  let lower = 0;
  let upper = 1;
  for (let step = 0; step < 25; step += 1) {
    const mid = (lower + upper) / 2;
    const x =
      3 * (1 - mid) * (1 - mid) * mid * x1 +
      3 * (1 - mid) * mid * mid * x2 +
      mid * mid * mid;
    if (x < fraction) {
      lower = mid;
    } else {
      upper = mid;
    }
  }
  const solved = (lower + upper) / 2;
  const inverse = 1 - solved;
  return (
    3 * inverse * inverse * solved * y1 +
    3 * inverse * solved * solved * y2 +
    solved * solved * solved
  );
}

export function parseCssDuration(value: string): number {
  const normalized = value.trim().toLowerCase();
  if (normalized.endsWith('ms')) {
    return Number.parseFloat(normalized);
  }
  if (normalized.endsWith('s')) {
    return Number.parseFloat(normalized) * 1000;
  }
  return Number.parseFloat(normalized) || 0;
}
