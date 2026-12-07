# Phase 04A — Localized Motion Audit

> Scope: verify current motion infrastructure against the Phase 01 baseline
> (`phase-01/artifacts/03-motion.md`, HEAD `64017dd2`). Read-only; no production edits.
> Audit HEAD: `6ab8536b` (develop). Method: file reads + ripgrep + `git diff`, all paths cited.

## A1. Verdict

**Zero drift in motion behavior since the Phase 01 baseline.** The only
production commits touching `packages/angular/src/{lib,styles}` between
`64017dd2` and `6ab8536b` are `8618e906` (Carbon color/radius/typography +
Engraved borders) and `799c9e4b` (Geist font distribution) — neither touches
motion tokens, keyframes, mixins, or motion utilities
(`git diff 64017dd2..HEAD -- <motion paths>` is empty).

Quantitative re-measurement (2026-12-01, `*.component.scss` under
`packages/angular/src/lib`): **78 files with `transition:`/`animation:`,
70 with a local `prefers-reduced-motion` guard, 8 without** — identical shape
to the baseline (78/70/8). The 8 unguarded files are the same set as the
baseline INVESTIGATE list (real paths resolved, §A6).

## A2. Duration tokens (current, verified in `styles/token/motion/_motion.scss:1-23`)

| Token                      | Value            | Status vs baseline                                                                                |
| -------------------------- | ---------------- | ------------------------------------------------------------------------------------------------- |
| `duration-instant`         | `0ms`            | unchanged                                                                                         |
| `duration-fast`            | `150ms`          | unchanged                                                                                         |
| `duration-normal`          | `300ms`          | unchanged                                                                                         |
| `duration-slow`            | `600ms`          | unchanged                                                                                         |
| `duration-slower`          | `1200ms`         | unchanged                                                                                         |
| `duration-slowest`         | `2400ms`         | unchanged                                                                                         |
| `duration-autoplay`        | `5000ms`         | unchanged                                                                                         |
| `duration-exit`            | `= fast` (alias) | unchanged                                                                                         |
| `scale-enter`              | `0.96`           | unchanged                                                                                         |
| `scale-active`             | `0.97`           | unchanged                                                                                         |
| `translate-sm`             | `4px`            | unchanged                                                                                         |
| `button-scale-active`      | `0.99`           | pre-existing (absent from baseline doc table, present in file at `64017dd2` — doc gap, not drift) |
| `icon-button-scale-active` | `0.99`           | same as above                                                                                     |

Phase 04 candidate scale (§6.1: 0/100/160/240/320/400/520/680ms) is a
**direction for experimentation, not a replacement authorization**. No token
was added, removed, or redefined in this audit. Fundamental vs semantic token
separation is a Checkpoint B design item.

## A3. Easing curves (current)

Material-derived defaults, unchanged: `standard (0.4, 0, 0.2, 1)`,
`decelerate (0, 0, 0.2, 1)`, `accelerate (0.4, 0, 1, 1)`,
`spring (0.175, 0.885, 0.32, 1.275)` (opt-in), `linear`. Convention holds:
enter = `decelerate`, exit = `accelerate`, state = `standard`,
progress/rotation = `linear`. Phase 04 candidates (Precision `0.2, 0.75, 0.25, 1`,
Fluid `0.16, 1, 0.3, 1` — primary aesthetic reference, Elastic `0.22, 1.12, 0.36, 1`)
are for lab validation before any production adoption. Overshoot curves are not
presented as physical simulation.

## A4. Keyframes and mixins (unchanged)

- 15 shared keyframes in `styles/mixins/_motion-keyframes.scss:10-188`,
  emitted once by `core()`; exit keyframes use `both` fill (holds opacity 0
  until delayed detach).
- 14 animation mixins in `styles/mixins/_motion-mixins.scss` (overlay ±top,
  dialog, backdrop, tooltip, drawer L/R, `press`/`press-active`, `pop-in`,
  `reduced-off`, expand panel/inner/chevron pattern per collapsible).
- Public consumer entry: `@solaris-ui/angular/styles/motion`
  (`styles/_motion.scss` forwards `mixins/motion-mixins`); `core()` emits keyframes.
- Local keyframes with own signature (valid per standard): toast
  enter/spin/exit (`toast.component.scss:510-522`, incl. the single hardcoded
  `1s` spinner duration), checkbox/radio `pop-in`, table sort/expand, tabs
  var-indirection.
- Zero `transition: all` in lib (stylelint-guarded; button specs assert absence).

## A5. Programmatic animation (inventoried, no changes)

| Mechanism                   | Location                                                                                                                                                      | Notes                                                                                                                                                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Exit scheduler              | `lib/core/utils/motion-close.ts:20-49`                                                                                                                        | `EXIT 150ms + 60ms buffer = DETACH 210ms`; state/outputs sync, only CDK detach delayed; reopen/destroy cancels                                                                                                                                  |
| Consumers                   | popover trigger (`:278,506-512`), tooltip (`:323,430-436`), dropdown-menu trigger (`:211`), submenu (`:146,578,763`)                                          | shared `[data-closing]` + `pointer-events: none` + `aria-hidden` pattern                                                                                                                                                                        |
| Button width FLIP (WAAPI)   | `button/directives/button-host-base.ts:214-313` + pure gate `button/functions/button-motion.ts:10-37` + `button-motion.spec.ts` + `button-width-flip.spec.ts` | ResizeObserver + MutationObserver, stable-baseline gate, `.cancel()` retarget, token-driven duration/easing, reduced-motion + SSR + WAAPI guards, folder-contract compliant (`functions/` pure)                                                 |
| Media-carousel FLIP (WAAPI) | `media-carousel.component.ts:556` (+ SECURITY_EXCEPTION comment)                                                                                              | skipped under reduced motion / no WAAPI                                                                                                                                                                                                         |
| Chart transition machine    | `line-chart/component/line-chart.component.ts:134-200`                                                                                                        | `idle → exiting → rescaling → entering → idle` signal; `transitionGen` counter invalidates stale callbacks; WAAPI handles tracked in `transitionAnimations`; timers/frames/animations cancelled on destroy; documented in `line-chart.md:35-60` |
| Segmented Control retarget  | `segmented-control.component.ts:297-362`                                                                                                                      | `transform/width/height` retarget via RO+MO+rAF outside zone; no mount animation (`indicatorReady`); doubled guard                                                                                                                              |
| Select                      | `select.component.scss:119-227` + `select.component.ts:708`                                                                                                   | panel enter + chevron rotate; exit delegated to popover; bare-descendant reduced-motion selector (`:218-227`) still deviates from `:host-context` MUST snippet — normalize in Phase 04                                                          |
| Animated icon               | `solaris-animated-icon.component.scss:14-44`                                                                                                                  | only animated icon (`menu` hamburger→X), transform-only                                                                                                                                                                                         |
| rAF measurement             | table (`table.component.ts:782-783,1282`), week-view, preview-code                                                                                            | read/write discipline preserved                                                                                                                                                                                                                 |
| `matchMedia` gates in TS    | button, table, line-chart (`:347`), radar (`:471`), code-block, preview-code, table-toolbar, week-view utils                                                  | plus central `solaris-accessibility.service.ts:40` (`respectSystemPreference` + `DestroyRef`)                                                                                                                                                   |

Legacy `@angular/animations` package: **absent** from `packages/angular/package.json`
(dependencies + peerDependencies). Installed Angular `~22.2.3` / CDK `~22.2.4`
provide `animate.enter` / `animate.leave`, `@starting-style`, and WAAPI natively.

## A6. Reduced-motion treatment (3 layers, verified)

1. **Token zeroing**: `_reduced-motion.scss:1-17` (media query + `[data-reduced-motion]`
   zero fast/normal/slow/slower/slowest). **Gap**: `duration-autoplay` (5000ms)
   is NOT zeroed — verify consumers during Checkpoint B (skeleton uses slower;
   spinner uses slow; autoplay consumers must be enumerated before profiles land).
   `duration-exit` follows `fast` via alias (zeroed indirectly). Scale/translate
   tokens are not zeroed (durations collapse to 0 first; WAAPI readers resolve
   computed `0ms` — covered by per-call gates).
2. **Doubled SCSS guard per component** (MUST): 70/78 files. The 8 without a
   local guard are exactly the baseline set (real paths):
   `data-display/card/.../card`, `forms/date/.../calendar`,
   `forms/form-field/.../form-field`, `forms/option/.../option`,
   `forms/selection-card/.../selection-card`,
   `navigation/breadcrumb/.../breadcrumb`,
   `navigation/tabs/components/tab-panel/.../tab-panel`,
   `overlay/dialog/components/header/.../dialog-header`.
   All 8 animate color-only or var-indirect properties (low vestibular risk),
   but per the MUST rule each needs an explicit disposition in Phase 04
   (confirm inheritance vs add guard) — Checkpoint B/C item, no guard removed.
3. **TS gates**: `matchMedia` + `data-reduced-motion` checks at every WAAPI/rAF
   call site (§A5); dynamic preference changes handled by media listeners
   (accessibility service) — mid-animation preference-change behavior needs
   lab proof in Phase 04G.

Guard duplication (same doubled block in ~70 files + `reduced-off` mixin
available but not universally consumed) is the §6.2 consolidation candidate:
evaluate mixin-first authoring for NEW motion; do not touch existing guards
until the consolidation has lab + test proof.

## A7. Overlays (preserved contracts)

Enter `normal/decelerate`, exit `fast/accelerate` with `both` fill;
`[data-closing]` inertness; focus trap + restore, Escape, outside interaction,
cancel/reopen-during-close all owned by existing directives. Phase 04 must not
condition functional updates on animation completion. Anchor-oriented motion
(popover/dropdown origin vs rendered side, incl. `data-connected-side="top"`)
is the §9.3 design input — no fixed origin where repositioning occurs.

## A8. Charts (preserved, D-02 reserved)

Line-chart transition machine (§A5) is the reference interruption contract
(gen counter = "last interaction wins", no orphan timers/animations). Radar,
bar, heatmap, sparkline honor reduced motion via SCSS + `matchMedia`
(final-state rendering under reduced motion). No renderer changes in Phase 04
(§15, Phase 07 owns visual language). Chart machine is a consumer of — not a
dependency of — the new Motion infrastructure.

## A9. Public contracts related to motion (frozen for this audit)

- CSS tokens `--solaris-motion-*` (+ button/icon-button scale tokens).
- `@solaris-ui/angular/styles/motion` mixin entry; `core()` keyframe emission.
- `SOLARIS_MOTION_EXIT_MS` / `SOLARIS_MOTION_DETACH_MS` /
  `scheduleMotionClose` / `cancelMotionClose` via `core/utils`.
- Component docs motion signatures (`button.md:264-280`, `tabs.md:222,283`,
  `segmented-control.md:182-189`, `line-chart.md:35-60`, carousel/media docs).
- No global profile provider, no motion config service, no spring engine, no
  external animation dependency exists — all Phase 04B design surface.

## A10. Duplications and overlaps (design inputs, not defects)

- Toast local keyframes vs shared vocabulary (justified signature; keep).
- Chevron 180° rotate repeated across select/accordion/table/collapsible
  (pattern, not yet an abstraction — §8.3 minimal-primitive decision).
- Doubled reduced-motion guard repeated per file (consolidation candidate, §A6).
- `scale-enter 0.96` (shared) vs overlay `scale(0.98)` in keyframes (deliberate
  per-surface values; document, do not unify blindly).
- Button `scale-active 0.97` (token) vs `button-scale-active 0.99` (Engraved-era
  subtlety) — §9.1 press work must reconcile these two values explicitly.

## A11. Must-preserve list (Phase 04 implementation constraint)

Select enter/chevron + popover-delegated exit · Segmented Control
measure-and-retarget (no mount animation) · chart transition machine (gen
counter, cleanup) · button width FLIP (pure gate + cancel/retarget) ·
media-carousel FLIP · toast enter/spin/exit + 1s spinner exception ·
animated-icon transform-only pattern · `motion-close` exit/detach timing ·
all existing reduced-motion guards (zero removals without replacement proof).

## A12. Audit evidence paths

- Baseline: `docs/planning/solaris-2.0/phase-01/artifacts/03-motion.md`
- Tokens: `packages/angular/src/styles/token/motion/_motion.scss`,
  `_reduced-motion.scss`
- Keyframes/mixins: `packages/angular/src/styles/mixins/_motion-keyframes.scss`,
  `_motion-mixins.scss`; consumer entry `packages/angular/src/styles/_motion.scss`
- Programmatic: `packages/angular/src/lib/core/utils/motion-close.ts`,
  `.../button/directives/button-host-base.ts`,
  `.../button/functions/button-motion.ts`,
  `.../charts/line-chart/component/line-chart.component.ts`
- Standard: `docs/standards/motion-standard.md`
- Provenance (skills, behavior-only): Transitions.dev `5658757b`, Remotion
  `10b5cd07` — no code copied, no dependency added (D-SKILL-001).
