import {
  clampCurveCoordinate,
  cubicBezierCss,
  easingProgress,
  parseCssDuration,
  updateCurveCoordinate,
} from './motion-lab-curves';

describe('motion lab easing curves', () => {
  it('restricts x while preserving bounded undershoot and overshoot on y', () => {
    expect(clampCurveCoordinate(0, -2)).toBe(0);
    expect(clampCurveCoordinate(2, 2)).toBe(1);
    expect(clampCurveCoordinate(1, -0.25)).toBe(-0.25);
    expect(clampCurveCoordinate(3, 1.25)).toBe(1.25);
  });

  it('updates one coordinate without mutating the preset', () => {
    const preset = [0.16, 1, 0.3, 1] as const;
    const custom = updateCurveCoordinate(preset, 1, 1.2);
    expect(custom).toEqual([0.16, 1.2, 0.3, 1]);
    expect(preset).toEqual([0.16, 1, 0.3, 1]);
    expect(cubicBezierCss(custom)).toBe('cubic-bezier(0.16, 1.2, 0.3, 1)');
  });

  it('normalizes computed durations', () => {
    expect(parseCssDuration('0.68s')).toBe(680);
    expect(parseCssDuration('320ms')).toBe(320);
  });

  it('maps time fractions to eased progress through bisection', () => {
    expect(easingProgress([0.16, 1, 0.3, 1], 0)).toBe(0);
    expect(easingProgress([0.16, 1, 0.3, 1], 1)).toBe(1);
    expect(easingProgress([0.16, 1, 0.3, 1], -0.5)).toBe(0);
    expect(easingProgress([0.16, 1, 0.3, 1], 1.5)).toBe(1);
    const mid = easingProgress([0.16, 1, 0.3, 1], 0.5);
    expect(mid).toBeGreaterThan(0.5);
    expect(mid).toBeLessThan(1);
    const linear = easingProgress([0.4, 0, 0.2, 1], 0.25);
    expect(Math.abs(linear - 0.25)).toBeLessThan(0.3);
  });
});
