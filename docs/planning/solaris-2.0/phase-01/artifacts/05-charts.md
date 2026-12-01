# 05 — Charts Architecture Diagnosis (Phase 01, read-only)

> Language: English (permanent planning artifact).
> Scope: `packages/angular/src/lib/components/data-display/charts/` at HEAD `64017dd2`
> (`develop`). No production edits. Master Plan 2.0 §§6–7, 10–12 used as strategic
> context only: roadmap palettes/modes are candidates, never contracts. Inventory
> below records actual renderers first. D-02 stays reserved for Phase 07.

## 1. Component map (FACT)

| Component   | Selector              | Directory                                                   |
| ----------- | --------------------- | ----------------------------------------------------------- |
| Chart Shell | `solaris-chart-shell` | `charts/chart-shell/component/chart-shell.component.ts:100` |
| Bar chart   | `solaris-bar-chart`   | `charts/bar-chart/component/bar-chart.component.ts:62`      |
| Line chart  | `solaris-line-chart`  | `charts/line-chart/component/line-chart.component.ts:67`    |
| Pie chart   | `solaris-pie-chart`   | `charts/pie-chart/component/pie-chart.component.ts:62`      |
| Radar       | `solaris-radar`       | `charts/radar/component/radar.component.ts:57`              |
| Heatmap     | `solaris-heatmap`     | `charts/heatmap/component/heatmap.component.ts:38`          |
| Sparkline   | `solaris-sparkline`   | `charts/sparkline/component/sparkline.component.ts:30`      |

Shared model (FACT): `charts/model/chart.types.ts` (`SolarisChartSeries`,
`SolarisChartPoint`, `SolarisChartSlice`, `SolarisChartReferenceLine`,
`SolarisChartView`, `SolarisChartPeriod`, `SolarisChartDisplayMode`,
`SolarisChartInterpolation`, `SolarisChartSeriesColor`);
`charts/model/chart-scale.utils.ts` (domain, ticks, stacked-100, slice grouping,
empty/visible-series helpers); `charts/model/chart-palette.ts`
(8-entry categorical palette + token-var resolvers);
`charts/model/chart-line.utils.ts` (line/sparkline geometry);
per-renderer `model/` geometry + pure utils; `charts/index.ts` barrel (243 lines,
re-exports every renderer).

## 2. Supported types and views (FACT)

- `SolarisChartView = 'line' | 'bar' | 'pie' | 'heatmap' | 'radar'`
  (`model/chart.types.ts:3`).
- Shell default views are `line | bar | pie` only
  (`chart-shell/model/chart-shell.defaults.ts:16-20`); `heatmap | radar` are
  opt-in N1 combos passed via `availableViews` and projected through the shell
  `<ng-content />` slot (`docs/charts.md:103-115`). FACT.
- Renderer variants (FACT): bar `orientation vertical|horizontal`,
  `layout grouped|stacked|stacked-100` (`bar-chart/model/chart-bar.types.ts:6-8`);
  line `interpolation smooth|linear|step` + `step|area|showDots` flags
  (`line-chart/component/line-chart.component.ts:82-91`); pie
  `variant pie|donut|gauge` (`pie-chart/model/chart-pie.types.ts:6`);
  sparkline `appearance plain|card` (`sparkline/model/sparkline.types.ts:5`).
- Bar-chart utils still import `resolveMorphSeriesDelay` and `roundedBarPath`
  (`bar-chart/component/bar-chart.component.ts:22-28`); the installed
  `chart-bar.utils.ts:1-60` read during this packet exposes frame/geometry
  helpers — morph-delay helper location was not confirmed in the read slice.
  Marked INVESTIGATE, no finding asserted.

## 3. Data contracts (FACT)

- X/Y series: `SolarisChartSeries { id, label, color?, points, hidden? }`,
  `SolarisChartPoint { x: string|number, y: number|null, label? }`
  (`model/chart.types.ts:24-38`). `null` renders a gap (line segments split in
  `model/chart-line.utils.ts:207-221`; bar gaps via empty `bars` arrays).
- Pie/gauge input: `series: SolarisChartSeries[]` (default `[]`) or direct
  `slices: SolarisChartSlice[]`; series are converted with
  `seriesToPieSlices(visibleChartSeries(...))`
  (`pie-chart/component/pie-chart.component.ts:76-77,128-132`).
- Radar input: `axes: string[]` (required) + `series: SolarisRadarSeries`
  (`{ id, label, color?, values: (number|null)[], hidden? }`)
  (`radar/model/chart-radar.types.ts:11-17`).
- Heatmap input: `rows: SolarisHeatmapRow[]` (`{ id, label, values }`) +
  `columns: string[]` (`heatmap/model/chart-heatmap.types.ts:9-14`).
- Sparkline input: `points: (number|null|undefined)[]` (required) plus
  card chrome (`title/value/delta/deltaDirection`)
  (`sparkline/component/sparkline.component.ts:51-65`).
- The lib never fetches and never mutates the consumer array; shell emits
  `period/view/range` events and the host passes immutable `series` back in
  (`docs/charts.md:9-10`). FACT.

## 4. Filters, periods, metrics (FACT)

- Shell switchers: view (`SolarisSelect` + options), period (segmented control),
  display mode `timeline|list` (segmented control)
  (`chart-shell/component/chart-shell.component.html:26-177`).
- Periods: `day|week|month|quarter|year|all|custom`
  (`model/chart.types.ts:5-12`); defaults carry `fixedDuration` for
  day/week/month/quarter (`chart-shell.defaults.ts:22-29`); matching +
  interval math in `chart-shell.utils.ts:76-115`
  (`resolvePeriodPresetRange`, `matchChartPeriodForRange`,
  `addSolarisIntervalDuration`).
- Custom range: `intervalStart/intervalEnd` models + `SolarisDateRangePicker`
  in a popover, `min/maxInterval` bounds, auto-inserted `custom` period option
  when interval is interactive (`chart-shell.component.ts:320-348`).
  `rangeChange: SolarisChartShellInterval { start, end, period }` emitted on
  preset or picker change (lines 543-552).
- Metrics/chrome: `heroValue/heroLabel/heroDelta/heroDeltaDirection(up|down|flat)`
  with trend badge (`success|danger|neutral`) and translated aria-label
  (lines 145-149, 390-416); interval label/placeholder; `actions export|fullscreen`
  (`chart-shell.defaults.ts:31-34`) surfaced as icon-button + dropdown menu.
- No metric picker/aggregation selector exists in the shell; aggregation is
  renderer-side (see §5). FACT.

## 5. Aggregations and derived math (FACT)

- `resolveChartDomain` (zero-inclusive option, 5% default padding, symmetric
  spread for flat data), `resolveChartTicks` (nice-number, capped)
  (`model/chart-scale.utils.ts:25-89`).
- `normalizeStacked100` (per-category %, zero totals → 0, negatives → 0)
  (lines 96-112); `groupSmallChartSlices` (below-fraction slices folded into
  trailing `others`) (lines 114-137); `sumLineChartValuesAt` skips hidden
  (`model/chart-line.utils.ts:249-264`).
- Pie percent formatting via `Intl.NumberFormat(locale, percent, 1 digit)`
  (`pie-chart.component.ts:277-282`); compact number formatting default in
  bar/line/pie via `Intl.NumberFormat(locale, { notation: 'compact' })`.
- Custom `valueFormat/yFormat` injectable per renderer (bar, line, pie, radar,
  heatmap). FACT.

## 6. Legends and series visibility (FACT)

- Shell legend: one toggle button per series, `aria-pressed`, translated
  `legendToggle` label, color dot via `seriesColor()`, `data-hidden` marker;
  click emits `seriesToggle(id)` — the shell never mutates consumer data
  (`chart-shell.component.html:226-253`,
  `chart-shell.component.ts:562-567`).
- Visibility primitive: `hidden?` flag + `visibleChartSeries()` filter
  (`model/chart-scale.utils.ts:148-152`); emptiness = no series or all points
  non-plottable (`isChartSeriesEmpty`, lines 139-146); shell `isEmpty`
  additionally requires zero visible series (lines 366-370).
- Radar owns an internal legend (`hiddenIds` signal + `seriesToggle` output,
  `radar.component.ts:94,311-319`) — the only renderer with built-in legend
  state. All other renderers rely on the shell legend / `hidden` input. FACT.

## 7. Palettes, axes, grids, reference lines, tooltips (FACT)

- Palette: fixed 8-order categorical
  (`primary, accent, success, violet, warning, danger, info, neutral`)
  (`model/chart-palette.ts:3-12`); strokes resolve to
  `var(--solaris-*-solid)` except `warning → var(--solaris-warning-foreground)`
  for contrast (lines 14-22); soft area fills via `solarisChartSoftVar`.
  Contrast audit recorded in `docs/charts.md:43-48`. No raw colors. FACT.
- Axes/ticks: line `yTicks` from `resolveChartTicks` + x labels from
  `xLabels ?? point.label ?? x` (`line-chart.component.ts:230-243`);
  bar `valueTicks` + `categoryCenters` + baseline (`bar-chart.component.ts:213-237`);
  radar rings/axis ends (`radar/model/chart-radar.types.ts:43-56`);
  heatmap fixed cell grid + scale segments (5-step) + scale ticks
  (`heatmap.component.ts:147-156`).
- Reference lines: `referenceLines: SolarisChartReferenceLine[]` on bar + line
  only; clipped to plot bounds, default `var(--solaris-danger-solid)`
  (`bar-chart.component.ts:307-333`; `line-chart.component.ts:290-307`).
  Gauge target tick via `gaugeTargetTick` (`pie-chart.component.ts:251-262`).
  Heatmap/radar/sparkline have no reference-line input. FACT.
- Tooltips: hover/focus computed per renderer with clamped `leftPercent/topPercent`
  and locale-formatted values; bar/line include totals row, pie includes
  percent + total, radar/heatmap anchor to vertex/cell
  (bar 428-474; line 309-342; pie 322-370; radar 243-269; heatmap 123-145).
  Tooltips are hover-only layers (`role`-less divs) — keyboard users get the
  equivalent via per-mark `aria-label`s. FACT.

## 8. Responsiveness (FACT)

- Bar + line: `ResizeObserver` (browser-only guard, `NgZone.run`, SSR-safe
  fallback to 600/800px constants) drives label thinning
  (`bar-chart.component.ts:151-165,263-269`;
  `line-chart.component.ts:177-193,238-243`).
- Scroll containers: bar `overflow-x: auto` with `minSvgWidth` dense threshold
  (12 categories × 26px) (`bar-chart.component.ts:239-244`,
  `bar-chart.component.scss:48`); heatmap `overflow-x: auto`
  (`heatmap.component.scss:52`); pie/radar/line pin `overflow: hidden`.
- Print rules per renderer (`docs/charts.md:116-130`): toolbar/tooltips hidden,
  paper/ink tokens pinned, horizontal scroll flattened for bar/heatmap.
- Heatmap/radar/pie/sparkline render from fixed viewBox constants
  (e.g. line 600×260, bar 600×280, sparkline 120×40) — SSR-identical by design
  per renderer docs. FACT.

## 9. Keyboard navigation (FACT)

Uniform pattern across all SVG renderers: per-mark focusable element with
roving `tabindex`, `Enter/Space` activates (`pointSelect|sliceSelect|cellSelect|
vertexSelect`), arrows move, `Home/End` jump:

| Renderer | Marks                                        | Handler                             |
| -------- | -------------------------------------------- | ----------------------------------- |
| Bar      | `focusMarks` per bar                         | `bar-chart.component.ts:725-760`    |
| Line     | `dotRows` per dot                            | `line-chart.component.ts:1123-1157` |
| Pie      | `focusMarks` per slice                       | `pie-chart.component.ts:491-520`    |
| Radar    | `focusMarks` per vertex (axis-scoped arrows) | `radar.component.ts:376-423`        |
| Heatmap  | `focusMarks` per cell (2-D arrows)           | `heatmap.component.ts:259-314`      |

Sparkline exposes no interactive marks (decorative SVG, required `ariaLabel`
input). Shell controls are native/select/segmented/popover keyboard paths.
FACT.

## 10. Accessible descriptions (FACT)

- Every SVG renderer: `role="img"` + synthesized `summary` computed, overridable
  via `ariaLabel/ariaLabelKey` (bar 271-291; line 245-265; pie 284-305;
  radar 228-241; heatmap 113-121; sparkline requires `ariaLabel` input).
- Per-mark `aria-label`s (`"<series>, <category>: <value>"`, `—` for gaps).
- Shell: canvas `role="img"` + `chartSummary()` (`chart-shell.html:217-224`,
  `chart-shell.component.ts:418-434`); legend `aria-pressed`;
  `aria-live="polite"` announcement on view/period/display/legend/range change;
  `role="status"` loading skeleton, `role="alert"` error with retry
  (html lines 192-215, 255-256). Triple-locale `solaris.chart.*` keys
  (`translation/en-US.json`, 20+ keys incl. `seriesSummary`, trend labels).
- Heatmap exposes a screen-reader data table from `tableRows()`
  (`heatmap.component.html:138`, `heatmap.component.ts:164-177`); line doc notes
  an `aria-hidden` value list to avoid double announcement
  (`line-chart/docs/line-chart.md:57`). Shell `displayMode=list` is shell state
  (`data-display-mode` + segmented control) — built-in list rendering lives in
  the heatmap table, not in the shell template (shell projects `<ng-content/>`
  only). FACT; consumer composition for other types is HYPOTHESIS until
  showcase pages are inventoried.

## 11. Animations (FACT)

- Shell: no canvas animation of its own (toolbar/filter transitions only).
- Bar: layout/orientation morph via rAF double-frame + motion-phase read from
  `--solaris-motion-duration-normal`, staggered enter delays (≤640ms)
  (`bar-chart.component.ts:365-387,658-702`); frozen under
  `prefers-reduced-motion` (`bar-chart.component.scss:345`).
- Line: exit → rescale → enter WAAPI loop (`doExit/doRescale/doEnter`),
  stroke-dash draw + per-dot fade + pen dot; full static path when
  `prefers-reduced-motion` (`line-chart.component.ts:344-372,612-636`).
- Pie/radar: enter-progress signals driven by rAF with `easeOutCubic`,
  reduced-motion renders final frame immediately
  (`pie-chart.component.ts:534-557`; `radar.component.ts:437-460`).
- Heatmap: staggered enter delay via `heatmapEnterDelayMs`
  (`heatmap.component.ts:202-204`); SCSS reduced-motion guard
  (`heatmap.component.scss:250`). Sparkline: no animation (static geometry).
- Every animated renderer keeps motion CSS-token-driven and SSR-safe
  (browser guards). FACT.

## 12. List fallbacks (FACT)

- Shell `displayMode` model `timeline|list` + `DEFAULT_SHELL_DISPLAY_MODES`
  (`chart-shell.defaults.ts:13-14`); shell template exposes the switcher but
  delegates rendering (see §10).
- Heatmap in-template `<table>`-equivalent from `tableRows()` is the only
  built-in renderer-side list fallback verified in this packet.
- Docs contract promises "screen-reader data table in the UI phases" and a
  "list/chart consistency" gate for Phase 07 (`docs/charts.md:55-60`;
  Master Plan §12 Phase 07). FACT.

## 13. Dependencies (FACT)

- Renderers depend only on: `ThemeService` (density), `TranslateService`
  (optional — `resolveChartFallback(locale,…)` fallback keeps SSR/tests working),
  shared chart model utils, and (shell only) Card, Button, IconButton, Icon,
  Badge, DropdownMenu, Popover, SegmentedControl, Select, Option, Skeleton,
  DateRangePicker + date utils (`chart-shell.component.ts:16-63`).
- Zero runtime charting library. Runtime deps are the Angular peer set
  (`@angular/*`, `rxjs`); `country-flag-icons`/`libphonenumber-js` are unrelated
  to charts (phone-field). FACT.
- Shell → forms/date coupling (`formatSolarisDate`, `SolarisDateRangePicker`)
  is the heaviest chart dependency and the main extraction consideration
  (see artifact 07). FACT.

## 14. Extensibility (FACT vs HYPOTHESIS)

- FACT: pure geometry builders (`build*Frame`, `*AnchorPoint`, `*Path`) are
  exported from the barrel and independently testable; custom
  `valueFormat/yFormat`, `xLabels`, palette override per series (`color?`),
  `minSlicePercent`, gauge `min/max/target`, radar `max/levels`, heatmap `max`,
  shell `availableViews/Periods/DisplayModes/Actions` options.
- FACT: shell projects arbitrary canvas via `<ng-content/>`, so heatmap/radar
  (or future renderers) compose without shell edits.
- HYPOTHESIS (not verified in this packet): typed compatibility contracts for
  future P2/P3 modes (scatter, waterfall, …) do not exist yet — Master Plan §6
  lists them as roadmap candidates requiring separate approval; no new renderer
  may be assumed from the current barrel.

## 15. Preservation list (Phase 07 input)

Preserve: shell filter/view/display state machine + interval math; `hidden`-flag
legend contract; categorical palette order + warning-foreground exception;
nice-tick/domain math; `null`-gap handling; roving-tabindex keyboard model;
`role="img"` + synthesized summaries + per-mark labels; reduced-motion static
paths; SSR-safe guards; pure/tested geometry utils; triple-locale chart strings.
D-02 stays a Phase 07 semantic pending — untouched by this packet.

---

## Resumo (pt-BR)

Mapeados o Chart Shell e os 6 renderizadores (bar, line, pie, donut/gauge,
radar, heatmap, sparkline): tipos `line|bar|pie|heatmap|radar`, contratos de
dados (séries X/Y, slices, eixos + valores, linhas/colunas, pontos), períodos
`day…custom` com intervalos via date-range-picker, modos `timeline|list`,
agregações (domínio, ticks, stacked-100, agrupamento de fatias), legendas com
`hidden`, paleta categórica de 8 cores, eixos/ticks, linhas de referência
(bar/line), tooltips, responsividade (ResizeObserver em bar/line, scroll em
bar/heatmap), navegação por teclado com roving tabindex, descrições acessíveis,
animações com reduced-motion, fallback em lista (heatmap) e dependências
(zero lib externa; shell acoplado a forms/date). D-02 preservado para a Fase 07;
nenhum gráfico novo ou renderer alterado.
