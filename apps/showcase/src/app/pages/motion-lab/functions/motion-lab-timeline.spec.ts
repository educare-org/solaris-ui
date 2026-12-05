import {
  clampDurationMs,
  clampJourneyPct,
  clampTimelineValue,
  effectiveDurationFor,
  staggerBarLeftFor,
  staggerBarWidthFor,
  staggerFillWidthFor,
  timelineCursorLeftFor,
  timelineTotalFor,
} from './motion-lab-timeline';

describe('motion-lab-timeline', () => {
  it('clamps lab dials into their editable ranges', () => {
    expect(clampDurationMs(50)).toBe(100);
    expect(clampDurationMs(900)).toBe(800);
    expect(clampDurationMs(400)).toBe(400);
    expect(clampDurationMs(Number.NaN)).toBe(100);
    expect(clampDurationMs(Number.POSITIVE_INFINITY)).toBe(100);
    expect(clampJourneyPct(5)).toBe(10);
    expect(clampJourneyPct(120)).toBe(100);
    expect(clampJourneyPct(Number.NaN)).toBe(100);
    expect(clampJourneyPct(50)).toBe(50);
    expect(clampTimelineValue(500, 400)).toBe(400);
    expect(clampTimelineValue(-10, 400)).toBe(0);
    expect(clampTimelineValue(Number.NaN, 400)).toBe(0);
    expect(clampTimelineValue(Number.POSITIVE_INFINITY, 400)).toBe(0);
    expect(clampTimelineValue(100, Number.NaN)).toBe(0);
  });

  it('computes totals per study without touching the DOM', () => {
    expect(
      timelineTotalFor({
        mode: 'brand',
        spatial: 'resize',
        durationMs: 400,
        staggerStepMs: 40,
        staggerCount: 6,
        staggerDurationMs: 400,
        brandDurationMs: 680,
      }),
    ).toBe(680);
    expect(
      timelineTotalFor({
        mode: 'easing',
        spatial: 'resize',
        durationMs: 400,
        staggerStepMs: 40,
        staggerCount: 6,
        staggerDurationMs: 400,
        brandDurationMs: 680,
      }),
    ).toBe(400);
    expect(
      timelineTotalFor({
        mode: 'spatial',
        spatial: 'stagger',
        durationMs: 400,
        staggerStepMs: 40,
        staggerCount: 6,
        staggerDurationMs: 400,
        brandDurationMs: 680,
      }),
    ).toBe(600);
    expect(
      timelineTotalFor({
        mode: 'profiles',
        spatial: 'resize',
        durationMs: 400,
        staggerStepMs: 40,
        staggerCount: 6,
        staggerDurationMs: 400,
        brandDurationMs: 680,
      }),
    ).toBe(0);
    expect(
      timelineTotalFor({
        mode: 'spatial',
        spatial: 'resize',
        durationMs: 400,
        staggerStepMs: 40,
        staggerCount: 6,
        staggerDurationMs: 400,
        brandDurationMs: 680,
      }),
    ).toBe(0);
    expect(
      timelineTotalFor({
        mode: 'spatial',
        spatial: 'stagger',
        durationMs: 400,
        staggerStepMs: 40,
        staggerCount: 1,
        staggerDurationMs: 400,
        brandDurationMs: 680,
      }),
    ).toBe(400);
    expect(
      timelineTotalFor({
        mode: 'spatial',
        spatial: 'stagger',
        durationMs: 400,
        staggerStepMs: 40,
        staggerCount: 10,
        staggerDurationMs: 400,
        brandDurationMs: 680,
      }),
    ).toBe(
      timelineTotalFor({
        mode: 'spatial',
        spatial: 'stagger',
        durationMs: 400,
        staggerStepMs: 40,
        staggerCount: 6,
        staggerDurationMs: 400,
        brandDurationMs: 680,
      }),
    );
    expect(
      timelineTotalFor({
        mode: 'brand',
        spatial: 'resize',
        durationMs: 400,
        staggerStepMs: 40,
        staggerCount: 6,
        staggerDurationMs: 400,
        brandDurationMs: -50,
      }),
    ).toBe(0);
    expect(
      timelineTotalFor({
        mode: 'easing',
        spatial: 'resize',
        durationMs: -10,
        staggerStepMs: 40,
        staggerCount: 6,
        staggerDurationMs: 400,
        brandDurationMs: 680,
      }),
    ).toBe(0);
  });

  it('collapses the effective duration under reduced motion', () => {
    expect(effectiveDurationFor(true, 400, 1)).toBe(0);
    expect(effectiveDurationFor(false, 400, 2)).toBe(200);
    expect(effectiveDurationFor(false, 400, 0)).toBe(400);
    expect(effectiveDurationFor(true, 400, 0)).toBe(0);
    expect(effectiveDurationFor(false, 333, 2)).toBe(167);
  });

  it('maps multitrack bars and cursor to percentages', () => {
    expect(staggerBarLeftFor(1, 40, 600)).toBeCloseTo((40 * 100) / 600, 5);
    expect(staggerBarWidthFor(400, 600)).toBeCloseTo((400 * 100) / 600, 5);
    expect(staggerBarLeftFor(1, 40, 0)).toBe(0);
    expect(staggerBarWidthFor(400, 0)).toBe(0);
    expect(staggerFillWidthFor(200, 0, 40, 400)).toBeCloseTo(50, 5);
    expect(staggerFillWidthFor(0, 2, 40, 400)).toBe(0);
    expect(staggerFillWidthFor(500, 0, 40, 400)).toBe(100);
    expect(staggerFillWidthFor(10, 2, 40, 0)).toBe(0);
    expect(timelineCursorLeftFor(200, 400)).toBe(50);
    expect(timelineCursorLeftFor(10, 0)).toBe(0);
    expect(timelineCursorLeftFor(500, 400)).toBe(125);
  });
});
