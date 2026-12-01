# 01 — Component/Service Catalog Inventory (Phase 01)

> Language: English (permanent planning artifact).
> Revision: `develop` HEAD `64017dd2`.
> Method: automated extraction only — `Get-ChildItem` counts, `Select-String` greps, barrel (`packages/angular/src/index.ts`, per-component `index.ts`) reads. No full component file reads except 3 depth samples (select, table, calendar shell). No production edits, no commits.
> Strategic context: Master Plan 2.0 §§1–2 (product thesis; invariants: standalone components, signals, OnPush, `--solaris-*` tokens, triple locale, WCAG 2.2 AA target), §10 (long-term split: Core / Icons / Motion / Charts / UI packages; secondary entry points as intermediate step), §12 (Phase 01 = reproducible technical/visual baseline, no auto snapshot replacement). Recorded as D-PLAN-001 in `docs/planning/solaris-2.0/DECISIONS.md`. Experimental values in Master Plan §§3–6 treated as candidates, never contracts.
> Tags: **FACT** = measured; **OBSERVATION** = inferred from names/structure/barrels; **HYPOTHESIS** = unverified guess (avoided below unless labeled).

## 1. Totals (FACT)

| Item                                                               | Count                                                                                                            | How measured     |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ---------------- |
| Component categories under `lib/components/`                       | 9 (`actions`, `data-display`, `feedback`, `forms`, `icon`, `interaction`, `navigation`, `overlay`, `scheduling`) | dir listing      |
| Public component units (excl. `icon/` infra folders)               | 63 + icon component + 2 carousel sub-units (see §3)                                                              | dir listing      |
| `*.component.ts` files                                             | 116                                                                                                              | recursive glob   |
| `*.directive.ts` files                                             | 46                                                                                                               | recursive glob   |
| `*.spec.ts` under `lib/components/`                                | 346                                                                                                              | recursive glob   |
| `*.md` docs under `lib/components/`                                | 81                                                                                                               | recursive glob   |
| `*.stories.ts` under `lib/`                                        | 95                                                                                                               | recursive glob   |
| SSR/hydration specs (`*hydration*`, `*.ssr.spec.ts`)               | 29                                                                                                               | recursive glob   |
| Adversarial specs                                                  | 3                                                                                                                | recursive glob   |
| Signal API usages (`= input/= output/= model`)                     | 2079 matches                                                                                                     | grep `*.ts`      |
| Legacy `@Input`/`@Output` usages                                   | 0                                                                                                                | grep `*.ts`      |
| Files referencing `ControlValueAccessor`/`NG_VALUE_ACCESSOR`       | 33 (production + testing)                                                                                        | grep `*.ts`      |
| `pt-BR.json` / `en-US.json` / `es-419.json` files under components | 36 / 36 / 36                                                                                                     | recursive glob   |
| Harness implementations (`*.harness.ts`)                           | 9                                                                                                                | recursive glob   |
| Harness specs (`*.harness.spec.ts`)                                | 4                                                                                                                | recursive glob   |
| Generated icons in `SOLARIS_ICONS_METADATA`                        | 226                                                                                                              | line-match count |
| Public barrel `packages/angular/src/index.ts`                      | 1823 lines, re-exports all units below                                                                           | file read        |

## 2. `data-*` variant/state attributes (FACT — grep match counts, `.ts` + `.html`)

| Attribute         | Matches | Attribute                             | Matches |
| ----------------- | ------- | ------------------------------------- | ------- |
| `data-density`    | 301     | `data-orientation`                    | 46      |
| `data-size`       | 275     | `data-status`                         | 25      |
| `data-color`      | 190     | `data-placement`                      | 20      |
| `data-appearance` | 176     | `data-shape`                          | 17      |
| `data-radius`     | 129     | `data-state`                          | 6       |
| `data-variant`    | 75      | others (`severity`, `group`, `sheet`) | ≤2 each |

OBSERVATION: `density/size/color/appearance/radius` are the dominant variant axes, consistent with the model `*Types` (e.g. `SolarisButtonSize`, `SolarisSelectDensity`) exported per component.

## 3. Category tables

Columns: `tests` = spec-file count (FACT); `doc` = md-file count (FACT); `i18n` = triple-locale dir at top level (FACT); `CVA` = ControlValueAccessor wiring (FACT from grep, test-only hits flagged); `harness` (FACT). Responsibility/API columns are OBSERVATION from barrel exports and names unless marked FACT.

### 3.1 `actions/` — command triggers

| Unit           | Responsibility                         | Key public exports                                                                                     | Variants / states                                        | Forms | tests/doc/i18n/harness |
| -------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ----- | ---------------------- |
| `button`       | Button directive + icon slot           | `SolarisButtonDirective`, `SolarisButtonIconDirective`, 7 model types                                  | size/appearance/color/radius/density/shape/icon-position | n/a   | 11 / 1 / yes / —       |
| `button-group` | Groups buttons with orientation        | `SolarisButtonGroupComponent`, 3 types                                                                 | orientation/size/density                                 | n/a   | 1 / 1 / no / —         |
| `icon-button`  | Icon-only button + menu toggle + badge | `SolarisIconButtonDirective`, `SolarisIconButtonBadgeDirective`, `SolarisMenuToggleDirective`, 6 types | size/appearance/color/radius/density/shape               | n/a   | 5 / 1 / yes / —        |

### 3.2 `data-display/` — read-only presentation

| Unit            | Responsibility                                                               | Key public exports                                            | Variants / states                                                 | tests/doc/i18n/harness |
| --------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------- |
| `avatar`        | Profile/group-badge avatars + presence service                               | 2 components, `SolarisAvatarPresenceService`, 8 types         | size/status/radius/text-size                                      | 6 / 1 / yes / —        |
| `badge`         | Status/count badge + icon slot                                               | `SolarisBadgeComponent`, `SolarisBadgeIconDirective`, 7 types | appearance/color/size/radius/variant/density/placement            | 2 / 1 / no / —         |
| `card`          | Composable card with 7 slot directives                                       | `SolarisCardComponent` + 7 directives, 6 types                | appearance/radius/padding/density/glass/media-position            | 8 / 1 / no / —         |
| `charts`        | Chart shell + 7 renderers (bar, line, pie, radar, heatmap, sparkline, shell) | `SolarisCharts*` per renderer + types                         | INVESTIGATE-6                                                     | 23 / 8 / yes / —       |
| `code-block`    | Highlighted code w/ pluggable highlighter                                    | `SolarisCodeBlockComponent`, Shiki provider, tokens, 14 types | appearance/language/layout/size/variant/density/radius            | 2 / 1 / no / —         |
| `divider`       | Separator line                                                               | `SolarisDividerComponent`, 7 types                            | orientation/appearance/variant/spacing/inset/length/text-position | 1 / 1 / no / —         |
| `divider-stack` | Stacked dividers                                                             | `SolarisDividerStackComponent`, 2 types                       | spacing/inset                                                     | 1 / 1 / no / —         |
| `gradebook`     | Gradebook grid                                                               | barrel + translation                                          | INVESTIGATE (structure not sampled)                               | 4 / 1 / yes / —        |
| `preview-code`  | Live preview + code                                                          | `SolarisPreviewCodeComponent`, defaults + tokens              | align/appearance/size/padding/tab                                 | 1 / 1 / no / —         |
| `record-grid`   | Record grid                                                                  | barrel + translation                                          | INVESTIGATE (structure not sampled)                               | 4 / 1 / yes / harness  |
| `table`         | Generic data table (see §4 depth)                                            | component + cell directive + state utils, harness             | appearance/radius/striped/layout/responsive/density/cell-padding  | 5 / 1 / yes / harness  |
| `table-filter`  | Toolbar, column manager, filter state                                        | 2 components + 2 slot directives + 19 filter-state fns        | filter operators/export displays                                  | 7 / 1 / yes / —        |

### 3.3 `feedback/` — system status messaging

| Unit           | Responsibility                              | Key public exports                                           | Variants                                    | tests/doc/i18n |
| -------------- | ------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------- | -------------- |
| `alert`        | Alert banner + slots                        | 2 components + 2 directives, 6 types                         | variant/appearance/radius/size/density/live | 4 / 1 / yes    |
| `announcement` | Dismissible announcement (persisted)        | component + 2 directives + storage fns, 6 types              | align/size/density/variant/appearance/live  | 2 / 1 / yes    |
| `loading-text` | Loading shimmer text                        | component, 4 types                                           | size/density/color/speed                    | 1 / 1 / yes    |
| `progress`     | Progress indicator                          | component, 4 types                                           | size/density/color/status                   | 1 / 1 / yes    |
| `skeleton`     | Content placeholder                         | component, 5 types                                           | variant/animation/size/radius/density       | 1 / 1 / no     |
| `spinner`      | Spinner + loading-zone directive            | component + directive, 6 types                               | variant/size/density/color/speed/easing     | 2 / 1 / yes    |
| `toast`        | Toast system (container + service + config) | 2 components, `SolarisToastService`, config tokens, 16 types | appearance/position/size/density/variant    | 6 / 1 / yes    |

### 3.4 `forms/` — inputs with CVA integration (25 units, largest category)

CVA FACT: production CVA wiring found in `checkbox, checkbox-group, date-picker, date-range-picker, email-field, file-upload, multi-select, otp-input, password-field, phone-field, radio, radio-group, range-slider, rich-text-editor, select, selection-card, slider, switch, switch-group, segmented-control`. `option` CVA hit is test-only. `input`, `textarea`, `form-field`, `date` have no CVA-token match → INVESTIGATE-2.

| Unit                                                                                | Responsibility                                      | tests/doc/i18n                | Notes (OBSERVATION unless FACT)                                             |
| ----------------------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------- |
| `checkbox` / `checkbox-group` / `radio` / `radio-group` / `switch` / `switch-group` | Toggle + group layouts                              | 2/2/1/1/2/2, doc yes, i18n no | CVA yes (FACT); color/size/radius/density/appearance axes                   |
| `date`                                                                              | Date value/model types shared by pickers            | 2 / 1 / no                    | `SolarisDateValue/Range/Preset` types (FACT, barrel)                        |
| `date-picker` / `date-range-picker`                                                 | Calendar-backed pickers                             | 3/2, doc yes, i18n yes        | CVA yes (FACT); appearance/density/radius/size                              |
| `email-field` / `password-field` / `phone-field`                                    | Validated text fields + validators                  | 4/7/15, doc yes, i18n yes     | CVA yes (FACT); phone-field highest spec count in forms                     |
| `file-upload`                                                                       | Upload incl. file list + image editor + XHR handler | 10 / 2 / yes                  | CVA yes (FACT); harness + spec (FACT)                                       |
| `form-field`                                                                        | Label/hint/error wrapper + 4 slot directives        | 9 / 1 / yes                   | 8 exported symbols (FACT); CVA wiring INVESTIGATE-2                         |
| `input` / `textarea`                                                                | Text directives                                     | 1/1, doc yes, i18n no         | Directive-only units (FACT); CVA INVESTIGATE-2                              |
| `multi-select` / `select`                                                           | Option-based pickers                                | 4/6, doc yes, i18n yes        | CVA yes (FACT); select depth §4                                             |
| `option` / `option-group`                                                           | Selectable option + slots                           | 2/1, doc yes, i18n no         | 5 slot directives on option (FACT)                                          |
| `otp-input`                                                                         | One-time-code input + validator                     | 5 / 1 / yes                   | CVA yes (FACT); char-type/appearance axes                                   |
| `range-slider` / `slider`                                                           | Single/dual sliders                                 | 7/7, doc yes, i18n no/yes     | CVA yes (FACT); harness + spec each (FACT)                                  |
| `rich-text-editor`                                                                  | Block editor + read-only view                       | 20 / 1 / yes                  | CVA yes (FACT); harness + spec (FACT); 15 exported types, largest forms API |
| `selection-card`                                                                    | Selectable card + 6 slot directives                 | 1 / 1 / no                    | CVA yes (FACT)                                                              |

### 3.5 `icon/` — icon rendering infra (not a consumer category)

FACT: `component/` (`SolarisIconComponent` + animated-icon component, 0 colocated specs), `model/` (types only), `testing/` (3 specs), `docs/icon.md`. Public export via root barrel (`SolarisIconComponent`, `SolarisIconName`, `SolarisIconVariant`, …). 226 generated icons (§1) with `outline/solid/duotone` variant metadata. Registry/sanitizer/serializer live in `services/icon/`.

### 3.6 `interaction/` — overlays and disclosure

| Unit                | Responsibility                                                        | tests/doc/i18n/harness           |
| ------------------- | --------------------------------------------------------------------- | -------------------------------- |
| `accordion`         | Single/multi expandable sections                                      | 1 / 1 / no / —                   |
| `carousel`          | 2 sub-units: `media-carousel`, `content-carousel` (+ slide directive) | 12 / 2 / no / 2 harnesses (FACT) |
| `collapsible`       | Collapsible panel + add-dialog                                        | 3 / 1 / yes / —                  |
| `collapsible-input` | Inline-editing collapsible                                            | 1 / 1 / yes / —                  |
| `dropdown-menu`     | Menu + trigger + item/group/label + submenu (7 exports)               | 11 / 1 / no / —                  |
| `popover`           | Popover directive + trigger + panel                                   | 5 / 1 / no / —                   |
| `tooltip`           | Tooltip directive + panel                                             | 3 / 1 / no / —                   |

### 3.7 `navigation/` — wayfinding

| Unit                | Responsibility                                    | tests/doc/i18n/harness       |
| ------------------- | ------------------------------------------------- | ---------------------------- |
| `breadcrumb`        | Breadcrumb trail                                  | 3 / 1 / yes / —              |
| `editable-tabs`     | Tabs with rename/remove/move actions              | 4 / 1 / yes / —              |
| `mega-menu`         | Mega menu (anchor/group/panel/trigger directives) | 1 / 1 / no / —               |
| `pagination`        | Pagination + harness                              | 2 / 1 / yes / harness (FACT) |
| `segmented-control` | Segmented single-select (CVA, FACT)               | 4 / 1 / no / —               |
| `stepper`           | Stepper + step + content + actions                | 6 / 1 / yes / —              |
| `tabs`              | Tabs/tab/tab-panel + token                        | 4 / 1 / no / —               |

### 3.8 `overlay/dialog/` — modal system

FACT: 13 components/directives (container, root, header, content, actions, footer, close directive, flow, step, breadcrumb, nav + nav-content directive), `SolarisDialogService` + `SolarisDialogRef`, config/data tokens, pure-function helpers (wizard actions, breadcrumb/nav resolvers), 23 specs (incl. SSR), 3 docs, triple locale. Deepest service-driven subsystem after calendar.

### 3.9 `scheduling/calendar/` — scheduling suite (largest unit)

FACT: 45 specs, 7 docs, triple locale; sub-packages `shell`, `month-view`, `week-view`, `year-view`, `schedule-view`, `event-editor`, `holidays` (built-in `pt-BR/es/en-US` data); pure model utils for recurrence, drag, ICS, search, reminders, availability, spans, Easter; shell depth in §4.

## 4. Depth samples (FACT — read, not inferred)

**Select** (`forms/select/component/select.component.ts`): ~45 signal `input()`s incl. i18n `*Key` pairs (`label/labelKey`, `hint/hintKey`, `error/errorKey`, `ariaLabel/ariaLabelKey`, …), aliased `disabled/readonly/required` inputs, `density/size/appearance/radius` + panel-sizing inputs (`panelMinWidth/MaxWidth/MaxHeight`, `triggerMinWidth`, `autoSize`, `panelMatchTriggerWidth`), `displayWith`/`compareWith` customization; 7 `output()`s (`opened/closed/cleared/openChange/searchChange/valueChange/selectionChange`); CVA via manual `onChange/onTouched` + `linkedSignal` internal value; options via `contentChildren(SolarisOptionComponent)`; standalone, OnPush per repo rule (rule-level OBSERVATION, file header not re-verified here).

**Table** (`data-display/table/component/table.component.ts`): generic `<T>`; `data`, `columns`, `headerGroups`, required `rowId`; two-way `model()`s `sort`, `selectedRowIds`; ~25 display/behavior inputs (`stripedMode`, `stickyHeader/FirstColumn/LastColumn`, `expandable/expandMode`, `mobile` card layout, `cardTitleOf/cardSubtitleOf`, `appearance/radius/density/cellPadding`, `ariaLabel/ariaLabelKey`); 5 outputs (`selectionChange/rowClick/addRowRequest/editStart/editEnd`); `table.harness.ts` present; composes with `table-filter` (separate composition specs, FACT from spec names).

**Calendar shell** (`scheduling/calendar/shell/component/shell.component.ts`): two-way `model()`s `view/focusedDate/customDays/timeZone/showWeekends/showHolidays`; required `locale` input; inputs `events/tasks/holidays/sources/visibleCalendarIds/query/timeZones`; 11 outputs (`daySelect/eventOpen/slotSelect/taskToggle/taskMove/eventCreate/eventMove/eventResize/eventSave/eventDelete/eventCancel`); `editable/editorDisabled/size/density` inputs; biggest event contract surface in the catalog.

## 5. Services, core, providers, testing, i18n (FACT — file listing + barrels)

| Area                     | Contents                                                                                                                                            |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `services/theme`         | `SolarisThemeService`, provider, tokens, `theme.scss`, model types, testing helper                                                                  |
| `services/translation`   | service, `SolarisTranslatePipe`, provider, tokens, locale/dictionary models, README, spec                                                           |
| `services/accessibility` | service, `visually-hidden` directives, provider, tokens, models, README, spec                                                                       |
| `services/icon`          | registry service, icon nodes/sanitizer/serializer, provider, tokens, 226 generated icons + metadata + built-in set, 5 specs (incl. generation test) |
| `services/export`        | CSV/JSON exporters, `SolarisExportService`, `provideSolarisExport`, tokens, triple-locale translation, 4 specs                                      |
| `providers/`             | `provideSolaris` + `SolarisSetupConfig`                                                                                                             |
| `core/utils/`            | `id` (`nextIdFor`, `resolveElementId`), `dom-measure`, `motion-close` (+ 1 spec)                                                                    |
| `testing/`               | `provideSolarisTesting`, `configureSolarisTesting`, `assertPresent`, `hydration/` dir, `solid-contrast.spec.ts`                                     |
| `i18n/`                  | `solaris-default-translations.ts` (default dictionary bundle)                                                                                       |

## 6. INVESTIGATE (insufficient evidence — bounded, for later packets)

| ID     | Item                                                                    | Why unresolved                                                                                              |
| ------ | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| INV-01 | 36 locale files vs 34 top-level component translation dirs              | Recurse count exceeds top-level mapping; nested dirs (charts sub-renderers? calendar sub-views?) not mapped |
| INV-02 | CVA/form-control wiring of `input`, `textarea`, `form-field`, `date`    | No CVA-token grep hit; likely `NgControl`-consumer pattern — needs 1 targeted read (complexity packet)      |
| INV-03 | `option/testing` CVA mention                                            | Test-only helper vs production wiring undetermined                                                          |
| INV-04 | `icon/component` has 0 colocated specs (3 live in `icon/testing`)       | Coverage attribution differs from folder contract; confirm intentional                                      |
| INV-05 | `carousel` public boundary (one unit vs two sub-units)                  | Two barrels + two harnesses; root barrel treatment not verified                                             |
| INV-06 | `charts` per-renderer export surface                                    | 7 renderer dirs seen; per-renderer public API not itemized (owned by packet P5-charts)                      |
| INV-07 | `dialog` sub-component test/doc attribution                             | 23 specs / 3 docs span 13 symbols; per-symbol mapping not done                                              |
| INV-08 | SSR/hydration per-component attribution                                 | 29 files counted, not mapped to components (owned by quality-baseline packet)                               |
| INV-09 | Rare attributes `data-state` (6), `data-severity` (2), `data-sheet` (1) | Owning components not identified                                                                            |
| INV-10 | `gradebook`, `record-grid`, `mega-menu`, `table-filter` internals       | Counted + barrel-skimmed only; no depth read (candidate for complexity packet sampling)                     |

## 7. HYPOTHESIS (none load-bearing)

- H1: per-component `docs/*.md` + `*.stories.ts` + translation triples suggest showcase/Storybook coverage is near-complete, but showcase-app mapping was not measured — verify in visual-baseline packet.

## Resumo (pt-BR)

Linha 1: Inventário do catálogo concluído na revisão develop 64017dd2, só com extração automatizada e sem alterar produção.
Linha 2: São 9 categorias e cerca de 64 unidades públicas, com 116 componentes, 46 diretivas e 5 serviços centrais.
Linha 3: API 100% em signals (2079 usos, zero @Input/@Output) e variantes via atributos data-\* (density, size e color dominam).
Linha 4: Forms tem 25 unidades com CVA; i18n triplo em 36 arquivos por idioma; 9 harnesses e 95 stories catalogados.
Linha 5: Amostras de profundidade: select (~45 inputs), table (genérica com sort/seleção) e calendar (11 outputs, 45 specs).
Linha 6: Serviços mapeados: theme, translation, accessibility, icon (226 ícones) e export, além de core, providers e testing.
Linha 7: Dez itens INVESTIGATE registrados, nenhum bloqueante; contexto estratégico do Master Plan §§1-2, 10 e 12 aplicado.
Linha 8: Valores experimentais do Master Plan (§§3-6) tratados como candidatos, nunca como contratos (D-PLAN-001).
Linha 9: Artefato salvo como 01-catalog-inventory.md para os pacotes de complexidade, dependências e classificação.
Linha 10: Sem commits e sem pnpm verify, conforme o escopo read-only da fase 01.
