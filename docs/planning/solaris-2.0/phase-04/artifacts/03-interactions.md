# Phase 04C — Representative Interactions (implemented)

> Additive-first. Rendered behavior preserved except for the explicitly
> authorized refinements below (tooltip fade, press 0.99, disabled/loading
> press suppression, side-anchored popovers). Status: implemented + tested;
> visual sign-off remains human (Checkpoint G); lab proof in Checkpoint F.

## 1. Cases adopted (why these)

| Case                                                                    | Change                                                                                                                            | Proves                                                                            | Behavior delta                                                                                                                                                          |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Popover sides                                                           | `getConnectedSide` (pure, `model/`) + `start`/`end` keyframes/mixins + panel rules + `data-connected-side` widening               | Anchor-oriented overlays (§9.3); logical separation (pure model + tests)          | Side placements slide from their own edge instead of inheriting the vertical origin. Top/bottom untouched.                                                              |
| Tooltip                                                                 | Panel uses shared fade enter/exit (semantic enter timing)                                                                         | Fade primitive (§8.3) + minimal tooltip motion (§9.3) + placement-agnostic origin | Scale removed; shared tooltip keyframes kept (still consumed by chart tooltips).                                                                                        |
| Collapsible                                                             | Panel/inner/chevron migrated to shared expand/chevron mixins                                                                      | Expand/Collapse primitives (§8.3); duplication removal                            | Zero rendered change (mixin output identical; padding-bottom transition preserved).                                                                                     |
| Toast stack                                                             | Container exposes `$index` as `--solaris-stagger-index`; host staggers under `[data-stagger]`; spinner frozen under `off` profile | Stagger capacity (§10.4) + profile semantics                                      | Dormant by default (`step 0ms`); exits cascade too (documented). Spinner: no visual change except under `off`.                                                          |
| Press (§9.1)                                                            | Component defaults `0.98` → `0.99` (matches tokens + docs); physical `:active` suppressed on disabled/loading                     | Subtle press; no feedback on inoperable controls                                  | 2% → 1% shrink; group-button brightness behavior untouched; `data-active`/`data-pressed` (consumer intent) unguarded.                                                   |
| 8 guard gaps                                                            | Doubled guard added to card, calendar, form-field, option, selection-card, breadcrumb, tab-panel, dialog-header                   | MUST compliance (§A6 closure)                                                     | Zero rendered change except under reduced-motion (already collapsed via token zeroing). `left` transition on selection-card thumb kept (redesign is later-phase scope). |
| Select / Segmented / Switch / Tabs / Dialog / Drawer / Radio / Checkbox | No change                                                                                                                         | Preservation constraint (§9, §9.2)                                                | Verified by untouched diff + green suite.                                                                                                                               |

## 2. Consumers (no speculative APIs)

- Fade: tooltip panel (plus chart tooltips keep the tooltip keyframes).
- Stagger: toast stack under explicit `[data-stagger]` (runtime `$index`, CSS `min()` cap 6, `animation-delay` only — never `transition-delay`, so hover/focus transitions are unaffected).
- `getConnectedSide`: popover trigger (pure, unit-tested for all 12 primary positions + fallback + indeterminate).
- Expand/chevron: collapsible (reference consumer for the mixin docs).

## 3. Validation (2026-12-01)

- `nx test angular`: **PASS** — 337 files, 5899 tests (incl. 10 B-foundation + 8 new C assertions + 4 trigger side tests + 4 model tests + 2 press tests).
- `nx test showcase`: **PASS** — 14 files, 89 tests.
- `stylelint` on all touched SCSS: PASS (one `declaration-empty-line-before` fixed).
- `check-token-references` / `check-token-fallbacks`: PASS (stagger index promoted to a defined `:root` token with bare `var()` use after two checker rejections).
- `prettier --check` on all touched files: PASS.
- `nx test:ssr angular`: 125 passed / 4 failed in-suite (timeouts in date-range-picker/date-picker/phone-field SSR files), then **17/17 PASS in isolation** against the same build → parallel-worker resource contention (default thread pool vs heavy `renderApplication`; unit config already pins `min/maxWorkers: 1`), NOT a product regression. No test weakened, no code changed to chase it. Full-suite SSR re-run and any pool-size decision belong to Checkpoint G.
- `pnpm check` full / `pnpm verify`: NOT RUN to green in this packet (reserved for G).

## 4. Known gaps (owned by later checkpoints)

- Chromeless icon-button press (`hover 1.12`, `active icon 0.9`) stays strong by design-doc approval; §9.1 discretion for flat controls is a Lab item (F), not silently changed here.
- Semantic→fundamental remapping and Fluid-as-default-enter remain frozen pending Lab comparison (F).
- `transition: left` on the selection-card thumb is preserved, not redesigned (owning phase).
- RTL: side keyframes are physical (`±X`); logical sides resolve from the live connection pair. Magnitude (4px + fade + scale) keeps this a non-issue; directionality-aware variants are D-territory if ever needed.
- Tooltip-chart keyframes (`tooltip-enter` in line/radar charts) intentionally retained as the chart-tooltip signature (D-02 reserved).
