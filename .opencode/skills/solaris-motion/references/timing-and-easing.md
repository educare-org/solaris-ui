# Timing and Easing

Companion to `solaris-motion`. No definitive Solaris durations, easings, springs, or intensities are frozen here; they are defined and validated in Phase 04. Master Plan §4 candidates (80/140/220/280/360/480/640ms, `cubic-bezier(.22,1,.36,1)`) are exploration values only.

## Separate timing from effect

- Derive one normalized progress (0..1) per intent, then map it to each animated property. Avoid duplicating full interpolations per property.
- Keep explicit ranges with clamped ends where overshoot outside the range would corrupt state.
- Prefer individual transform properties (`translate`, `scale`, `rotate`) over composed `transform` strings unless the effect needs skew, perspective, or order-sensitive chains.

## Choose easing by intent

- Enter: decelerate (arrive with momentum, settle into place).
- Exit: accelerate (leave with gravity, clear quickly).
- State change in place: ease in-out or a gentle curve matched to distance.
- Progress/rotation: linear.
- Bounce/overshoot: selective only; distinguish a CSS overshoot curve from a simulated spring. NEVER impose a universal physics engine.

## Compose deliberately

- Duration follows perceived distance and scale change, not a single global number; small feedback is faster than large spatial travel.
- Delay only to stage cause and effect; stagger lists with small per-item offsets (tens of ms), not cascading delays that block comprehension.
- Keep press feedback immediate (sub-100ms perception) even when the full transition runs longer.
- For replayable one-shots (shake, check draw, swap): remove, force reflow, re-add; keep error styling orthogonal to the replay trigger.

## Physical and spatial motion (conceptual)

- Springs: damping, stiffness, mass, velocity, overshoot, settling. Raise damping to remove bounce; clamp overshoot where overshoot would break layout or meaning.
- Shared-element and layout continuity: anchor `transform-origin` where the motion physically starts; retarget from the current visual state on interruption (see `interaction-patterns.md`).
- Motion profiles Off/Subtle/Standard/Expressive differ by context (intensity, behavior, duration usage), not by a single multiplier. Precedence and technical contracts are defined in Phase 04.
