# 01 — Token Map (03A)

> Language: English. Inventory base: phase-01 `02-design-foundations.md` (1284 defs, 603 names). Scope: foundations only; no parallel source of truth; no raw values in components; no prohibited fallbacks; no checker weakening; no breaking changes.

## 1. Tiers (preserved)

- Global invariant (`:root` in `token/*`): spacing, sizing, radius (extended), shadow, border, opacity, focus, z-index, layout, typography sizes/weights, font families (Geist-first).
- Themed semantic (`solaris-*-tokens` mixins in `token/color/`): 9 families + neutral contract; solid/soft/border/foreground/on-solid preserved.
- Density (`[data-density]`): compact/normal/comfortable maps preserved; no second density architecture.
- Component (`*.component.scss` / `styles/_*.scss`): alias global/themed tokens (e.g. `--solaris-checkbox-gap: var(--solaris-spacing-5)`); no new token family per component.

## 2. Deltas (this phase)

| #    | File                                 | Change                                                                                                         | Rationale                                                                                                                             | Impact                                                                                                            |
| ---- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| T-01 | `token/color/_light.scss`            | `success-solid #33a44b→#2a7d3c`, `success-solid-hover #2b8c3f→#246e35`, `success-solid-active #237334→#1e5e2c` | Fix light on-solid 3.20→5.13; hover was also 4.26 FAIL; preserve darken progression; white-text convention kept                       | All light success-solid states ≥4.5; soft/fore/border untouched; no other family affected                         |
| T-02 | `token/color/_light.scss`            | `neutral-text-tertiary #7a7d84→#6f7278`                                                                        | Fix light tertiary 4.12→4.82; hierarchy preserved (secondary #5d5f61 still darker)                                                    | Tertiary now PASS for essential text; still lightest of body/secondary/tertiary; decorative-use guidance retained |
| T-03 | `token/color/_dark.scss`             | `danger-on-solid #ffffff→#0c100c`                                                                              | Fix dark on-solid 3.47→5.53 with 1 token; hover/active also fixed (5.97/6.95); aligns with dark-theme dark-ink pattern (success/info) | All dark danger-solid states ≥4.5; solid hue unchanged; distinction preserved                                     |
| T-04 | `token/radius/_radius.scss`          | Add `--solaris-radius-control: 6px`, `--solaris-radius-dialog: 10px`                                           | Map §3.4 refs (default 6px, dialogs 10px) without renaming existing tokens; preserve global customization                             | No component default changed; opt-in foundations for Phase 06; no breaking change                                 |
| T-05 | `token/typography/_font-family.scss` | Geist-first stacks (Sans/Mono/Display + Serif optional) with existing fallbacks                                | §3.9 approved families; consumer typography preserved via fallbacks                                                                   | No font binary bundled; loading strategy in `05-typography.md`; no API change                                     |
| T-06 | `styles/_button-variants.scss`       | Neutral solid: `border-color: inverse-subtle`, hover/active borders `inverse-muted`                            | Engraved foundations (§3.7): 1px discreet outline, face/border differentiation, no dimensional shift (width already 1px)              | Neutral solid gains precise finish; flat/outline/ghost/tonal/surface preserved; no new variant                    |

## 3. Non-changes (deliberate)

- No new interaction token family: existing neutral/primary/semantic contracts reused; component `data-color`/`data-appearance` independence preserved (§3.3).
- No checkbox/switch/button API changes: defaults already neutral (button/checkbox/radio/switch `color='neutral'`); geometry foundations (checkbox 2px via `radius-sm`, switch capsule via existing track/thumb math) documented in `06-geometry.md`; definitive refinements deferred to component phases.
- No motion tokens: preserved Select/Segmented Control behavior; no new durations/easings (§3.11).
- No chart tokens: vivid palettes deferred to Phase 07 (§3.10).

## 4. Validation

- `check-token-references` PASS; `check-token-fallbacks` PASS (only Sass-default `var(--solaris-select-message-margin, 0)`-style exceptions, pre-existing, allowed); `check-comments` PASS.
- Grep: changed hexes appear only in token files (no test hardcodes); `solid-contrast.spec.ts` asserts token usage, not values.
