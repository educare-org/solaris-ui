# Phase 04 final polish — Motion Lab finishing record (P04-FINAL, 2026-12-04)

> Checkpoint record for the maintainer-authorized Motion Lab final polish (not a redesign).
> Implementation is uncommitted in the working tree on `feature/04-motion-recovery`.
> D-GIT-001 in force: no staging, commit, push or publish executed or proposed for execution.

## Scope applied

1. **Approved palette** (D-PALETTE-001): Obsidian Dark (`#070808`/`#080808`/`#141414`/`#1b1b1b`/`#2b2b2b`/`#f5f5f5`/`#a1a1a1`) and Light (`#fafafa`/`#f5f5f5`/`#ffffff`/`#ffffff`/`#e0e0e0`/`#171717`/`#666666`) applied exclusively through lab-scoped `--solaris-lab-*` roles (single block in `motion-lab.scss`; high-contrast themes resolve to neutral tokens). No hex in components, no global token/theme change, no new theme, brand colors preserved.
2. **Workspace**: study tabs kept inside the workspace outer frame; stage, timeline and transport connected to structural dividers; no clipping/overflow (e2e containment at 320/390/768/1280/1920). Shell header displacement in prior full-page captures classified as a capture artifact (sticky desktop / fixed mobile, D-SHELL-ARTIFACT-001); no shell change.
3. **Inspector**: compact property panel — editable groups, effective values, demonstration state, technical details inside a collapsed plain `solaris-collapsible`, export. Profile table is the single comparative source (per-profile narrative duplication removed); new `profile.col.*` + `inspector.group.effective/state/technical` keys in pt-BR/en-US/es-419.
4. **Slider adoption**: `appearance="surface"` on timeline (md) + duration/journey (sm) via public API; min/max/step, units, scrubbing, reduced-motion and a11y preserved. No Slider changes.
5. **Segmented adoption**: playback speed uses `appearance="plain"` + `distribution="uniform"` + sm; options 0.25×/0.5×/1× localized via `Intl.NumberFormat`. No Segmented changes.
6. **Playback**: grouped primary actions vs. lab controls; wraps naturally on narrow viewports.
7. **Status**: semantic dot + localized text via `data-tone` (ready neutral, playing/open/expanded info, paused warning, settled success, reduced/static/closed/collapsed neutral); solid semantic tokens; no badges, fills or pulse.
8. **Isolated demos**: decorative `.motion-lab__demo-card` frames removed for button/switch/segmented; functional containers (profiles, spatial, stagger, overlays) preserved.
9. **Syntax highlighting reactivity** (D-CODEBLOCK-THEME-001): highlight effect tracks a `themeVersion` signal (document `data-theme` observer + `prefers-color-scheme` listener); light↔dark re-highlights without reload; `high-contrast-dark` maps to the dark Shiki theme; regression test added. Verified by code-block unit suite; spot-check another showcase page during human evaluation.
10. **Numeric formatting**: `Intl.NumberFormat` per active locale for elapsed/total, progress percent (e.g. `91,0%` in pt-BR), profile table, stagger/sizes, inspector values, speed multipliers; internals (Bézier, interpolation, exports) unrounded.
11. **Contracts preserved**: profiles, easing presets/custom, overshoot/undershoot, scrubbing, multitrack stagger, explicit overrides, CSS export, interactions, presence, spatial continuity, Orbital (180° clockwise, 680 ms fluid, outer arcs only, core static, no loop, static under reduced motion), reduced motion.

## Validation

- `pnpm check`: PASS (117 pre-existing non-fatal validate-component warnings; vuln audit warnings pre-existing).
- Unit: angular + showcase suites PASS (incl. new code-block theme regression test, inspector regroup tests, profile header/status tests).
- E2E `motion-lab.spec.ts`: 36/36 chromium, 36/36 firefox, 36/36 webkit. Initial parallel run showed Firefox `browserContext.close` protocol errors and WebKit page crashes under 8 workers; serial re-runs (2 workers) green — environmental contention, no product regression.
- `git diff --check`: clean.
- Captures (viewport, gitignored): `captures/final-easing-desktop-{light,dark}.png`, `captures/final-profiles-desktop-light.png`, `captures/final-brand-desktop-dark.png`, `captures/final-easing-mobile-{light,dark}.png`.
- Theme-reactivity spot check: temporary Playwright probe on `/forms/slider` confirmed a code block re-highlights after a `data-theme` light→dark switch without reload (computed token color changed); probe removed after validation, permanent regression test lives in `code-block.component.spec.ts`.

## Reviewers

- Design review: **FIEL COM NOTAS** (approve-with-notes, no REJECT). 3 notes: N1 mobile tab cutoff → closed by live probe (tablist `scrollable` contract; scrollWidth > clientWidth at 390px; 5× ArrowRight Profiles→Brand with `aria-selected`; brand stage visible). N2 journey slider `unit="px"` on a % value → fixed to `unit="%"`. N3 dead `[data-tone="danger"]` CSS → removed (no error state emitted; re-add when a real failure state exists).
- Adversarial QA: no product regressions by trace; live exploration blocked in reviewer sandbox (no server), converted here: D1 Escape/popover — NOT reproduced (overlay closes natively on Escape; e2e `opens, closes, and reopens` green in 3 browsers; status handler consistent; no change). D2 `setMode` stale `easingForward`/`presenceOpen` — fixed (both reset in `setMode`). D3 curve-editor `svg role="img"` wrapping sliders — fixed to `role="group"`. D4 Custom-reseed intentional — no action. Console errors: live probe across 6 studies clean (only benign ResizeObserver dev noise).
- Code-quality review: **SHIP** (no must/should-fix). Two accepted notes: per-eval `Intl.NumberFormat` allocation negligible on a showcase page; `addListener` fallback unnecessary for the modern target. Applied: `formatInteger` on the two remaining raw `duration()` lane labels.
- Maintainer correction round 2 (items 1–5, token-only + `[hidden]` + Sonar): fixed-light root cause proven (library dark also activates via `prefers-color-scheme` with no `data-theme`); literal lab palette removed — lab uses institutional tokens only and follows OS-dark+system (probe: stage `rgb(10,10,10)` with `data-theme: null`; captures `fix2-system-dark-easing.png`, `fix-system-dark-easing.png`, `fix-light-easing.png`). All remaining raw px converted to exact `calc()` token compositions (zero raw px/hex/opacity/z-index/line-height/letter-spacing in the file; geometry unchanged). `[hidden]` no longer uses `!important` (specificity 0,2,0 wins; `// Exception: display-override`). All `void` operators removed; comment gate green. `pnpm check` PASS, unit PASS, E2E chromium 36/36 on fresh builds (firefox/webkit 36/36 from prior matrix). Note: token verbosity pushed `motion-lab.scss` 941 bytes over the 24 kB component budget (warning only, showcase page).

## Files

- `apps/showcase/src/app/pages/motion-lab/{component/{motion-lab.html,motion-lab.scss,motion-lab.ts},translation/{pt-BR,en-US,es-419}.json,testing/motion-lab.spec.ts}`
- `apps/showcase-e2e/src/motion-lab.spec.ts`
- `packages/angular/src/lib/components/data-display/code-block/{component/code-block.component.ts,testing/code-block.component.spec.ts}`
- `.changeset/code-block-theme-reactivity.md`
- `DESIGN.md`, `docs/planning/solaris-2.0/DECISIONS.md`, `phase-04/STATE.md`, `phase-04/artifacts/INDEX.md`

## Proposal (human authorization required per D-GIT-001)

1. `fix(code-block)!?: ...` — no: patch changeset only, Code Block theme reactivity + regression test.
2. `feature(showcase): ...` — Motion Lab final polish (showcase-only) + e2e/spec updates + translations + docs.
