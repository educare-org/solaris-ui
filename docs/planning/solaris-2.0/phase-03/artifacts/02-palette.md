# 02 — Implemented Palette (03B Carbon)

> Language: English. Carbon direction per §3.2; blue institutional preserved as configurable primary; semantic feedback preserved.

## 1. Neutral scale (default interaction)

- Roles: page/default/subtle/sunken (+hover/active)/overlay/inverse (+subtle/muted)/backdrop; text heading/body/secondary/tertiary (fixed)/light/inverse; borders subtle/default/strong; button-group separators.
- Solid neutral controls: light bg `neutral-inverse #16191e` + text `neutral-text-inverse #ffffff` (17.62:1); dark bg `neutral-inverse #f2f5fb` + text `neutral-text-inverse #0a0a0a` (18.13:1). Hierarchy via composition/contrast/borders, not color.
- Default posture: buttons, checkbox, radio, switch, navigation, tabs, segmented, dropdowns, selections, table rows use neutral unless consumer explicitly configures primary/semantic. Pilot defaults already neutral (button/checkbox/radio/switch `color='neutral'`); broader catalog migration deferred to Phase 06/08 to avoid redesign (see `08-compatibility.md`).

## 2. Primary scale (configurable)

- Light: solid `#3f5dca`, hover `#3550b5`, active `#2c4398`, on-solid `#ffffff` (5.79:1 PASS). Dark: solid `#4969d3`, hover `#467ae7`, active `#5280ed`, on-solid `#f2f5fb`.
- Relation to Phase-02 candidates (`#4463E0/#3956D0/#3048B9`): current `#3f5dca` sits within the studied Carbon blue direction (institutional, saturated, accessible on white); technical choice: keep current values (no material change) to avoid churn; revisit only with human approval if exact candidate match required.
- Secondary palettes (accent/violet/cyan/pink) preserved as explicit options; no new variant per color/appearance combo (§3.3).

## 3. Semantic fixes (verified)

- Light success solid trio darkened (5.13/6.26/7.80, all PASS, white text kept).
- Dark danger on-solid → `#0c100c` (5.53/5.97/6.95, all PASS, hue kept).
- Light tertiary darkened to `#6f7278` (4.82 PASS, hierarchy kept).
- Fore/soft/border/foreground pairs healthy per phase-02 matrix; no other family touched to avoid cross-context regressions.

## 4. Interaction states

- Default/hover/focus/active/selected/checked/disabled/invalid consolidated on existing contracts; neutral default, explicit consumer color preserved, no redundant per-component families.
- Disabled = `opacity-50` mechanism (no separate palette); invalid = danger-solid ring/border (existing).
