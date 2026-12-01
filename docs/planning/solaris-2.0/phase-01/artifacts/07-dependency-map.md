# 07 — Dependency & Package Map (Phase 01, read-only)

> Language: English (permanent planning artifact).
> Scope: logical dependencies at HEAD `64017dd2`. No extraction, no npm renames,
> no public-import changes. Master Plan §10 (Core/Icons/Motion/Charts/UI) is the
> target picture; boundaries below are observed, not created.

## 1. Monorepo shape (FACT)

- Single publishable package: `packages/angular` (`ng-package.json:1-16`,
  single `entryFile: src/index.ts`, single FESM output). No secondary entry
  points exist today — `exports` exposes only `./styles` and `./styles/*`
  (`packages/angular/package.json:39-47`). Published name is
  `@educarehq/solaris-ui` (`packages/angular/package.json:2`) while the
  workspace root is `@solaris-ui/angular` (`package.json:2`) — rename risk
  logged in §8.
- Consumers: `apps/showcase` (+ `showcase-e2e`), Storybook, schematics
  (`ng-add`/`init`). Runtime deps: Angular peer set + `rxjs`; bundled
  `dependencies`: only `country-flag-icons`, `libphonenumber-js`
  (`packages/angular/package.json:21-30,49-52`) — both phone-field-specific,
  i.e. avoidable for most consumers.
- `provideSolaris(config?)` aggregates theme + accessibility + icons + toast +
  dialog, with translate added only when configured
  (`providers/provide-solaris.ts:11-25`). Toast/dialog providers live under
  components, not services — a layering smell for the Core split (see §6).

## 2. Logical layers (FACT)

| Layer       | Location                                                                                               | Depends on                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Foundations | `core/` (`nextIdFor`, `motion-close`, …), `styles/` tokens, `i18n/`                                    | Angular only                                                                  |
| Services    | `services/theme`, `services/translation`, `services/accessibility`, `services/icon`, `services/export` | Foundations, Angular CDK (overlay/portal for dialog/toast at component level) |
| Components  | `components/{actions,data-display,feedback,forms,icon,interaction,navigation,overlay,scheduling}/`     | Services + `core` + sibling components via barrel/direct paths                |
| Providers   | `providers/provide-solaris.ts`                                                                         | Theme, accessibility, icons, toast, dialog, translate                         |
| Tooling     | `tools/scripts/*` (checkers, validators), generators, benchmarks                                       | Build-time only                                                               |

Charts (`components/data-display/charts/`) sit at the top: shell imports
Card, Button, IconButton, Icon, Badge, DropdownMenu, Popover,
SegmentedControl, Select, Option, Skeleton, DateRangePicker + date utils
(`chart-shell/component/chart-shell.component.ts:16-63`); renderers import
only theme/translate + shared chart model.

## 3. Charts dependency detail (FACT)

- Inbound: nothing inside `lib/` imports charts (grep for
  `charts/(bar-chart|line-chart|…)` hits only sparkline docs + one spec
  self-reference). Charts are a leaf — safe to extract outward.
- Outbound (shell): 12+ component imports + `SolarisThemeService`,
  `SolarisTranslateService` (optional), `formatSolarisDate/todaySolarisDate`
  - `SolarisDateRangePicker` + date types. This forms → UI shell and
    forms/date coupling is the single heaviest chart edge.
- Outbound (renderers): theme (density) + translate (optional) only.
  Pure geometry stays in `model/` + per-renderer `model/` with zero Angular
  imports (folder-contract compliant).
- Shared chart kernel already exists de facto: `charts/model/` (types, scale,
  palette, line geometry, strings) + `charts/translation/*.json`. It is the
  natural `@solaris-charts/core` seed.

## 4. Cross-category coupling hotspots (FACT)

- Chart shell → forms/date (interval picker + date utils) and → 8 UI
  categories (card, button, icon, badge, dropdown, popover, segmented, select,
  skeleton). Any Charts package that keeps the shell must either depend on UI
  - forms/date or the shell must move to UI with renderers depending on a
    charts-kernel package.
- Calendar shell mirrors the pattern (actions + forms + overlay dialog
  imports) — confirms the "shell composes widely, renderer stays pure" shape.
- Table-filter → `services/export` + overlay dialog (`table-filter/model/
filter.types.ts:2-3`, toolbar spec) — second confirmed service-sharing edge.
- Icon: `SolarisIconComponent` imports from `services/icon`
  (`icon/component/solaris-icon.component.ts:20`); icon types import from
  `services/icon/model/*` (`icon/model/icon.types.ts:9-14`) — icon component ↔
  icon service are mutually coupled today and must move together.

## 5. Circular dependencies (FACT: none confirmed)

- No import cycle was found among charts, core, services, or providers in this
  packet (charts are a leaf; services do not import components; providers only
  aggregate). Grep over relative imports shows deep `../../../../..` paths but
  direction stays downward (component → service/core) or lateral-type-only
  (calendar year-view → calendar model types).
- Full-repo cycle proof requires the existing `check-dependencies` tool, not a
  hand grep — recorded as follow-up in the quality baseline, not asserted here.
  HYPOTHESIS: risk concentrates in barrel re-exports (`components/*/index.ts`
  chains) rather than in `component/*.ts` direct imports.

## 6. Bad internal imports & contract drift (FACT observations)

- Depth smell (not a violation by itself): chart-shell reaches five levels up
  (`../../../../../services/theme`) and sideways across 6+ categories —
  legal today, but it hard-codes the monolith layout and complicates any move.
- Layering smell: toast/dialog providers live under `components/` yet are
  aggregated by `provideSolaris` as if they were services — a Core/UI split
  will need to decide their home.
- Folder-contract drift is pre-existing and flagged by maintainers
  (`validate-component.mjs` purity errors block CI; drift in existing code
  warns until migration completes — AGENTS.md). No new drift introduced here.

## 7. Future boundaries (observed fit)

| Future package      | Natural seed (observed)                                                           | Blocker                                                                                                                    |
| ------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Core                | `core/`, `styles/` tokens, `providers/`, theme/translation/accessibility services | Toast/dialog provider placement; date utils shared with charts/calendar                                                    |
| Icons               | `components/icon/` + `services/icon/` (registry, built-ins)                       | Must move together (mutual imports); selective-registry vs full-registry split pending Phase 05                            |
| Motion              | `core/utils/motion-close`, motion tokens, per-component enter/morph code          | Motion is currently inline per component (bar morph, line WAAPI loop, pie/radar rAF) — no shared motion package exists yet |
| Charts              | `charts/model/` + translations + 7 renderers                                      | Shell's UI + forms/date coupling (§4); decide shell-in-Charts (depends on UI) vs shell-in-UI (renderers in Charts)         |
| UI / Angular facade | Everything else + `provideSolaris` + styles + schematics                          | Keeps the `@educarehq/solaris-ui` name; re-export facade during migration                                                  |

## 8. Public-compat & distribution risks (FACT)

- Name mismatch: workspace `@solaris-ui/angular` vs published
  `@educarehq/solaris-ui` — any rename needs ADR + migration path (Master
  Plan §10: names unapproved).
- Single FESM bundle (`dist/packages/angular/fesm2022/educarehq-solaris-ui.mjs`,
  420 KB size-limit in `.size-limit.json:1-7`) means every consumer pays for
  the whole library today regardless of imports; `sideEffects: false`
  (`packages/angular/package.json:37`) helps bundlers but cannot replace entry
  points. Tree-shaking impact of a Charts split is therefore HIGH-positive,
  but unmeasured — no bundle composition evidence collected in this packet
  (deferred to artifact 08).
- `allowedNonPeerDependencies: [libphonenumber-js, country-flag-icons]`
  (`ng-package.json:3`): phone-field assets ship inside the single bundle —
  independent-install barrier for a future Core package unless moved to
  optional peers or a forms/phone entry point.
- `shiki` is an optional peer (`peerDependenciesMeta`, line 32-36) — precedent
  for the optional-dependency pattern future packages can reuse.
- No secondary entry points exist (`ng-package.json` has no `secondaryEntryPoints`
  analogue; package `exports` only maps styles). Opportunity list (§9) proposes
  them inside the current package first (lowest-risk step).

## 9. Secondary-entry-point opportunities (PROPOSED, Phase 09)

1. `@educarehq/solaris-ui/charts` (or in-package `./charts`) — leaf, highest value.
2. `@educarehq/solaris-ui/icons` — after registry/tree-shaking decision (Phase 05).
3. UI atoms (`./button`, `./select`) — only after dependency-boundary tests exist.
4. Motion tokens/primitives — only after Phase 04 motion lab lands.
   Order matters: charts first (leaf, self-contained kernel), icons second,
   atoms last. Each needs packed-install smoke tests + SSR + tree-shaking proof
   per Master Plan §10 — none executed in Phase 01.

## 10. Tree-shaking impact (FACT vs HYPOTHESIS)

- FACT: `sideEffects: false` is set; components are standalone; chart geometry
  is pure and side-effect-free — all tree-shaking-friendly shapes.
- FACT: shell's 12+ UI imports mean importing the shell pulls half the library
  through the single FESM bundle today.
- HYPOTHESIS (unmeasured): splitting charts + adding secondary entry points
  cuts consumer bundles显著 for non-chart apps — deferred to artifact 08 with
  actual `size-limit`/dist evidence.

---

## Resumo (pt-BR)

Mapa lógico: pacote único sem secondary entry points (FESM único de 420 KB),
charts como folha (sem importadores internos), shell acoplado a UI + forms/date
(maior aresta de extração), serviços compartilhados (theme/translate/a11y/icon),
providers de toast/dialog sob `components/`, icon acoplado ao seu serviço,
nenhum ciclo confirmado (prova completa via checker), riscos de nome
publicado, bundle único e dependências de phone-field; oportunidades de entry
points com charts primeiro. Nenhuma extração ou rename executado.
