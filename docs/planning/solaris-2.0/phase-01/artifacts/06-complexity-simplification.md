# 06 — Complexity & Simplification (Phase 01, read-only)

> Language: English (permanent planning artifact).
> Lens: Solaris simplification skill (Ponytail-adapted): question existence,
> prefer existing Solaris solutions, smallest complete implementation, preserve
> contracts (a11y, SSR, i18n, behavior, tests). No production edits, no commits.
> SonarQube: NOT RUN (IDE-only per Phase Spec §10; no accessible results).
> Severity guide: S = simplification value, R = regression risk (Low/Med/High).

## 1. Method and scope (FACT)

- Read: chart-shell component (594 lines) + template, all six renderer
  components, shared model utils (`chart-scale`, `chart-palette`,
  `chart-line`, `chart-shell.utils/defaults`), per-renderer types, barrel
  `charts/index.ts`, shell template, EN chart strings, `ng-package.json`,
  `provide-solaris.ts`, package manifests, Master Plan §§6–7/10–12.
- Not measured in this packet: bundle composition, coverage distribution,
  benchmarks, full-repo duplication scan, SonarQube. Those belong to
  artifact 08 / Phase 02+.

## 2. Opportunities (each: file:line, problem, evidence, rationale, proposal, impact, risk, phase)

### C-01 — Duplicated `summary`/`tooltip`/`frame`/`focusMarks` synthesis across 6 renderers

- Files: `bar-chart/component/bar-chart.component.ts:213-305,428-474`;
  `line-chart/component/line-chart.component.ts:210-265,309-342`;
  `pie-chart/component/pie-chart.component.ts:145-180,284-370`;
  `radar/component/radar.component.ts:123-269`;
  `heatmap/component/heatmap.component.ts:79-145`;
  `sparkline/component/sparkline.component.ts:67-105`.
- Problem: cross-component duplication — every renderer re-implements
  `effectiveDensity`, `frame`, `resolvedValueFormat`, `summary`,
  `focusMarks`, `tooltip` computeds with near-identical shape.
- Evidence: grep for the six computed names returns 30 matches spread
  uniformly across all six components (§1 query in packet notes).
- Rationale (DRY with discernment): the per-mark geometry differs, but the
  _synthesis pattern_ (visible-series → parts → join; hovered ?? focused →
  clamped anchor) is shared. A shared helper for summary/tooltip-anchor math
  would shrink each component without touching geometry.
- Proposal: extract pure helpers (e.g. `summarizeVisibleSeries()`,
  `clampAnchorPercent()`) into `charts/model/`; keep geometry per renderer.
- Impact S-Med: −100–200 lines duplicated logic, single fix point for
  formatting bugs. Risk R-Low (pure functions, covered by existing specs).
  Phase: 07 (Charts) alongside list/chart consistency work.

### C-02 — Per-renderer `translate()` private method ×7

- Files: shell `:589-593`; bar `:762-766`; line `:1159-1163`; pie `:576-580`;
  radar `:479-483`; heatmap `:324-328` — identical bodies
  (service ?? `resolveChartFallback(locale,…)`).
- Problem: duplicated state-free logic; the optional-service + fallback
  pattern is re-declared in every chart component.
- Evidence: six verbatim-identical 5-line methods (read in this packet).
- Rationale: smallest complete implementation = one shared helper.
- Proposal: `resolveChartText(service, locale, key, params)` in
  `model/strings/chart-strings.ts`; components call it directly.
- Impact S-Low/Med, Risk R-Low. Phase: 07.

### C-03 — `effectiveDensity` computed ×6 + shell

- Files: shell `:242-244`; bar `:184-186`; line `:202-204`; pie `:124-126`;
  radar `:115-117`; heatmap `:75-77`; sparkline `:70-72`
  (`density() ?? theme/default`).
- Problem: redundant wrapper — same one-liner in seven components.
- Evidence: grep hits listed above; sparkline even diverges
  (`?? 'normal'` instead of theme service — inconsistent fallback).
- Rationale: single source for the density contract; also fixes the
  sparkline inconsistency.
- Proposal: shared `resolveEffectiveDensity(input, themeService)` helper or a
  tiny base directive; normalize sparkline to theme fallback (needs
  design sign-off → PROPOSED, not decided).
- Impact S-Low, Risk R-Low/Med (visual snapshot churn possible). Phase: 07.

### C-04 — Chart-shell god-component (594-line component, ~20 computeds, 10+ responsibilities)

- File: `chart-shell/component/chart-shell.component.ts:1-594`.
- Problem: mixed-responsibility function cluster — header/hero chrome,
  view/period/display state machines, auto-custom period insertion
  (`:320-324`), interval-picker orchestration with timer (`:519-541`),
  legend, actions menu, loading/error/empty branches, trend badge, i18n
  resolution, screen-reader announcements — in one class.
- Evidence: 15+ `computed()` + `effect()` (interval sync `:225-231`) +
  `setTimeout`/`ResizeObserver`-adjacent timer state; template 259 lines
  across 6 regions.
- Rationale: splitting is tempting but the shell is the _composition root_
  users interact with; fragmentation for its own sake is forbidden
  (Phase Spec §10). Any split must follow behavior seams (e.g. interval
  logic → dedicated harness), not line counts.
- Proposal: INVESTIGATE in Phase 07 — extract interval/period coordination
  (pure `chart-shell.utils.ts` already exists; move the _stateful_
  orchestration next) only with behavioral tests pinning current UX.
- Impact S-Med, Risk R-Med/High (event-order regressions). Phase: 07, after
  shell behavioral spec is pinned.

### C-05 — Line-chart transition machine (~400 lines of WAAPI/rAF orchestration)

- File: `line-chart/component/line-chart.component.ts:351-1049`
  (`handleDataRequest`, `runTransitionLoop`, `drainPendingRequests`,
  `doExit/doRescale/doEnter`, `runPenDot`, `easeDrawIn`, frame/dot/axis
  visibility helpers).
- Problem: costly render path + maintenance load — imperative animation
  loop with generation counters, timer/frame/animation registries, direct DOM
  queries (`querySelector` ×10+), bespoke cubic-bezier solver.
- Evidence: ~700 of 1164 component lines are transition machinery; three
  registries (`transitionTimers/Frames/Animations`) + manual cleanup.
- Rationale: this is _essential_ complexity until proven otherwise — exit/
  rescale/enter choreography + pen-dot + reduced-motion static path deliver
  the Phase 07 "fluid intelligence" bar. Do NOT simplify by deleting phases.
- Proposal: PRESERVE behavior; Phase 07 may (a) extract a reusable
  transition-runner for bar/pie/radar enter animations, (b) add
  interruption/cleanup adversarial tests first. Any change needs motion-lab
  comparison (Phase 04).
- Impact S-High if unified, Risk R-High. Phase: 04 (lab) → 07 (adopt).

### C-06 — Pie `functions/` vs `model/` split

- Files: `pie-chart/functions/pie-chart.utils.ts:1-11` (`nextId…`, `clampPercent`)
  vs `pie-chart/model/chart-pie.utils.ts` (frame/geometry builders).
- Problem: speculative-looking folder split — two tiny helpers live outside
  the model folder that holds all sibling logic.
- Evidence: 11-line file; `functions/` holds no other chart logic observed.
- Rationale: folder contract reserves `functions/` for pure logic, `model/`
  for data — both files are pure; consolidation is cosmetic.
- Proposal: merge into `model/chart-pie.utils.ts` (or document the split) —
  cosmetic, lowest priority. Impact S-Trivial, Risk R-Low. Phase: 07 or never.

### C-07 — Redundant `Intl.NumberFormat` construction per computed evaluation

- Files: bar `:246-253`; line `:221-228`; pie `:264-271`; radar `:214-221`;
  heatmap `:99-106` — each `resolvedValueFormat` builds a new formatter when
  no custom `valueFormat` is passed.
- Problem: avoidable per-evaluation cost (formatters are expensive to
  construct; computeds re-run on locale/dependency change and template reads
  call `formatBarValue/formatTick` per tick/label).
- Evidence: five near-identical computed bodies constructing
  `new Intl.NumberFormat` inline.
- Rationale: memoize per (locale, options) — smallest complete fix.
- Proposal: tiny formatter cache in `charts/model/` (Map keyed by locale) or
  `computed` memo is already per-locale — verify with benchmark before
  claiming a win (part of artifact 08 follow-up).
- Impact S-Low (perf, not lines), Risk R-Low. Phase: 07 with benchmark.

### C-08 — Shell `effect()` syncing interval picker + `setTimeout(0)` popover open

- Files: `chart-shell.component.ts:224-231` (effect writes picker value);
  `:532-541` (`openIntervalPicker` defers `popover.open()` by 0ms).
- Problem: needless signal/effect + timer-based coupling — classic
  write-then-open race workaround.
- Evidence: constructor effect + `intervalOpenTimer` field with clear in
  `ngOnDestroy`.
- Rationale: effects that write other components' inputs are fragile;
  but the pattern may be load-bearing for the date-picker contract.
- Proposal: INVESTIGATE — replace with explicit sync call at the two
  mutation sites if picker supports it; needs popover timing test.
  Do not touch in Phase 01. Impact S-Low, Risk R-Med. Phase: 07.

### C-09 — Tooltip clamping magic numbers per renderer

- Files: bar `:464` (`Math.min(76, Math.max(24, …))`); line `:331` (same);
  pie `clampPercent` 14–86 (`functions/pie-chart.utils.ts:8-11`); radar/heatmap
  `clampRadarPercent/clampHeatmapPercent`.
- Problem: duplicated numeric policy with three different ranges and no named
  rationale — speculative-generalization risk if "unified" carelessly.
- Evidence: three clamp helpers + two inline clamps doing the same job.
- Rationale: unify behind one documented `clampTooltipPercent` only after
  visual verification (tooltip overflow differs per geometry).
- Proposal: Phase 07 visual check, then unify. Impact S-Trivial, Risk R-Med
  (visual). Phase: 07.

### C-10 — Shell imports 12+ UI components (coupling, not duplication)

- File: `chart-shell.component.ts:16-63` (+ `date-range-picker`, date utils).
- Problem: avoidable-dependency candidate — shell cannot be installed without
  card/button/icon/badge/menu/popover/segmented/select/skeleton + forms/date.
- Evidence: import block read verbatim; see artifact 07 §4.
- Rationale: this is composition, not speculative abstraction — the shell _is_
  a composed control. Simplification here means package boundaries (Phase 09),
  not deleting imports.
- Proposal: no code change; resolve via package/entry-point design (07 §9).
  Phase: 09.

## 3. Dead code (evidence-gated — none claimed)

- No dead code is asserted. Candidates noticed but NOT verified with
  coverage/call-graph proof, hence NOT listed as dead: `hideSeriesForAbort()`
  (line-chart `:1020-1024`, no call sites found in the read slice),
  `morphPhaseMs`/`previousLayoutState` interplay (bar `:109-110`),
  `transitionTimers` (line `:152`, always empty on release path).
  Required proof (unused-export scan + coverage) is deferred; inventing a
  dead-code finding without it would violate the evidence rule.

## 4. Redundant SCSS (observations, not edits)

- Each renderer ships `overflow` + reduced-motion rules per file
  (bar `:48,341-365`; heatmap `:52,245-264`; pie `:285`; radar `:128,275`).
  Pattern repetition is real but token-driven and behavior-scoped; shared
  mixins already exist for breakpoints — unifying chart overflow guards is
  cosmetic. No action proposed for Phase 01. Print rules (`docs/charts.md`)
  are intentional per-renderer contracts — PRESERVE.

## 5. Complexity that must be PRESERVED

| Item                                                          | Why                                                         |
| ------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------- |
| Line exit/rescale/enter machine (C-05)                        | Motion quality + interruption semantics; Phase 04 lab input |
| Shell state machine (period/view/display/interval)            | Master Plan §6 preservation list; behavioral contract       |
| `hidden`-flag legend contract + `visibleChartSeries`          | Public behavior across shell + renderers                    |
| Palette order + warning-foreground exception                  | Contrast-audited (docs/charts.md:43-48)                     |
| Domain/tick/stacked-100/slice-grouping math                   | Data-correctness core, heavily tested                       |
| Roving-tabindex keyboard model ×5 renderers                   | A11y contract, spec-pinned                                  |
| `role="img"` summaries + per-mark labels + live announcements | A11y contract, triple-locale                                |
| Reduced-motion static paths + SSR guards everywhere           | Non-negotiable platform contracts                           |
| Pure geometry utils + triple-locale strings                   | Testability + i18n contracts                                |
| Pie `seriesToPieSlices` dual-input (series                    | slices)                                                     | Public API flexibility |

## 6. Quantitative notes (FACT, read-only)

- Shell component: 594 lines TS + 259 lines HTML (largest chart file).
- Line component: 1164 lines TS (largest; ~60% transition machinery).
- Bar component: 767 lines TS. Pie: 581. Radar: 484. Heatmap: 329. Sparkline: 105.
- Barrel `charts/index.ts`: 243 lines, 7 components + full model re-export.
- Coverage/distribution/bundle/duplication percentages: NOT measured in this
  packet — artifact 08 owns them. SonarQube: NOT RUN.

---

## Resumo (pt-BR)

Dez oportunidades registradas com arquivo:linha, evidência e fase (07/09):
duplicação de `summary/tooltip/frame`, `translate()` ×7, `effectiveDensity` ×7
(com divergência no sparkline), shell de 594 linhas, máquina de transição do
line (~400 linhas, complexidade essencial — preservar), split `functions/` vs
`model/` no pie, `Intl.NumberFormat` por avaliação, `effect()` + timer do
interval picker, clamps de tooltip divergentes e acoplamento do shell (via
pacotes, não via corte). Nenhum código morto afirmado sem prova; SCSS
repetido é cosmético. Complexidade essencial listada para preservação.
SonarQube: NOT RUN.
