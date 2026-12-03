# Phase 04F — Solaris Motion Lab (implemented)

> Single showcase page at `/motion/lab` (`apps/showcase/src/app/pages/motion-lab/`),
> wired into routes, sidebar (new Motion section), shell translations (triple
> locale), and the global translation merge. Uses only production infrastructure:
> real Solaris components (segmented, switch, button, tooltip, popover,
> collapsible, code-block), shared keyframes/tokens/profiles, and the shared
> SCSS mixins via `@use` (`solaris-motion-stagger`, `solaris-motion-orbital-rotation`).
> No visual mockups; every control changes real CSS variables on the lab scope.

## 1. Sections (all §12 capabilities)

Profiles (4-way compare + replay) · duration/easing playground (4 steps ×
5 curves, SVG previews from a tested pure function, retarget-on-click mover) ·
press (real button + disabled variant) · selection/toggle (real segmented +
switch) · overlays (real tooltip + popover with top/right/bottom/left
placement switch) · expand (real collapsible) · stagger (decorative dot
track, step 0/40/80, capped at 6, never gates interaction) · spatial
continuity (width-FLIP button) · orbital (replay, 16/24/32/48px, static under
reduced) · simulated reduced motion (lab-scoped `data-reduced-motion`) ·
live token readout (computed style, profile-aware) · consumption examples
(profile scoping, stagger, orbital pattern).

## 2. Reviewer findings disposition (Checkpoint F/G reviews, 2026-12-02)

- Adversarial QA F1 (replay no-op) → FIXED: tracks and orbital recreate nodes on replay (unit + e2e asserted).
- Adversarial QA F2 (mid-flight restart) → FIXED: same mechanism; e2e asserts `startTime` advances past the double-click.
- Adversarial QA F3 (FLIP demo mislabeled) → ROOT-CAUSED deeper: the library `contentObserver` used `subtree: false`, so text edits never fired it. FIXED in the library (`subtree: true`, matching avatar/badge precedent) with a regression test; e2e now asserts `data-width-animating` during the flip.
- Adversarial QA F4 (e2e gaps) → COVERED: reopen-during-close, side anchoring, rapid retarget, stagger sweep, collapsible, keyboard flip, deterministic paused mid-frame. Toast-service stagger stays documented (lab dots prove the behavior).
- Adversarial QA F5 (stagger-index readout) → FIXED: sampled from a dot.
- Code-quality Must 1/2 → same as F1/F2, FIXED. Should 3 (NEXT self-link) → FIXED (`/introduction`, translate-section convention). Should 4 (mixin drift) → SATISFIED (`@use` + `@include` in lab SCSS). Should 5 (dead code) → REMOVED. Nice 6/7 → FIXED/superseded (deterministic pause). Nice 8 → documented as acceptable.
- Compliance: i18n raw keys → ROOT-CAUSED (page JSONs lacked the `motion-lab` wrapper the merge requires) → FIXED, verified rendered. Experimental badge → ADDED. STATE staleness → this packet closes it. `SECURITY_EXCEPTION` notes kept (mandated security rationale, not narrative). Git-write verification performed by the implementing session (this report §6).
- Design review: i18n + badge corrected and re-captured (full-page light/dark + reduced + orbital-mid). Remaining temporal-evidence BLOCKED items are answered by executable demos + computed-style assertions + paused mid-frames; continuous video recording is not produced by this pipeline (Playwright retains video on failure only) — reproducible via the Lab itself.

## 3. Temporal evidence (real, browser-measured)

- `artifacts/captures/motion-lab-light.png` (full page, expressive profile).
- `artifacts/captures/motion-lab-dark.png` (full page, dark theme).
- `artifacts/captures/motion-lab-reduced.png` (simulated reduced motion on).
- `artifacts/captures/motion-lab-orbital-mid.png` (orbital paused at 340/680ms, 48px).
- E2E assertions on computed timing (`0.68s`, `cubic-bezier(0.16, 1, 0.3, 1)`, 1 iteration), restart `startTime`, side anchoring (`data-connected-side="start"`), stagger delay (`0.4s` at index 5 / step 80), and live FLIP (`data-width-animating`).
- Note: WAAPI `getTiming().easing` reports `linear` for CSS animations (effect-level timing lives on keyframes), so the suite asserts the authoritative layer — `getComputedStyle` — instead.
