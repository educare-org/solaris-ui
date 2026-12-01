# 12 — Real-Component Validation (review tasks §3–§4)

> Language: English. All evidence from the built showcase (`dist/`,
> production) with real Solaris components — no isolated HTML prototypes.
> Runner: `review-run.cjs` + `review-run2.cjs` (local-only, outside the repo);
> raw machine output: `artifacts/review-results.json`, `review-results-2.json`.
> Captures: `artifacts/review-*.png` (local-only, git-ignored; reproducible by
> re-running the scripts against `pnpm nx serve-static showcase`).

## 1. Routes exercised (defaults as shipped)

| Page              | Route                           | Default observed                                                                                                             |
| ----------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Button            | `/actions/button`               | `data-color="neutral"`, appearances solid/outline/ghost/tonal/surface/gradient × neutral/primary/success/warning/danger/info |
| Checkbox          | `/forms/checkbox`               | neutral checked + indeterminate states                                                                                       |
| Radio             | `/forms/radio`                  | neutral selection                                                                                                            |
| Switch            | `/forms/switch`                 | neutral, surface/outline appearances, 3×3 size×density matrix                                                                |
| Input             | `/forms/input`                  | shipped defaults                                                                                                             |
| Select            | `/forms/select`                 | shipped defaults                                                                                                             |
| Segmented Control | `/navigation/segmented-control` | shipped defaults                                                                                                             |
| Card              | `/data-display/card`            | `radius` default `lg`                                                                                                        |
| Dialog            | `/services/dialog`              | shipped defaults                                                                                                             |
| Alert             | `/feedback/alert`               | neutral/info/success/warning/danger/custom × tonal/outline/surface/solid                                                     |

12/12 route loads OK (10 light + button/alert re-shot in dark).

## 2. Typography effectively loaded (§2 proof)

`document.fonts.check` true for Geist Sans 400/500/600/700 and Geist Mono
400/500 on **all 10 routes** (summary 10/10 each); Serif 400 false everywhere
(0/10) with zero Serif network requests — selective loading. Body computed
family begins with `"Geist Sans"`. Request log: exactly the 6 used WOFF2 files.

## 3. Geometry on real mechanisms (§4)

| Check                | Method                                                                                                                                                           | Result                                                                                                                                                                               |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Checkbox square      | computed `.solaris-checkbox__control` on `/forms/checkbox`                                                                                                       | **2px** radius (compact md = 18px box) — direction materialized, no change needed                                                                                                    |
| Default controls 6px | token `--solaris-radius-control` = **6px** live; consumer override `--solaris-button-radius: var(--solaris-radius-control)` applied to a real `[solaris-button]` | override computes **6px** (other corners keep group-collapsed radii — expected on the grouped demo button) — mechanism validated; component defaults unchanged per foundations scope |
| Cards 8px            | `solaris-card` host on `/data-display/card`                                                                                                                      | `--solaris-card-radius` = **8px**, used border-radius **8px** (= `lg`) — matches §3.4, no change needed                                                                              |
| Dialogs 10px         | token live in app                                                                                                                                                | `--solaris-radius-dialog` = **10px**; wired to no component default (consumer/config opt-in, same mechanism as above)                                                                |
| Switch capsule knob  | computed on `/forms/switch`                                                                                                                                      | track 38×18 r9, thumb **22×14 r9999px** — knob width > height (elongated), both capsule — direction materialized, no change needed                                                   |
| Neutral solid button | `[data-appearance=solid][data-color=neutral]` on `/actions/button`                                                                                               | default config present in matrix (both themes)                                                                                                                                       |
| Flat without border  | ghost/tonal demos on button page                                                                                                                                 | border 0/transparent per existing contracts (captured)                                                                                                                               |
| Outline preserved    | outline demos on button page                                                                                                                                     | 1px semantic/neutral borders (captured)                                                                                                                                              |

No animation touched (all transitions as shipped).

### Gap + proposal (no code changed)

`data-radius` public unions (e.g. `SolarisButtonRadius = 'none'|'sm'|'md'|'lg'|'full'`)
have no `control`/`dialog` members, so the 6/10px tokens are reachable today only
via the documented CSS-override mechanism (proven above), not via attribute.
**Proposal for maintainer approval:** additively extend the radius unions + SCSS
mappings with `control` (→ `radius-control`) and `dialog` (→ `radius-dialog`)
where the scale fits (button, input, textarea, card, popover, alert…). Additive
only: no default changes, no renames. Not implemented here (public API surface).

## 4. Engraved finish, real components (light + dark)

- Light `[solid][neutral]`: border **1px** `rgb(34,35,36)` (`#222324`) on
  background `#16191e`, white text, radius 4px (default `md`) — discreet
  face/border differentiation, no dimensional shift (width was already 1px).
- Dark `[solid][neutral]`: border **1px** `#dadada` on `#f2f5fb`, text `#0a0a0a`.
- Screenshots: `review-button.1440-light.png`, `review-button-engraved.1440-dark.png`
  (+ `:dark` variants). Flat/outline/tonal/surface preserved on the same page.
- Verdict: Engraved foundation materialized as specified (§3.7); definitive
  per-component tuning remains with the component phases.

## 6. Design Reviewer verdict (real captures inspected)

Inspected: `review-button.1440-light.png`, `review-checkbox.1440-light.png`,
`review-switch.1440-light.png`, `review-alert.1440-dark.png`,
`review-keyboard-focus.1440-light.png`, `review-button.1440-high-contrast.png`
(+ computed-value cross-checks for Engraved/dark/HC-dark/forced-colors).

- Quiet Precision & Fluid Intelligence holds on real pages: neutral hierarchy,
  contained chrome, precise 1px Engraved edge on solid neutral, no decorative
  noise. Geist renders in headings/body/labels (programmatically confirmed).
- States distinguishable beyond color (check glyphs, switch position, focus
  outline, alert icon+text). No new-variant or redesign smuggled in.
- Notes (no rework): first-button `0px 0px 0px 3px` radius is the page's
  button-group demo collapsing corners — page content, not a foundation defect;
  HC-dark 2px focus ring is the pre-existing F-02 inheritance; Serif absence
  from requests is the intended selective behavior.
- Verdict: **APPROVE-with-notes**. Aesthetic sign-off stays with the maintainer.

## 7. What stays reserved (explicitly not implemented)

Catalog-wide neutral migration (tabs/slider/calendar indicators still primary),
`data-radius` extension (proposal above), definitive Checkbox/Switch/Button
refinements, full-catalog contrast sweep. No redesign performed.
