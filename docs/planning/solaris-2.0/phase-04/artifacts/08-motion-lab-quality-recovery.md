# Phase 04 — Motion Lab Quality Recovery

> Initiated after the maintainer's second human rejection (2026-12-02).
> This is a corrective packet within Phase 04; it does not reopen a prior
> phase or replace `PHASE_SPEC.md`.

## 1. Independent review activation

Skills effectively loaded in the recovery session:

- `solaris-continuity`
- `solaris-simplification` (Full)
- `solaris-code-review`
- `solaris-interface-guidelines`
- `solaris-motion`

The following read-only reviewers were effectively launched:

| Role                  | Scope                               | Evidence requested                               | Result    |
| --------------------- | ----------------------------------- | ------------------------------------------------ | --------- |
| Lead Developer        | recovery plan and verified causes   | implementation, artifacts, browser evidence      | completed |
| Adversarial QA        | browser reproduction                | live interaction, geometry, computed styles      | completed |
| Test Engineer         | regression-test gap review          | unit/e2e implementation and runner               | completed |
| Code Quality Reviewer | independent code review             | current Lab implementation and contracts         | completed |
| Design Reviewer       | rendered visual and temporal review | browser/screenshots/current Lab                  | completed |
| Compliance Reviewer   | contract/review audit               | Phase 04 contract, corrective prompts, artifacts | completed |

No reviewer is treated as completed until its read-only report is returned.

Returned reports:

| Role                  | Verdict / material finding                                                                                                                                                                                                                                  | Disposition                                                                                                                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Test Engineer         | Existing tests prove CSS animation existence and element presence more often than rendered travel, progress, final geometry, clipping, or interruption. Identified QR-ML-01 through QR-ML-12 regression gaps.                                               | accepted as the required test-strengthening plan                                                                                                             |
| Compliance Reviewer   | FAIL for prior visual-redesign acceptance; the prior composition was explicitly only a pilot, with required IA and remaining sections unimplemented. Temporal/a11y evidence and human approval were incomplete.                                             | accepted; no prior acceptance claim will be retained                                                                                                         |
| Code Quality Reviewer | MUST: replay callbacks are not last-wins and are not cleaned up on destroy; MUST: remaining rejected sections and IA still exist. Also found direct DOM/global access, `$any` controls, and a synthesized rather than computed “Current selection” readout. | accepted; the implementation will add cancellation/cleanup, complete the scope, type/narrow controls, and use computed-style values for live readouts        |
| Lead Developer        | Profile is an entrance, not lane traversal; its local selector misleadingly does not control fixed per-card profiles; the Easing readout is synthesized from data rather than computed CSS; simultaneous temporal comparison is absent.                     | accepted; comparison will be fixed-profile, the global profile control moved to the Lab inspector, effective styles sampled, and a temporal comparison added |
| Adversarial QA        | Browser exploration independently confirmed mobile overflow at 320px and duplicate accessible names for the two Overlay controls. It also confirmed Off resolves to `0ms`, playground retarget works, and the current reduced toggle stops the mover.       | accepted; responsive control layout and overlay labels are corrective scope; independently verified working behaviors will be preserved                      |
| Design Reviewer       | REJECT. Browser-rendered evidence found clipped mobile Orbital/Profile controls, insufficient temporal evidence for Overlay/Selection/Stagger/Spatial, and overloaded mobile hierarchy. Curves/code are too dense on narrow screens.                        | accepted; current visual direction is not approved; responsive composition, IA, temporal evidence, and all remaining sections must be completed              |

## 2. Browser reproduction before edits

### Profile Comparison — FAIL

Measured on the running application at `/motion/lab`, Chromium, desktop
viewport 1440×1000. Script samples the rendered lane and each
`.motion-lab__track-box` bounding rectangle plus computed transform at initial,
170ms after replay, and 970ms after replay.

| Profile    | Lane width | Largest observed travel at 170ms | Final travel |
| ---------- | ---------: | -------------------------------: | -----------: |
| Off        |      120px |                              0px |          0px |
| Subtle     |      120px |                             −1px |          0px |
| Standard   |      120px |                             −1px |          0px |
| Expressive |      120px |                             −4px |          0px |

The current keyframe is an entrance (`translateX(-spatial-distance)` to `0`),
not a traversal from the marked origin to marked destination. The semantic
profile distance is 2–8px, while the visual lane is 120px. This proves the
maintainer-reported defect; source confirmation is
`motion-lab.scss` (`lab-track-enter` and `.motion-lab__track-box`).

### Easing Explorer controls — FAIL

At the same viewport, the browser reports:

| Control                    | client width | scroll width | `overflow-x` |
| -------------------------- | -----------: | -----------: | ------------ |
| Duration segmented control |        198px |        534px | `auto`       |
| Easing segmented control   |        198px |        263px | `auto`       |

The horizontal scrolling is intentional in the current generic panel rule but
is not acceptable for the duration selector in this lab. This confirms the
maintainer-reported scrollbar/parameter-clarity defect.

### Remaining sections — preliminary browser measurement

At the same viewport, `press-button`, `press-disabled`, `selection-demo`,
`toggle-demo`, `expand-demo`, `step-picker`, `stagger-track`,
`reduced-toggle`, and `read-tokens` all measured 660px wide, equal to their
parent width. This confirms the reported unjustified full-width controls.

## 3. Previous review audit — preliminary, evidence only

`05-motion-lab.md` and `07-motion-lab-pilot-direction.md` record computed-style
and element-existence assertions, screenshots, and a design review from
captures. They do not contain a recorded browser geometry assertion showing
that a Profile item travels from the marked origin to the marked destination.
The E2E test `replays the profile tracks from the initial frame` asserts only
that `getAnimations().length > 0`; it does not assert travel distance, final
position, or origin/destination relationship. Full causation and all review
gaps remain pending the six independent reports.

## 4. Next action

Consolidate independent reports, implement the smallest complete correction
set, then add observable regression tests and temporal evidence.

## 5. First corrective edit

- Profile comparison now uses a local visualization traversal across the
  measured lane (`0 → lane end`) rather than treating the semantic
  `spatial-distance` token as the full origin-to-destination travel. The
  effective semantic values remain in the computed-parameter table.
- The Profile scope selector was moved outside the fixed-profile comparison,
  preventing the false implication that it controls cards which explicitly
  scope their own profile.
- Replay timeouts now cancel a prior pending replay and clear on destroy.
  This restores last-interaction-wins for the 30ms re-create mechanism.
- Showcase unit suite after this packet: **PASS**, 16 files / 101 tests.

This is not a recovery acceptance claim. Easing overflow/readout, remaining
sections, IA, responsive corrections, observable regression tests, and
temporal evidence remain pending.
