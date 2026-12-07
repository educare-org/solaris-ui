# Motion Lab — Checkpoint A: Curve Editor extraction (2026-12-06)

> Technical checkpoint record for the Motion Lab structural refactor.
> Parent task scope: showcase-only structural consolidation; no redesign, no new
> behavior, no public API change. D-GIT-001 in force: no staging, commit, push
> or publish executed or proposed for execution.
>
> Language of this artifact: English (permanent planning artifact).
> Maintainer communication stays in Brazilian Portuguese (pt-BR).

## 1. Scope applied

Extracted the Bézier curve editor (Easing study, Inspector "curve" group) into
`apps/showcase/src/app/pages/motion-lab/component/motion-lab-curve-editor.*`
(standalone, OnPush, signal inputs, outputs, separate template + stylesheet),
following the `icons/component/icon-usage-sheet.*` precedent for internal
showcase children. The Motion Lab page remains the orchestrator and sole owner
of curve state, timeline state, overrides, reduced motion, export and cleanup.

## 2. Files

- `component/motion-lab-curve-editor.ts` (new, 157 lines): 4 required signal
  inputs (`selected`, `curve`, `code`, `progressText`), 2 outputs
  (`presetSelect`, `curveChange`); pointer capture, keyboard deltas and numeric
  parsing delegate to the existing pure functions (`updateCurveCoordinate`,
  `curveHandlePosition`, `curvePathFor`, `curvePointerToValues`). No effects,
  no listeners, no local signals, no teardown.
- `component/motion-lab-curve-editor.html` (new): relocated curve group section
  verbatim (preset grid, SVG editor, hint, progress, coordinate grid, code
  block); all `data-testid` and i18n keys unchanged.
- `component/motion-lab-curve-editor.scss` (new): relocated curve-exclusive
  selectors (`.motion-lab__curve-*`, `.motion-lab__coordinate-grid`,
  `.motion-lab__editor-hint`, `.motion-lab__curve-progress`, forced-colors
  curve rule, `md` touch-target rule) plus `:host { display: contents; }` so
  the section stays a direct grid item of `.motion-lab__inspector`.
- `testing/motion-lab-curve-editor.spec.ts` (new, 10 tests): render from inputs,
  preset emission without mutation, clamped numeric emission, non-finite
  restore, keyboard stepping, buttons-up guard, pointer capture + mapped drag,
  rendered-size independence, slider ARIA contract, clean destroy.
- Parent `motion-lab.ts`: 2036 → 1918 lines. Removed 11 curve-only methods and
  3 now-unused pure imports; added `onCurveChange` (single owner applies
  custom curve + `custom` selection + timeline reset + inspector refresh).
  `selectEasing` (preset guard), `easingCss`, `curveProgressText`, `activeCurve`
  and the `Intl.NumberFormat` cache stay in the parent.
- Parent `motion-lab.html`: 1066 → 941 lines (group replaced by
  `<app-motion-lab-curve-editor>` with 4 inputs + 2 outputs).
- Parent `motion-lab.scss`: 1157 → 1069 lines (exclusive selectors moved;
  shared subnav pressed rule split).

## 3. State ownership

Single owner preserved for duration, elapsed, speed, playing, curve
coordinates, motion profile, reduced motion, override target/state and study.
The child holds no duplicated state and creates no second clock, no second
animation registry and no WAAPI producers. Curve math is not duplicated: the
child reuses `motion-lab-curves.ts` and `motion-lab-geometry.ts` (specs
preserved). Preset immutability, X clamping (0..1), Y bounds (-0.5..1.5),
overshoot/undershoot rendering and cubic inversion are byte-identical paths.

## 4. DOM and animation ownership

All WAAPI producer selectors (easing-mover, profile-item, stagger-item,
spatial-grid, orbital-arcs) remain in the parent template, so
`cancelStageAnimations`, `prepareTimeline`, journey measurement and inspector
readouts query the same DOM as before. The only relocated DOM query is the
curve SVG `closest('svg')` lookup, which moved together with its handler into
the child (local resource, no cross-boundary cleanup). No listeners, observers
or timers were added; `fixture.destroy()` covered by test.

## 5. Styles: temporary shared-rule duplication (recorded, resolves in C)

Group shell (`.motion-lab__inspector-group` + `h3`), field
(`.motion-lab__inspector-field` + label), `.motion-lab__preset-grid` and the
ghost-pressed + `md` touch-target rules exist in both the parent and the child
SCSS until Checkpoint C moves the whole aside into the Inspector child, which
then becomes the single owner of all group styles. Curve-exclusive selectors
exist only in the child. No `::ng-deep`, no `ViewEncapsulation.None`, no
global styles, no literal values, no token changes.

## 6. Validation (Checkpoint A)

- `pnpm check` → PASS (contrast guard 0 FAIL; 117 pre-existing non-fatal
  validate-component warnings; vuln advisories pre-existing).
- `pnpm nx test showcase` → 21 files / 157 passed (147 pre-existing + 10 new);
  zero NG8113 warnings after removing the parent's now-unused form imports.
- `prettier --check` on all touched files → PASS; `git diff --check` → clean.
- Visual parity: `captures/baseline-a-*` vs `captures/after-a-*`
  (viewport + inspector light-1280, inspector dark-1280, inspector
  mobile-390) — identical layout, curve, handles, presets and readouts.
- E2E `motion-lab.spec.ts` full matrix (chromium + firefox + webkit):
  **108/108 PASS**, including drag, keyboard, numeric, overshoot/undershoot,
  scrubbing, pause/resume, reduced motion and clipping suites.
- No changeset added: showcase-only refactor, `check-changeset` PASS.
- Self-review under `solaris-code-review`: Ship (math paths identical, no new
  state/clock/listeners, no caller left behind — verified by grep + typecheck
  - green suites). Sonar remains IDE-only UNVERIFIED per policy.

## 7. Limitations

- Independent reviewers (code-quality, design, compliance, test-engineer,
  adversarial) deferred to the final gate (§19), when before/after covers all
  three extractions at once.
- Firefox/WebKit full-matrix re-run for B and C still pending (chromium
  temporal evidence per checkpoint; full matrix at the final gate).
