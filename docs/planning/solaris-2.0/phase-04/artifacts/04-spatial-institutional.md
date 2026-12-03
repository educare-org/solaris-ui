# Phase 04D/E — Spatial/Physical Motion and Orbital Rotation

## D. Interruption and reversibility contracts

Standing contracts (implemented, audited, tested) — now normative in
`docs/standards/motion-standard.md` (§ Interruption and reversibility):

| Mechanism                         | Cancel                                                                    | Retarget / redirect                           | Destroy                                                        | Dynamic preference                                                                                                   |
| --------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Overlay close (`motion-close.ts`) | `cancelMotionClose` on reopen                                             | detach delayed only; state sync               | timeout cleared on destroy                                     | CSS tokens collapse; nothing pending                                                                                 |
| Button width FLIP                 | `widthAnimation.cancel()` + `oncancel` bookkeeping                        | cancel + measure + restart from current width | observers disconnected, animation cancelled, listener released | **NEW**: `matchMedia` change listener cancels in-flight tween (settles to natural final width); start-gate unchanged |
| Chart transition machine          | `transitionGen` invalidates stale callbacks; `cancelTransitionAnimations` | generation counter = last interaction wins    | observer disconnected, timers/animations cancelled             | start-gate on reduced motion; machine always settles to final state                                                  |
| Segmented Control                 | continuous RO/MO retarget (no restart)                                    | retarget from measured state                  | observers disconnected                                         | CSS tokens collapse                                                                                                  |
| Popover reopen                    | pending detach cancelled                                                  | side recomputed per rendered pair             | overlay disposed                                               | CSS-driven                                                                                                           |
| Toast stack                       | per-toast independent delays; removal discards animation                  | n/a (independent)                             | container disposed with toasts                                 | step collapses to 0                                                                                                  |

Last interaction always wins; no orphan timers, listeners, or animations
(verified: button listener released on destroy — tested; observers
disconnected — tested/audited).

## D. Physical motion evaluation

Decision: **no physics engine in Phase 04**. Rationale: no concrete consumer
needs a real spring; the CSS `elastic` curve covers selective contained
rebound; interpolation/deceleration is the control default; a real spring
(mass/stiffness/damping/velocity/rest-threshold/overshoot vocabulary
documented in the standard) ships only when the Lab proves the need.
Recorded as guidance, not code — reviewable in Checkpoint F.

## D. Spatial continuity

FLIP remains the continuity mechanism (button width, media-carousel reorder,
popover side retarget). No universal layout-animation engine, no automatic
shared-element transitions (per §10.2). Toast stagger demonstrates capped,
opt-in sequencing that never gates interaction.

## E. Solaris Orbital Rotation (implemented)

- Shared keyframes `solaris-motion-orbital-rotation` (rotate 0→180°) +
  mixin `solaris-motion-orbital-rotation` (expressive 680ms, fluid easing,
  single iteration `both`, `transform-box: fill-box`, `transform-origin: center`).
- Arcs/core separation verified against the canonical asset
  (`phase-02/artifacts/brand/assets/symbol.svg`: arcs in their own rotated
  group, core as a separate circle) — the mixin rotates an arcs wrapper;
  the canonical file itself is untouched.
- Contract (normative in `motion-standard.md`): 180° clockwise, core/wordmark
  static, opacity/scale constant, no overshoot/loop/effects; seamless manual
  replay (180° symmetry); restart on mid-rotation trigger; static under
  reduced motion; never automatic, never imposed, never a spinner.
- Favicon C and approved header untouched (verified: no header/showcase edits
  in this packet).
- Temporal proof (multi-size render, interruption, Lab demo) belongs to
  Checkpoints F/G; text contracts guard the signature now
  (`motion-foundation.spec.ts` §E: one-shot, expressive/fluid, fill-box
  center, no loop/effects).
