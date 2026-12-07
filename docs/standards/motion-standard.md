# Solaris UI — Motion Standard

Institutional motion: alive but delicate. Each component is encouraged to own
a unique motion signature within this proposal. There is no mandated property
set and no mandated keyframe per component — every case is different.

## Tokens

Defined in `packages/angular/src/styles/token/motion/_motion.scss`:

| Token                                | Value                                   | Use                                      |
| ------------------------------------ | --------------------------------------- | ---------------------------------------- |
| `--solaris-motion-duration-fast`     | 150ms                                   | hover, press, tooltip, exits             |
| `--solaris-motion-duration-normal`   | 300ms                                   | overlay enter, expand/collapse           |
| `--solaris-motion-duration-slow`     | 600ms                                   | spinner indeterminate                    |
| `--solaris-motion-duration-slower`   | 1200ms                                  | skeleton shimmer                         |
| `--solaris-motion-duration-slowest`  | 2400ms                                  | long ambient loops only                  |
| `--solaris-motion-duration-exit`     | = fast                                  | semantic alias for every exit            |
| `--solaris-motion-duration-instant`  | 0ms                                     | no-motion escape hatch                   |
| `--solaris-motion-translate-sm`      | 4px                                     | standard slide distance                  |
| `--solaris-motion-easing-standard`   | cubic-bezier(0.4, 0, 0.2, 1)            | default                                  |
| `--solaris-motion-easing-decelerate` | cubic-bezier(0, 0, 0.2, 1)              | every enter                              |
| `--solaris-motion-easing-accelerate` | cubic-bezier(0.4, 0, 1, 1)              | every exit                               |
| `--solaris-motion-easing-spring`     | cubic-bezier(0.175, 0.885, 0.32, 1.275) | opt-in, avoid where vestibular-sensitive |
| `--solaris-motion-easing-linear`     | linear                                  | rotations, progress                      |
| `--solaris-motion-scale-enter`       | 0.96                                    | shared enter scale                       |
| `--solaris-motion-scale-active`      | 0.97                                    | press feedback                           |

Phase 04 fundamental scale (additive; the rows above are frozen):

| Token                                  | Value                             | Use                                |
| -------------------------------------- | --------------------------------- | ---------------------------------- |
| `--solaris-motion-duration-feedback`   | 100ms                             | fastest perceivable feedback       |
| `--solaris-motion-duration-micro`      | 160ms                             | micro state flips                  |
| `--solaris-motion-duration-short`      | 240ms                             | short transitions                  |
| `--solaris-motion-duration-medium`     | 320ms                             | balanced default step              |
| `--solaris-motion-duration-long`       | 400ms                             | spatial travel                     |
| `--solaris-motion-duration-extended`   | 520ms                             | elaborate compositions             |
| `--solaris-motion-duration-expressive` | 680ms                             | institutional/expressive one-shots |
| `--solaris-motion-easing-precision`    | cubic-bezier(0.2, 0.75, 0.25, 1)  | functional precision               |
| `--solaris-motion-easing-fluid`        | cubic-bezier(0.16, 1, 0.3, 1)     | primary aesthetic reference        |
| `--solaris-motion-easing-elastic`      | cubic-bezier(0.22, 1.12, 0.36, 1) | selective overshoot, never physics |

Reconciliation note (04R-A): the frozen `fast` (150ms) / `normal` (300ms)
defaults above remain the production defaults for existing components. The
approved Balanced + Fluid rhythm (Phase 04 §4) is a direction for new work:
`medium` (320ms) as the balanced default step and `fluid` as the primary
aesthetic reference — subject to lab validation per primitive, never a silent
remapping of the frozen tokens. No general duration remapping is authorized
in this checkpoint.

Semantic aliases (initial mapping preserves current behavior; remapping
requires lab validation):

| Token                               | Value          | Use                               |
| ----------------------------------- | -------------- | --------------------------------- |
| `--solaris-motion-duration-enter`   | = normal       | entrances for new primitives      |
| `--solaris-motion-duration-exit`    | = fast         | every exit (pre-existing)         |
| `--solaris-motion-duration-state`   | = fast         | in-place state changes            |
| `--solaris-motion-duration-spatial` | = normal       | spatial travel for new primitives |
| `--solaris-motion-spatial-distance` | = translate-sm | profile-adjustable amplitude      |
| `--solaris-motion-stagger-step`     | 0ms            | dormant; profiles opt in          |

## Motion profiles

`data-motion-profile` on a scoping element (`html` for global, any container
for contextual). Absence means `standard`. Profiles are semantic behavior
contracts, not duration multipliers:

- `off`: every duration collapses to `0ms`; state flips instantly. An aesthetic
  choice, never a substitute for reduced-motion handling.
- `subtle`: halved spatial distance, elastic rebound replaced by `standard`
  easing, stagger disabled. For dense working environments.
- `standard`: the token defaults. Balanced rhythm, contextual fluidity.
- `expressive`: 1.5× spatial distance, `40ms` stagger step, elastic kept.
  Controlled; never gratuitous.

Precedence (highest first): `prefers-reduced-motion` media /
`theme(motion: reduce)` / `[data-reduced-motion='true']` (accessibility always
wins) > `data-motion-profile` (an explicitly selected contextual scope beats
an outer aesthetic scope by inheritance proximity; every profile scope —
including `standard` — states its full token set with frozen literals, so a
nested selection deterministically restores its values instead of leaking the
outer ones) > component and token defaults. Reduced motion defeats aesthetic
profiles by guards plus required order, not by module order alone: dedicated
reduced-motion guards re-zero every profiled scope
(`[data-reduced-motion='true'] [data-motion-profile]`,
`[data-reduced-motion='true'][data-motion-profile]`, OS-media
`[data-motion-profile]`, `theme(motion: reduce)` `[data-motion-profile]`),
because a profiled element sets its own properties and would otherwise beat
inherited `:root` zeroing. The `[data-reduced-motion='true']` guards are
structural — (0,2,0) beats single profile selectors (0,1,0) regardless of
order. The OS-media and theme guards tie single profile selectors (0,1,0),
so their order is normative: `token/motion/_reduced-motion.scss` MUST stay
loaded after `token/motion/_motion-profiles.scss` (current `_index.scss`
order), and a `theme(motion: reduce)` inclusion MUST come after the motion
token imports. Module order is a tiebreaker between rules on the same
element — never proof of precedence between ancestor and descendant scopes.

Tokens are the starting point, not a ceiling. Custom durations, distances,
and easings are allowed when the component documents its intent in its
`docs/*.md`. Prefer token values first; diverge deliberately.

## Shared keyframes and mixins

- Keyframes live in `styles/mixins/_motion-keyframes.scss` and are emitted once
  globally by `core()`. Names: `solaris-motion-overlay-enter/exit[-top|-start|-end]`,
  `solaris-motion-dialog-enter/exit`, `solaris-motion-backdrop-enter/exit`,
  `solaris-motion-tooltip-enter/exit`, `solaris-motion-drawer-enter/exit-left/right`,
  `solaris-motion-fade-enter/exit`, `solaris-motion-pop-in`,
  `solaris-motion-orbital-rotation` (institutional one-shot, see below).
- Mixins live in `styles/mixins/` (`_motion-mixins.scss`,
  `_control-matrix.scss`, `_breakpoint.scss`), re-exported for consumers as
  `@solaris-ui/angular/styles/motion` (motion) or via
  `@use '.../styles/mixins'` (all mixins). The old `token/sizing` and
  `token/motion` index paths still re-forward them (deprecated).
- TS exit delays mirror the token: `SOLARIS_MOTION_EXIT_MS = 150`
  (see `lib/core/utils/motion-close.ts`). The actual detach uses
  `SOLARIS_MOTION_DETACH_MS` (exit + 60ms frame-skew buffer).

Reuse shared keyframes when they fit. Create local keyframes when the
component needs its own signature. Both are valid.

## Minimal guards (MUST)

These are the only blocking motion rules. Everything else is guidance.

1. **Reduced motion is mandatory.** Every `transition`/`animation` ships with
   the doubled guard:

```scss
@media (prefers-reduced-motion: reduce) {
  <selector > {
    animation: none;
    transition: none;
  }
}

:host-context([data-reduced-motion='true']) <selector > {
  animation: none;
  transition: none;
}
```

2. **Motion is never the only channel for state.** The UI must communicate the
   same state instantly with motion disabled (see `accessibility-standard` §6).
3. **No flashing loops.** Blink/flash loops are forbidden (WCAG 2.3.1).
4. **Exiting overlays stay operable.** Exiting overlays set `data-closing` +
   `pointer-events: none` (+ `aria-hidden` where a role is exposed). State and
   outputs stay synchronous; only DOM detach is delayed.

## Guidance (SHOULD, not blocking)

- Prefer compositor-friendly and paint-only properties
  (`transform`, `opacity`, `filter`, `color` / `background-color` /
  `border-color`, `clip-path`, `box-shadow`) over layout properties
  (`width`, `height`, `top`, `left`, `margin`) to hold 60fps. Layout animation
  is discouraged, not forbidden — justify it in the component doc when used.
- Enter with `decelerate`, exit with `accelerate`, end `animation` shorthands
  with `both` fill mode so exits hold opacity 0 until delayed detach.
- `transition: all` is discouraged (stylelint warns). List explicit
  properties. Existing `transition: all` instances should migrate on touch.
- Keep motion fast and subtle by default (`fast`/`normal`). Use `slow` and
  above only for indeterminate, shimmer, or long ambient loops.
- Document the component motion signature in `docs/*.md`: intent, properties
  animated, duration/easing, and reduced-motion behavior.

## Interruption and reversibility

Every motion must define its interruption behavior up front. The standing
contracts (implemented in `motion-close.ts`, the button width FLIP, the
line-chart transition machine, and the Segmented Control retarget):

- **Cancel**: destroying the host cancels in-flight work (observers
  disconnected, WAAPI handles cancelled, timers cleared). No orphan timers,
  listeners, or animations.
- **Retarget**: a new interaction wins. CSS transitions retarget natively;
  WAAPI animations are cancelled and restarted from the current visual state
  (FLIP measures, then animates distance still remaining).
- **Redirect**: a reopen during close cancels the pending detach
  (`cancelMotionClose`); a data change mid-transition advances the generation
  counter so stale callbacks never restore outdated states.
- **Dynamic preference change**: CSS-driven motion follows token zeroing
  instantly. WAAPI holders cancel in-flight animations when reduced motion
  flips on, settling to the final state. No element may rest in an
  intermediate state after a preference change.
- **Last interaction wins**: state and outputs stay synchronous; only DOM
  detach may lag, and only inside the measured detach budget.

## Physical motion

No generalist physics engine ships with Solaris. When a case needs physical
character, choose the lowest rung:

- CSS overshoot curve (`easing-elastic`) for selective, contained rebound.
  Never present it as simulated physics.
- Interpolation/deceleration for settling without bounce (the default for
  controls).
- A real spring (mass, stiffness, damping, velocity, rest threshold,
  overshoot) only with a concrete consumer, validation, and documentation —
  reserved for spatial cases where the Lab proves the need.

## Institutional motion

**Solaris Orbital Rotation** is the single approved brand motion
(Orbital System — Balanced R1, canonical Phase 02 geometry):

- 180° clockwise, `expressive` duration (680ms), `fluid` easing.
- The outer-arcs group rotates jointly (`transform-box: fill-box`,
  `transform-origin: center`); core and wordmark stay static; opacity and
  scale stay constant; no overshoot, no loop.
- The arcs group must be a separate element from the core (as in the
  canonical asset) — never animate a flattened symbol.
- Final frame is visually equivalent to the initial one (180° symmetry), so
  manual replay restarts seamlessly. Triggers during rotation restart the
  one-shot (documented, predictable).
- Replay MUST be a seamless retrigger of the one-shot — never a visible jump
  to the start frame, never a teardown of the symbol. The Motion Lab's
  temporary unmount-and-remount replay is a lab-internal technique, not the
  contract; 04R-C replaces it with a non-destructive restart.
- Reduced motion renders the symbol static. Never automatic, never imposed
  on consumers, never a default spinner.
