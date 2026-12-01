# Solaris 2.0 Phase 01 — 03 Motion Inventory

> Scope: read-only baseline of the motion system, with focus on Select and Segmented Control. No new motion profiles. No production edits.
> Master Plan §4 durations (80/140/220/280/360/480/640ms, easing `cubic-bezier(.22,1,.36,1)`, profiles Off/Subtle/Standard/Expressive) are exploration candidates — actual repo values below are the baseline.
> Normative standard: `docs/standards/motion-standard.md`. HEAD: `64017dd2`.

## 1. Motion tokens (actual)

`packages/angular/src/styles/token/motion/_motion.scss:1-23`:

| Token               | Value                                     | Use (per standard)                       |
| ------------------- | ----------------------------------------- | ---------------------------------------- |
| `duration-instant`  | `0ms`                                     | no-motion escape hatch                   |
| `duration-fast`     | `150ms`                                   | hover, press, tooltip, exits             |
| `duration-normal`   | `300ms`                                   | overlay enter, expand/collapse           |
| `duration-slow`     | `600ms`                                   | spinner indeterminate                    |
| `duration-slower`   | `1200ms`                                  | skeleton shimmer                         |
| `duration-slowest`  | `2400ms`                                  | long ambient loops only                  |
| `duration-autoplay` | `5000ms`                                  | autoplay cadence                         |
| `duration-exit`     | `= fast`                                  | semantic alias for every exit            |
| `easing-standard`   | `cubic-bezier(0.4, 0, 0.2, 1)`            | default                                  |
| `easing-decelerate` | `cubic-bezier(0, 0, 0.2, 1)`              | every enter                              |
| `easing-accelerate` | `cubic-bezier(0.4, 0, 1, 1)`              | every exit                               |
| `easing-spring`     | `cubic-bezier(0.175, 0.885, 0.32, 1.275)` | opt-in, avoid where vestibular-sensitive |
| `easing-linear`     | `linear`                                  | rotations, progress                      |
| `scale-enter`       | `0.96`                                    | shared enter scale                       |
| `scale-active`      | `0.97`                                    | press feedback                           |
| `translate-sm`      | `4px`                                     | standard slide distance                  |

FACT: reduced-motion zeroing ships in `token/motion/_reduced-motion.scss:1-17` (`prefers-reduced-motion` media + `[data-reduced-motion='true']`) and as `theme(motion: reduce)` (`_theme.scss:100-106`).

## 2. Mixins, keyframes, TS timing

- 14 enter/exit animation mixins (overlay ±top, dialog, backdrop, tooltip, drawer L/R) + `press/press-active`, `pop-in`, `reduced-off`, expand panel/inner/chevron (`mixins/_motion-mixins.scss:11-213`).
- 15 shared keyframes emitted once by `core()` (`mixins/_motion-keyframes.scss:10-188`); convention enter=`decelerate`, exit=`accelerate`, exits hold `both` fill.
- TS mirror: `SOLARIS_MOTION_EXIT_MS = 150`, `DETACH = exit + 60ms buffer` (`lib/core/utils/motion-close.ts:20-27`); `scheduleMotionClose` / `cancelMotionClose` (`:33-49`). Strategy: state/outputs synchronous, only CDK detach delayed; `[data-closing]` + `pointer-events: none` + `aria-hidden` on exiting overlays (standard §52-78).
- Consumers: popover (`popover-trigger.directive.ts:278,506-512`), tooltip (`tooltip.directive.ts:323,430-436`), dropdown-menu + submenu use the same pattern.

## 3. Transition/animation coverage

FACT (measured 2026-12-01): 78 SCSS files under `packages/angular/src/lib` contain `transition:`/`animation:`; 70 ship the doubled guard (`prefers-reduced-motion` + `data-reduced-motion`) in the same file; 8 do not:

| File without local guard                                            | Motion found                                                                                                     |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `forms/date/.../calendar.component.scss:60,91`                      | `transform`/`color` (normal)                                                                                     |
| `forms/form-field/.../form-field.component.scss:98,123,191,200`     | `color` transitions                                                                                              |
| `forms/option/.../option.component.scss:45`                         | transition block                                                                                                 |
| `forms/selection-card/.../selection-card.component.scss:81,170,187` | incl. `left normal`                                                                                              |
| `navigation/breadcrumb/.../breadcrumb.component.scss:136`           | transition block                                                                                                 |
| `navigation/tabs/.../tab-panel.component.scss:9`                    | `animation: var(--solaris-tabs-panel-animation, none)` (guarded at tabs root: `tabs.component.scss:138,166-177`) |
| `overlay/dialog/.../dialog-header.component.scss:156`               | `color` (normal)                                                                                                 |
| `data-display/card/.../card.component.scss:36`                      | transition block                                                                                                 |

OBSERVATION: all 8 use token durations and color-only or var-indirect properties (low vestibular risk), but per the MUST rule each `transition`/`animation` needs the doubled guard — flag as INVESTIGATE for Phase 04 (confirm inherited vs missing coverage).

FACT: zero `transition: all` in lib (stylelint-warned, standard §89); exactly one hardcoded duration — `toast` spinner `1s linear infinite` (`toast.component.scss:510`).

## 4. Select deep-dive

`forms/select/component/select.component.scss:119-227`; panel hosted by `SolarisPopoverTriggerDirective` (`select.component.ts:38,104,576-593`).

| Element      | Motion                                                                         | Reduced guard                                         |
| ------------ | ------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Panel enter  | `solaris-motion-overlay-enter-top`, normal/decelerate (`:149-152`)             | media `:207-216` + `[data-reduced-motion]` `:218-227` |
| Chevron      | `transform` normal/standard, `rotate(180deg)` under `[data-open]` (`:136-142`) | same guards                                           |
| Clear button | `color` normal/standard (`:119-121`)                                           | same guards                                           |

FACT: Select has **no own exit animation** — close delegates to the popover (`close()` → `popoverTrigger().close()`, `:708`); exit choreography (`data-closing`, 210ms detach) lives in the popover trigger. Interruption/reversibility: reopen cancels pending detach via `cancelMotionClose` in the shared helper; chevron reversal is a plain CSS transition on `[data-open]` removal.

OBSERVATION: Select's `[data-reduced-motion='true']` block (`:218-227`) is a bare descendant selector, not the `:host-context(...)` form mandated by the standard (`motion-standard.md:56-71`) — works because the panel renders in the overlay container, but inconsistent with the MUST snippet; worth normalizing in Phase 04.

## 5. Segmented Control deep-dive

`navigation/segmented-control/component/segmented-control.component.scss:71-103,371-380`; logic in `segmented-control.component.ts:297-362`.

- Indicator base `transition: none` (`:74`); motion class `--animate` added only after first measurement (`indicatorReady`, `:328-330`), so mount never animates: `transform/width/height` normal/standard (`:95-103`).
- Measurement: `getBoundingClientRect` + `ResizeObserver` + `MutationObserver`, re-measured in `requestAnimationFrame`, outside Angular zone (`:333-361`) — inherently interruptible/reversible (transform retargets continuously); no blocked controls; item focus/selected state independent of animation.
- Doubled guard present (`:371-380`); `segmented-item` transitions also guarded (`segmented-item.component.scss:129-131`).
- Docs contract (`docs/.../segmented-control.md:182-189`): animated indicator, resize-aware, reduced-motion respected, disable via `[indicator]="false"`; size×density matrix keeps container padding 0 so outer height matches control-height tokens.

OBSERVATION: both focus components follow the enter=`normal/decelerate`, exit=`fast/accelerate`, state=`normal/standard` convention — consistent with Master Plan §4 "preserve Select and Segmented Control as reference candidates". No motion-only state channel found in either.

## 6. Other motion worth preserving

- Animated icon (`icon/.../solaris-animated-icon.component.scss:14-44`): transform-only hamburger→X, `normal/standard`, doubled guard — only animated icon (`menu`).
- Checkbox/radio `pop-in` (`checkbox.component.scss:82` + mixin `:155-163`); tabs panel var-indirection with root-level guards; toast enter/spin/exit keyframes local to toast (`toast.component.scss:513-522`).

HYPOTHESIS (unverified): the 8 guard-less files rely on inherited/non-animated contexts — needs per-component reduced-motion test evidence in Phase 04, not a code-reading verdict.

## Resumo (pt-BR)

1. Duracoes reais sao 150 e 300ms, com easings padrão Material, nao os candidatos do Master Plan.
2. Ha 14 mixins de animacao, 15 keyframes globais e temporizacao TS de 150 mais 60ms.
3. O padrao de saida usa `data-closing` e destacamento tardio no popover, tooltip e menu.
4. De 78 arquivos com movimento, 70 tem guarda dupla e 8 precisam de investigacao.
5. Nao ha `transition: all`; unica duracao fixa e o giro do toast em 1s.
6. O Select anima entrada do painel e giro do icone, delegando a saida ao popover.
7. O painel do Select usa seletor simples em vez de `:host-context`, ponto a normalizar.
8. O Segmented Control so anima apos a primeira medicao, sem animar a montagem inicial.
9. O indicador e medido com ResizeObserver e e interrompivel e reversivel por desenho.
10. Guardas de movimento reduzido zeram duracoes por midia, atributo e opcao de tema.
