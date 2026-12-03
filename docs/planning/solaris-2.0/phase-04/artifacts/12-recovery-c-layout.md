# Phase 04 Recovery C — Layout Stabilization (04R-C-layout, 2026-12-03)

> Exclusive scope: restore the approved R3 composition in the production
> Motion Lab after regressions introduced during 04R-C refinement. No
> redesign, no motion-system reimplementation, no new deps/agents/skills,
> no global showcase changes. D-GIT-001 in force (zero add/commit/push).

## 1. Proven root causes (live DOM, dev server, before edit)

- **Stage outside workspace.** Six `solaris-tab-panel` wrappers rendered the
  stage ABOVE `.motion-lab__workspace`; the workspace main column held only
  timeline (50px) + transport (44px) while the inspector (scrollHeight 1641px,
  clamped to 761px) set the workspace height → **668px dead space** below the
  transport (`gapBelowTransport: 668`, `mainH: 761` vs content 94px).
  This single structure explains: palco separado do inspector/playback,
  espaço vazio sob a timeline, inspector "determinando" a altura da página.
- **Header mid-page.** `.motion-lab__study-header` sat between hero and tabs,
  outside the workspace; R3 places the head as the first row INSIDE the
  workspace main.
- **Double box + disconnected dividers.** Stage carried its own
  border/radius; workspace its own — two stacked boxes with a gap instead of
  one box with internal dividers.
- **Triple clipping chain.** `.solaris-tabs__panels{overflow:hidden}` +
  tab-panel host + `.motion-lab__stage{overflow:hidden}` + workspace
  overflow hidden; tab-panel default padding + stage padding = double gutter.
- **Label break.** Lane column fixed 90px + `overflow-wrap:anywhere` broke
  "Personalizado" mid-word (screenshot `04r-c-layout-before-desktop.png`).
- **Inspector pressure.** Base 300px, 248px at ≤1023px (compressed), internal
  scroll without thin styling, `max-height:calc(100vh-…)` arbitrary.
- **Tonal.** Light lab maps to neutral tokens (R3 light variant exists);
  dark lab verified Obsidian-consistent — no separate defect after fix.

Pre-fix evidence: `captures/04r-c-layout-before-desktop.png`,
`captures/04r-c-layout-before-workspace.png`.

## 2. Corrections (files under `apps/showcase/src/app/pages/motion-lab/`)

- `component/motion-lab.html`: 6 per-study panels → ONE mode-bound panel
  (`[value]="mode()"`, `[attr.data-mode]="mode()"`, `data-testid="motion-panel"`)
  hosting `.motion-lab__workspace > .motion-lab__main` (study-header head +
  `@if`-conditional stage sections per study + timeline + transport) +
  `aside.motion-lab__inspector`. No logic change; all bindings/testids kept.
- `component/motion-lab.scss`: stage border/radius removed (workspace owns
  the box); subnav negative-margin bleed removed; dead `.motion-lab__speed`
  rules + duplicate pressed selector merged; lane columns
  `auto minmax(0,1fr) auto` + nowrap (labels + times); inspector 320px /
  290px ≤1023px / single column ≤640px, `max-height:660px`, thin scrollbar,
  `overscroll-behavior:contain`; timeline `border-top`, transport `border-top`
  (removed when preceded by timeline); main `min-height:560px`, stage
  `flex:1`; removed dead native-range inspector rules (Solaris Slider
  adopted — 0 matches in rendered DOM).
- `component/motion-lab.ts`: `refreshJourneyGeometry` retries one frame when
  the conditional easing stage is not rendered yet (mode-switch race).
- `testing/motion-lab.spec.ts`: 2 assertions adapted to `@if` mounting
  (stage presence via `.motion-lab__stage[data-mode]`; unmounted spatial
  grid asserted absent).
- `apps/showcase-e2e/src/motion-lab.spec.ts`: selector maintenance only
  (`solaris-tab-panel[data-mode]` → `.motion-lab__stage[data-mode]`;
  behavior assertions untouched).

Post-fix geometry (1280px): `gapBelowTransport: 1px`, stage absorbs slack
(360→407px), `wsGrid 511px 320px`. Mobile 390px: single column, order
nav→head→stage→timeline→transport→inspector, `scrollWidth 375 ≤ 390`.

## 3. Validation

- Unit: `nx test showcase --include motion-lab*` → **44 passed**.
- E2E chromium: `motion-lab.spec.ts` → **36/36 passed** (all studies,
  interrupt/reverse/scrub/reset, curve editor, overrides, reduced motion,
  orbital, 320–1920px containment).
- `pnpm check` → **PASS** all gates (comments, tokens, translations,
  lint, stylelint, typecheck, validate-component with 117 pre-existing
  non-fatal warnings). Vulnerabilities: pre-existing transitive dev-dep
  advisories only.
- Live-browser L3: **Design FIEL COM NOTAS** (6/6 R3 dimensions OK; notes:
  shared-session viewport oscillation during review, mobile tablist scroll
  is Tabs-standard); **Code Quality SHIP WITH NOTES** (N1 optional
  `queueJourneyRetry()` helper; 2 dead rules confirmed + removed);
  **Adversarial 7/7 PASS** (tabs, easing, curve editor, presence/spatial/
  brand, reduced motion, 390px, 200% zoom + keyboard).
- Captures: `captures/04r-c-fixed-desktop.png`,
  `04r-c-fixed-workspace.png`, `04r-c-fixed-dark.png`,
  `04r-c-fixed-mobile-390.png`.

## 4. Maintainer round 2 — seven UI adjustments (2026-12-03)

All reproduced live first, then fixed. No motion logic touched.

1. Origin/destination widths: measured 38×38 on all 15 markers (identical
   by construction). The visible difference was my own `auto` lane-column
   regression (per-lane track widths → staggered origins, invalidating the
   "same journey" premise). Reverted to fixed R3-base columns
   (`106px minmax(0,1fr) 58px` desktop, `84/48` ≤640px): tracks aligned
   again (start=133/dist=458 on all 5 lanes), labels single-line via
   `nowrap`. Integer journey geometry (`Math.round` on write) keeps settle
   positions crisp.
2. Duplicate form-field labelling: coordinate inputs and the override
   select carried both the form-field `<label for>` association (verified:
   `label[for]` equals generated input id) and a redundant input
   `aria-label`. Removed the redundant attributes; association preserved.
3. Title–badge gap: hero `h1` gap `spacing-3` (4px) → `spacing-6` (12px,
   closest token to R3's 14px).
4. Timeline scrubber is now `solaris-slider` (`[(value)]`, `min/max/step`,
   `valueDisplay="none"`, `unit="ms"`, `[disabled]`, `ariaLabel`;
   `(valueChange)` seeks only while paused — the running clock owns the
   playhead (its own sets also emit). Removed dead native-input CSS.
   E2E scrub tests rewritten to keyboard (Home/End) + half-width track
   click; disabled assertion moved to the thumb (`aria-disabled`).
5. Implementation reference without collapsible: plain `h2` (fixes the
   previously dangling `aria-labelledby`) + note + `code-block` always
   visible; `referenceOpen` signal removed. Unit + e2e asserts updated.
6. Tabs inside the card: `.motion-lab__study-tabs` is now the bordered
   card (bg/border/radius/overflow + `--solaris-tabs-list-padding` inset);
   `.motion-lab__workspace` borderless/transparent. Zero DOM/TS/test
   churn; tablist divider connects directly to the study head.
7. Inspector double border + "empty" tail: the `<hr>` top border doubled
   the group divider rhythm — `hr` is now borderless spacing (single
   rhythm). Steady-state render verified non-empty (readout + developer
   groups present in all studies); the empty capture was a hot-reload
   transient, not a data defect (entries are signal-driven and always
   present when `rootStyle` exists).

Validation (items round, 2026-12-03): unit 44 passed; e2e chromium 36/36
on a fresh production build (includes the rewritten slider scrub tests);
stylelint + prettier + token-references + `tsc -p showcase` green. Live
browser evidence: aligned lanes, tabs-in-card, reference without
collapsible, Obsidian intact.

## 5. Real pendencies (for maintainer)

1. Mobile tablist horizontal scroll vs R3 3-column grid — Tabs standard
   kept; confirm acceptable.
2. N1 optional helper — negligible; future checkpoint.
3. firefox/webkit e2e re-run on demand (chromium green).
4. Obsidian follow-up (2026-12-03, maintainer direction): absolute black
   refused; lab-only tonal mapping via EXISTING tokens only, no hex:
   `:host-context([data-theme='dark'])` remaps `neutral-default → page`
   (#0a0a0a surfaces) and `neutral-border-subtle → sunken` (#262626 ≈ R3
   #272727 dividers) inside `.motion-lab` scope. Light verified unchanged
   (#fff / #e4e6ee). First attempt with plain `[data-theme='dark']
.motion-lab` failed silently (encapsulation scopes the ancestor part —
   fixed with `:host-context`, the established repo pattern). Evidence
   `captures/04r-c-obsidian-dark.png`; stylelint + prettier green. Accepted
   deltas: surfaces one step above R3's #000 (no-absolute-black constraint);
   popover overlay renders outside lab scope and keeps production dark.
5. No aesthetic approval declared; no Phase 05; no git writes.
