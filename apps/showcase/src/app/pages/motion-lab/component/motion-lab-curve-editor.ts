import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

import {
  SolarisCodeBlockComponent,
  SolarisFormFieldComponent,
  SolarisInputDirective,
  SolarisTranslatePipe,
} from '@solaris-ui/angular';

import {
  updateCurveCoordinate,
  type CubicBezierCurve,
} from '../functions/motion-lab-curves';
import {
  curveHandlePosition,
  curvePathFor,
  curvePointerToValues,
} from '../functions/motion-lab-geometry';

const CURVE_COORDINATE_LABELS: readonly string[] = ['X1', 'Y1', 'X2', 'Y2'];

const CURVE_KEYBOARD_DELTAS: Readonly<
  Record<string, readonly [number, number]>
> = {
  ArrowLeft: [-0.01, 0],
  ArrowRight: [0.01, 0],
  ArrowUp: [0, 0.01],
  ArrowDown: [0, -0.01],
};

@Component({
  standalone: true,
  selector: 'app-motion-lab-curve-editor',
  imports: [
    SolarisCodeBlockComponent,
    SolarisFormFieldComponent,
    SolarisInputDirective,
    SolarisTranslatePipe,
  ],
  templateUrl: './motion-lab-curve-editor.html',
  styleUrls: ['./motion-lab-curve-editor.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MotionLabCurveEditor {
  readonly curve = input.required<CubicBezierCurve>();
  readonly code = input.required<string>();
  readonly progressText = input.required<string>();

  readonly curveChange = output<CubicBezierCurve>();

  protected readonly coordinateLabels = CURVE_COORDINATE_LABELS;

  protected curvePath(): string {
    return curvePathFor(this.curve());
  }

  protected curveHandleX(index: number): number {
    return curveHandlePosition(this.curve(), index).x;
  }

  protected curveHandleY(index: number): number {
    return curveHandlePosition(this.curve(), index).y;
  }

  protected curveCoordinate(index: number): number {
    return this.curve()[index];
  }

  protected curveHandleValue(handle: number): number {
    return this.curve()[handle === 0 ? 0 : 2];
  }

  protected curveHandleText(handle: number): string {
    const point = handle + 1;
    const x = this.curve()[handle === 0 ? 0 : 2];
    const y = this.curve()[handle === 0 ? 1 : 3];
    return `X${point} ${x}, Y${point} ${y}`;
  }

  protected setCurveCoordinate(index: number, event: Event): void {
    const target = event.target as HTMLInputElement | null;
    const value = Number.parseFloat(target?.value ?? '');
    if (!Number.isFinite(value)) {
      if (target) {
        target.value = String(this.curve()[index]);
      }
      return;
    }
    this.curveChange.emit(updateCurveCoordinate(this.curve(), index, value));
  }

  protected captureCurveHandle(event: PointerEvent): void {
    (event.currentTarget as Element | null)?.setPointerCapture(event.pointerId);
  }

  protected moveCurveHandle(index: number, event: PointerEvent): void {
    const handle = event.currentTarget as Element | null;
    const svg = handle?.closest('svg');
    if (!handle || !svg || event.buttons === 0) {
      return;
    }
    event.preventDefault();
    if (!handle.hasPointerCapture(event.pointerId)) {
      handle.setPointerCapture(event.pointerId);
    }
    const rect = svg.getBoundingClientRect();
    const next = curvePointerToValues(event.clientX, event.clientY, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    });
    const curveIndex = index === 0 ? 0 : 2;
    const withX = updateCurveCoordinate(this.curve(), curveIndex, next.x);
    this.curveChange.emit(updateCurveCoordinate(withX, curveIndex + 1, next.y));
  }

  protected moveCurveHandleWithKeyboard(
    index: number,
    event: KeyboardEvent,
  ): void {
    const delta = CURVE_KEYBOARD_DELTAS[event.key];
    if (!delta) {
      return;
    }
    event.preventDefault();
    const curve = this.curve();
    const curveIndex = index === 0 ? 0 : 2;
    const withX = updateCurveCoordinate(
      curve,
      curveIndex,
      curve[curveIndex] + delta[0],
    );
    this.curveChange.emit(
      updateCurveCoordinate(
        withX,
        curveIndex + 1,
        withX[curveIndex + 1] + delta[1],
      ),
    );
  }
}
