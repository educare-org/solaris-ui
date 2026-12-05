import type { MotionLabMode, MotionLabSpatial } from '../model/motion-lab.data';

export const MOTION_LAB_DURATION_MIN_MS = 100;
export const MOTION_LAB_DURATION_MAX_MS = 800;
export const MOTION_LAB_JOURNEY_MIN_PCT = 10;
export const MOTION_LAB_JOURNEY_MAX_PCT = 100;

export function clampDurationMs(value: number): number {
  if (!Number.isFinite(value)) {
    return MOTION_LAB_DURATION_MIN_MS;
  }
  return Math.min(
    MOTION_LAB_DURATION_MAX_MS,
    Math.max(MOTION_LAB_DURATION_MIN_MS, value),
  );
}

export function clampJourneyPct(value: number): number {
  if (!Number.isFinite(value)) {
    return MOTION_LAB_JOURNEY_MAX_PCT;
  }
  return Math.min(
    MOTION_LAB_JOURNEY_MAX_PCT,
    Math.max(MOTION_LAB_JOURNEY_MIN_PCT, value),
  );
}

export function clampTimelineValue(value: number, total: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(total)) {
    return 0;
  }
  return Math.max(0, Math.min(total, value));
}

export interface TimelineTotalInput {
  readonly mode: MotionLabMode;
  readonly spatial: MotionLabSpatial;
  readonly durationMs: number;
  readonly staggerStepMs: number;
  readonly staggerCount: number;
  readonly staggerDurationMs: number;
  readonly brandDurationMs: number;
}

export function timelineTotalFor(input: TimelineTotalInput): number {
  if (input.mode === 'brand') {
    return Math.max(0, input.brandDurationMs);
  }
  if (input.mode === 'easing') {
    return Math.max(0, input.durationMs);
  }
  if (input.mode === 'spatial' && input.spatial === 'stagger') {
    const cappedFollowers = Math.min(5, Math.max(0, input.staggerCount - 1));
    return Math.max(
      0,
      input.staggerDurationMs + cappedFollowers * input.staggerStepMs,
    );
  }
  return 0;
}

export function effectiveDurationFor(
  motionReduced: boolean,
  durationMs: number,
  speed: number,
): number {
  if (motionReduced) {
    return 0;
  }
  const divisor = speed === 0 ? 1 : speed;
  return Math.round(durationMs / divisor);
}

export function staggerBarLeftFor(
  item: number,
  stepMs: number,
  totalMs: number,
): number {
  if (totalMs <= 0) {
    return 0;
  }
  return (item * stepMs * 100) / totalMs;
}

export function staggerBarWidthFor(
  durationMs: number,
  totalMs: number,
): number {
  if (totalMs <= 0) {
    return 0;
  }
  return (durationMs * 100) / totalMs;
}

export function staggerFillWidthFor(
  elapsedMs: number,
  item: number,
  stepMs: number,
  durationMs: number,
): number {
  if (durationMs <= 0) {
    return 0;
  }
  return Math.max(
    0,
    Math.min(100, ((elapsedMs - item * stepMs) / durationMs) * 100),
  );
}

export function timelineCursorLeftFor(
  elapsedMs: number,
  totalMs: number,
): number {
  if (totalMs <= 0) {
    return 0;
  }
  return (elapsedMs / totalMs) * 100;
}
