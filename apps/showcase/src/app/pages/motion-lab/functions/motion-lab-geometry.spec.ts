import {
  curveHandlePosition,
  curvePathFor,
  curvePointerToValues,
  MOTION_LAB_CURVE_EDITOR,
} from './motion-lab-geometry';

describe('motion-lab-geometry', () => {
  it('builds the cubic path from the named editor geometry', () => {
    expect(curvePathFor([0.16, 1, 0.3, 1])).toBe(
      `M${MOTION_LAB_CURVE_EDITOR.originX} ${MOTION_LAB_CURVE_EDITOR.originY} ` +
        `C${MOTION_LAB_CURVE_EDITOR.originX + MOTION_LAB_CURVE_EDITOR.trackWidth * 0.16} ` +
        `${MOTION_LAB_CURVE_EDITOR.originY - MOTION_LAB_CURVE_EDITOR.trackHeight * 1} ` +
        `${MOTION_LAB_CURVE_EDITOR.originX + MOTION_LAB_CURVE_EDITOR.trackWidth * 0.3} ` +
        `${MOTION_LAB_CURVE_EDITOR.originY - MOTION_LAB_CURVE_EDITOR.trackHeight * 1} ` +
        `${MOTION_LAB_CURVE_EDITOR.destinationX} ${MOTION_LAB_CURVE_EDITOR.destinationY}`,
    );
  });

  it('places handles on the track using the same geometry', () => {
    const first = curveHandlePosition([0.16, 1, 0.3, 1], 0);
    expect(first.x).toBeCloseTo(
      MOTION_LAB_CURVE_EDITOR.originX +
        MOTION_LAB_CURVE_EDITOR.trackWidth * 0.16,
      5,
    );
    expect(first.y).toBeCloseTo(
      MOTION_LAB_CURVE_EDITOR.originY - MOTION_LAB_CURVE_EDITOR.trackHeight * 1,
      5,
    );
    const second = curveHandlePosition([0.16, 1, 0.3, 1], 1);
    expect(second.x).toBeCloseTo(
      MOTION_LAB_CURVE_EDITOR.originX +
        MOTION_LAB_CURVE_EDITOR.trackWidth * 0.3,
      5,
    );
  });

  it('maps pointer positions back to curve coordinates', () => {
    const rect = { left: 0, top: 0, width: 252, height: 159 };
    const origin = curvePointerToValues(31, 111, rect);
    expect(origin.x).toBeCloseTo(0, 5);
    expect(origin.y).toBeCloseTo(0, 5);
    const destination = curvePointerToValues(233, 45, rect);
    expect(destination.x).toBeCloseTo(1, 5);
    expect(destination.y).toBeCloseTo(1, 5);
  });

  it('guards against empty measurement rects', () => {
    expect(
      curvePointerToValues(10, 10, { left: 0, top: 0, width: 0, height: 0 }),
    ).toEqual({ x: 0, y: 0 });
    expect(
      curvePointerToValues(10, 10, { left: 0, top: 0, width: 0, height: 100 }),
    ).toEqual({ x: 0, y: 0 });
    expect(
      curvePointerToValues(10, 10, { left: 0, top: 0, width: 100, height: 0 }),
    ).toEqual({ x: 0, y: 0 });
  });

  it('keeps pointer mapping scale-invariant and total for out-of-bounds input', () => {
    const doubled = { left: 0, top: 0, width: 504, height: 318 };
    const origin = curvePointerToValues(62, 222, doubled);
    expect(origin.x).toBeCloseTo(0, 5);
    expect(origin.y).toBeCloseTo(0, 5);
    const destination = curvePointerToValues(466, 90, doubled);
    expect(destination.x).toBeCloseTo(1, 5);
    expect(destination.y).toBeCloseTo(1, 5);
    const outside = curvePointerToValues(-100, 500, {
      left: 0,
      top: 0,
      width: 252,
      height: 159,
    });
    expect(Number.isFinite(outside.x)).toBe(true);
    expect(Number.isFinite(outside.y)).toBe(true);
    expect(outside.x).toBeLessThan(0);
  });
});
