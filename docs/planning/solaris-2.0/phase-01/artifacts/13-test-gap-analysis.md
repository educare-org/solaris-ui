# 13 — Test Gap Analysis (behavioral coverage, Phase 01 LACUNA)

> Status: read-only inventory. No tests were written, no thresholds were changed.
> Method: static inspection of `testing/` spec layouts (`describe`/`it` names) + `apps/showcase-e2e` specs.
> Executed: `Get-ChildItem` count of `*.spec.ts` under `packages/angular/src/lib` = **364 files** (matches repo context).
> Not executed: `pnpm verify`, `pnpm test`, `test:ssr`, coverage run. Pass/fresh-coverage statements below are
> taken from the task context (`test` + `test:ssr` PASS for angular+showcase; coverage re-run pending), not re-verified here.
> Source of required scenarios: canonical Master Plan §8 (`SOLARIS_MASTER_PLAN.md` lines 105–109), located outside the repo.

## 1. Scenario-class legend

Columns: V/E = value + events · Foc = focus management · Kb = keyboard · Ov = overlay/DOM state ·
Tr = transitions/animation + cleanup · Fc = form contracts (CVA/reset/disabled) · i18n = triple-locale behavior ·
SSR = SSR/hydration · Adv = adversarial / rapid / interrupted input.

- ✅ covered · ◐ partial (exists but narrow) · ❌ missing

## 2. Gap matrix

| Area                                                   | V/E | Foc | Kb  | Ov  | Tr  | Fc  | i18n | SSR | Adv | Nearest existing evidence                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------ | --- | --- | --- | --- | --- | --- | ---- | --- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| select                                                 | ✅  | ✅  | ✅  | ◐   | ◐   | ✅  | ◐    | ✅  | ✅  | `forms/select/testing/select.adversarial.spec.ts:48–295` (rapid toggles, Escape-during-search, reset, duplicates, destroy-while-open, writeValue-while-open); `select.component.spec.ts:873–1300` (keyboard), `:1301–1367` (popover open/close events), `:1760–1871` (focus/validity, focus-restore incl. external-focus guard)                                                                                      |
| table                                                  | ✅  | ❌  | ❌  | n/a | ◐   | n/a | ◐    | ❌  | ◐   | `table/testing/table.component.spec.ts:78–124` (sort + `aria-sort` + live announcement), `:629+` (rowClick), `:1141–1190` (editable cell + Escape), `:1724` (reduced-motion honor); `table-state.spec.ts` (pure sort/filter/paginate); no table `.ssr.spec` found                                                                                                                                                    |
| calendar-shell + views                                 | ✅  | ◐   | ✅  | ◐   | ◐   | n/a | ◐    | ❌  | ◐   | `scheduling/calendar/shell/testing/shell.component.spec.ts:191–597` (views, responsive fallback, matchMedia), `:974–1222` (shortcuts 1-5/T/N/`[`/`]`, dialog guards), `:598–973` (editor dialog wiring); `week-view-drag.spec.ts`, `month-view-drag.spec.ts`; no calendar `.ssr.spec` found                                                                                                                          |
| chart-shell                                            | ✅  | ❌  | ◐   | n/a | ◐   | n/a | ◐    | ❌  | ◐   | `chart-shell/testing/chart-shell.component.spec.ts:40–863` (legend, views, periods, range-picker incl. keyboard open `:835`), `chart-shell.adversarial.spec.ts:36–145` (all-hidden series, live region, loading>error priority); no chart `.ssr.spec` found                                                                                                                                                          |
| chart renderers (bar/line/pie/radar/heatmap/sparkline) | ✅  | ❌  | ◐   | n/a | ❌  | n/a | ◐    | ❌  | ◐   | `pie-chart/testing/pie-chart-navigation.spec.ts` (keyboard nav — only renderer with one); per-renderer `*.component.spec.ts` + `*.utils.spec.ts` + `-branches.spec.ts`; `.ssr.spec` not found for any renderer                                                                                                                                                                                                       |
| rich-text-editor                                       | ✅  | ◐   | ✅  | ◐   | ✅  | ◐   | ◐    | ✅  | ✅  | `rich-text-editor.component.spec.ts` (shortcuts `:1315–1443`, undo/redo coalescing, Tab/Enter in tables/code, figure flows); `:1596–1655` (format-switch animation + both reduced-motion guards); `rich-text-toolbar-flows.spec.ts`; `rich-text-editor.view.spec.ts:50` (XSS strip); `rich-text-editor.hydration.ssr.spec.ts:32–73`, `rich-text-editor.ssr.spec.ts`                                                  |
| forms: input                                           | ✅  | ❌  | ❌  | n/a | ❌  | ◐   | ❌   | ❌  | ❌  | `forms/input/testing/input.directive.spec.ts:16–736` (variant matrix, native attrs, form-field delegation, reactive forms value/disabled); keyboard/focus/reset/SSR/adversarial not observed                                                                                                                                                                                                                         |
| forms: checkbox (+group)                               | ✅  | ❌  | ❌  | n/a | ❌  | ✅  | ❌   | ◐   | ❌  | `forms/checkbox/testing/checkbox.component.spec.ts:155–365` (interaction, outputs, CVA, blur→touched `:335`), `:474–521` (reactive forms); `selection-controls.hydration.ssr.spec.ts`; no keyboard/focus/reset/rapid-toggle specs observed                                                                                                                                                                           |
| forms: switch (+group)                                 | ✅  | ❌  | ❌  | n/a | ❌  | ◐   | ❌   | ❌  | ❌  | `forms/switch/testing/switch.component.spec.ts` + `switch-branches.spec.ts` (same shape as checkbox assumed — sampled names only); no keyboard/focus/SSR/adversarial specs observed                                                                                                                                                                                                                                  |
| dialog/overlay                                         | ✅  | ✅  | ◐   | ✅  | ◐   | n/a | ◐    | ❌  | ◐   | `overlay/dialog/service/testing/dialog.service.spec.ts:149–346` (overlay cleanup, focus restore + opt-out, stacking, aria-hidden below topmost, Escape-closes-topmost-only, `data-closing` exit `:346`); `container/testing/dialog-container.component.spec.ts:462–526` (autoFocus variants); container template uses `cdkTrapFocus`; e2e `showcase-e2e/src/dialog.spec.ts:15–60` (open/close/Escape/variants + axe) |
| popover/tooltip (select overlay infra)                 | ◐   | ❌  | ❌  | ◐   | ❌  | n/a | ❌   | ❌  | ❌  | `interaction/popover/testing/popover-panel.component.spec.ts`, `popover-size.spec.ts`, `interaction/tooltip/testing/tooltip-panel.component.spec.ts` exist but were not deep-sampled; select-side wiring at `select.component.spec.ts:2624+` (popover open/close wiring)                                                                                                                                             |

Notes:

- i18n column = behavioral locale switching. Select specs inject only `en-US` translations
  (e.g. `select.component.spec.ts:125`, `select-branches.spec.ts:40`); `text fallbacks` blocks
  (`select.component.spec.ts:1493–1650`) cover key/direct-text resolution, not runtime locale change.
  Same single-locale pattern observed in chart-shell (`fallback strings` `:542`) and calendar-shell
  (`falls back to locale strings without the translate service` `shell.component.spec.ts:561`).
  No `pt-BR`/`es-419` behavioral spec observed in the sampled files.
- SSR column = `.ssr.spec` / `.hydration.ssr.spec` presence. Select ✅, RTE ✅. None found for
  table, calendar, charts, dialog, input, switch in the sampled globs.
- Environment Switcher (viewport/locale/theme/zoom/reduced-motion): isolated hits only —
  select 320px regression (`select.component.spec.ts:2266`), calendar narrow-viewport fallback
  (`shell.component.spec.ts:357,524`), table reduced-motion (`table.component.spec.ts:1724`),
  RTE reduced-motion (`rich-text-editor.component.spec.ts:1634–1655`). No theme/zoom change specs observed anywhere sampled.

## 3. Master Plan §8 Select scenarios — cross-check

| §8 scenario                                           | Verdict | Evidence                                                                                                                                                                                                                              |
| ----------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| rapid toggles                                         | ✅      | `select.adversarial.spec.ts:48–88`                                                                                                                                                                                                    |
| Escape during animation / click-outside mid-animation | ❌      | Escape-covered at rest (`select.component.spec.ts:1092,1158,1286`, focus-restore `:1830`); no mid-animation/interruption case; popover integration asserts open/close events only (`:1301–1367`); no click-outside test name observed |
| changing options/value/disabled while open            | ◐       | writeValue-while-open ✅ (`select.adversarial.spec.ts:284`); options-swap or disable-while-open not observed                                                                                                                          |
| form reset                                            | ✅      | `select.adversarial.spec.ts:127–175` (control reset, `writeValue(undefined)`)                                                                                                                                                         |
| duplicate data                                        | ✅      | `:229–257`                                                                                                                                                                                                                            |
| empty/extreme data                                    | ◐       | duplicates ✅; empty-options and large-list/empty-search extremes not observed as dedicated cases (`showNoResults` logic exists `:936–948` but is logic-level)                                                                        |
| keyboard/focus                                        | ✅      | `:873–1300`, `:1760–1871`                                                                                                                                                                                                             |
| nesting in Dialog                                     | ❌      | no select-in-dialog spec observed                                                                                                                                                                                                     |
| viewport/locale/theme/zoom/reduced-motion changes     | ◐       | 320px regression (`:2266`) and intrinsic-width utils only; locale/theme/zoom/reduced-motion change behavior not observed                                                                                                              |
| destroy while open + cleanup                          | ✅      | `select.adversarial.spec.ts:258–283` + overlay cleanup (`select.component.spec.ts:703–727`) + DOM-leakage (`:728–767`)                                                                                                                |

## 4. Persona cross-check (§8)

- Explorer (happy paths): ✅ everywhere sampled.
- Keyboard: ✅ select, RTE, calendar-shell shortcuts; ◐ dialog (autoFocus covered, Tab-trap cycling not observed); ❌ table (no grid keyboard model), input/checkbox/switch (native delegation, no explicit specs).
- Impatient (rapid/interrupted): ✅ select rapid toggles; ❌ elsewhere (no rapid-toggle/interruption specs observed for table, calendar drag, dialog, RTE).
- Unpredictable (option/data churn while open): ◐ select (writeValue only); ❌ table/calendar/charts/dialog equivalents not observed.
- Environment Switcher: ◐ isolated viewport/reduced-motion hits (see §2 note); ❌ systematic locale/theme/zoom coverage.
- Power User (shortcuts, dense flows): ✅ calendar shortcuts, RTE shortcuts/history; ✅ select keyboard; ❌ table.
- Hostile input: ✅ select (XSS escaping `:423–502`, regex-safe search `:503–588`), RTE (sanitizer `view.spec.ts:50–93`, maxLength, alt/size validation); ◐ chart-shell adversarial; ❌ table (formula/HTML-in-cells?), calendar (extreme recurrences partially via `recurrence-edge.spec.ts` — logic-level only), dialog (oversized content?), input (extreme lengths).

## 5. Top-10 gaps by risk (no tests written; each names a recommended phase)

1. **Table has no keyboard model coverage** (arrow navigation, Enter/Space selection, roving tabindex, sort-button keyboard parity beyond click). Risk: grid keyboard access is load-bearing a11y. → Phase 06 (component pilots include Table) + §8 Keyboard persona.
2. **Dialog Tab-trap cycling + Escape/click-outside mid-animation untested.** autoFocus ✅, topmost-Escape ✅, `data-closing` ✅, but no Tab-wrap or interruption cases observed. Risk: focus escape from modal. → Phase 06 (Dialog pilot).
3. **Select-in-Dialog nesting untested** (focus steal/restore across two overlay layers; §8 explicitly requires it). Risk: flagship compositional regression. → Phase 06 (Select + Dialog pilots).
4. **Options/disabled change while select panel open** (only writeValue covered). Risk: stale active-descendant, selection of disabled options. → Phase 06.
5. **No SSR/hydration specs for table, calendar, charts, dialog** (select + RTE have them). Risk: hydration mismatch in data-dense views. → Phase 01 baseline follow-up or Phase 09 (distribution/SSR verification).
6. **Locale/theme/zoom change behavior untested** across all sampled areas (single-`en-US` injection only). Risk: Master Plan §8 + i18n-standard triple-locale contract is build-time, not behavior-time. → Phase 08 (catalog refinement) with Environment Switcher persona.
7. **Calendar rapid/interrupted drag + timezone/locale switches.** Drag specs exist (`week-view-drag`, `month-view-drag`) but no rapid-interruption or proposal-invalidation races observed; timezone dialog spec exists, behavior-switch coverage thin. Risk: silent wrong-slot creation. → Phase 08 (reference: calendar).
8. **Chart renderers: keyboard + SSR + reduced-motion.** Only pie has navigation specs; no renderer `.ssr.spec` found; reduced-motion coverage isolated. Risk: canvas content unreachable/animated for motion-sensitive users. → Phase 07 (charts).
9. **Input/switch adversarial + focus/blur contracts** (extreme lengths, rapid toggles, focus/blur event order, form reset). Checkbox has CVA ✅ but siblings are variant-matrix-only. Risk: form integrity at scale. → Phase 08 (forms reference batch).
10. **Popover/tooltip overlay behavior** (click-outside, Escape, focus return) sampled only via select-side wiring; dedicated panel specs not deep-sampled here. Risk: every dropdown overlay inherits the gap. → Phase 06 (overlay-adjacent) — confirm with a dedicated popover/tooltip sample before scoping.

## 6. What was and was not done (truthfulness record)

- Done: read-only static sampling of the spec files listed as evidence; spec-file count via filesystem (364); Master Plan §8 extracted from the canonical out-of-repo document (§8 lines 105–109; pointer file `docs/planning/solaris-2.0/MASTER_PLAN.md` links it).
- Not done: no `pnpm` command was executed in this phase (no verify/test/coverage); no file besides this artifact was written; popover/tooltip panel specs and switch specs were listed, not deep-read; e2e specs beyond `select.spec.ts` (2 tests: open-select + keyboard) and `dialog.spec.ts` (open/close/Escape/variants + axe) were listed by filename only.
- Uncertainty: absence claims (❌) mean "no matching `describe`/`it` name observed in sampled files", not proof of nonexistence repo-wide; grep/listing was scoped to the areas in §2.

## Resumo (pt-BR)

1. Amostragem foi só leitura; nenhum teste foi escrito nem executado nesta fase.
2. Select e rich-text-editor têm a cobertura comportamental mais forte do escopo.
3. Table não tem modelo de teclado nem spec de SSR/hidratação observados.
4. Calendar e charts têm boa lógica, mas faltam SSR, interrupção e troca de ambiente.
5. Input/switch/checkbox cobrem variantes e forms, sem teclado, foco ou adversarial.
6. Dialog cobre foco e Escape, mas sem ciclo de Tab nem animação interrompida.
7. Select aninhado em Dialog não foi observado em nenhum spec.
8. Troca de locale/tema/zoom não tem cobertura comportamental na amostra.
9. Entrada hostil está forte em select/RTE e fraca em table/calendar/dialog.
10. Top-10 prioriza Table-teclado, Dialog-trap, nesting, SSR e personas do §8.
