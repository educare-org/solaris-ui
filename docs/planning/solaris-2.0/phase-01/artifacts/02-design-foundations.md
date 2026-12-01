# Solaris 2.0 Phase 01 — 02 Design Foundations Inventory

> Scope: read-only baseline of visual foundations. No production edits.
> Actual token root is `packages/angular/src/styles/` (NOT `.../src/lib/styles/`).
> Master Plan §§3–6 values (Carbon direction, Geist, 80–640ms motion, 209 icons) are exploration candidates, never contracts — this file records actual repo state.
> HEAD: `64017dd2` (`develop`).

## 1. Token file map

| File                                                 | Purpose                                                                              |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `token/color/_light.scss`                            | `solaris-light-tokens` mixin; `:root` + `[data-theme='light']`                       |
| `token/color/_dark.scss`                             | `solaris-dark-tokens` mixin; `[data-theme='dark']` + `prefers-color-scheme` fallback |
| `token/color/_high-contrast.scss`                    | `solaris-high-contrast-tokens` + `solaris-high-contrast-dark-tokens` mixins          |
| `token/color/_content.scss`                          | Fixed rich-text content palette (theme-invariant)                                    |
| `token/color/_index.scss`                            | Forwards the four color modules                                                      |
| `token/typography/_typography.scss`                  | Sizes, weights, line-heights, letter-spacing (`:root`)                               |
| `token/typography/_font-family.scss`                 | Four font-family stacks (`:root`)                                                    |
| `token/spacing/_spacing.scss`                        | 19-step spacing scale (`:root`)                                                      |
| `token/sizing/_control-height.scss`                  | 9-token size×density height ladder (`:root`)                                         |
| `token/radius/_radius.scss`                          | 7 radii (`:root`)                                                                    |
| `token/shadow/_shadow.scss`                          | 6 elevations + dark/HC overrides                                                     |
| `token/border/_border.scss`                          | Widths + style default (`:root`)                                                     |
| `token/opacity/_opacity.scss`                        | 11 opacity steps (`:root`)                                                           |
| `token/focus/_focus.scss`                            | Focus-ring tokens + dark/HC overrides                                                |
| `token/density/{compact,normal,comfortable}.scss`    | `[data-density]` padding/gap/scale/font-size/min-height                              |
| `token/layout/_layout.scss`                          | 4 layout widths (`:root`)                                                            |
| `token/glass/_glass.scss`                            | Glass blur/background/border/shadow (`:root`)                                        |
| `token/filter/_filter.scss`                          | 3 filter tokens (`:root`)                                                            |
| `token/z-index/_z-index.scss`                        | 12 z-index levels (`:root`)                                                          |
| `token/motion/{_motion,_reduced-motion,_index}.scss` | Durations/easings/scales + reduced-motion zeroing                                    |
| `mixins/_breakpoint.scss`                            | Sass-only breakpoint map + mixins (single source of truth)                           |
| `mixins/_control-matrix.scss`                        | `solaris-control-matrix($property)` size×density expansion                           |
| `_theme.scss`                                        | `solaris.theme()` mixin: `color-scheme / density / radius / motion`                  |
| `_core.scss`                                         | `solaris.core()` mixin: emits motion keyframes globally                              |
| `_index.scss`                                        | Public SCSS API (`core`, `theme`, `motion`, components)                              |

FACT: 1284 `--solaris-*` definitions, 603 distinct token names under `packages/angular/src/styles/` (measured via grep, 2026-12-01).

## 2. Token tiers

| Tier             | Where                                       | Example                                                                                                                                        |
| ---------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Global invariant | `:root` in `token/*`                        | `--solaris-spacing-5: 8px` (`spacing/_spacing.scss:5`)                                                                                         |
| Themed semantic  | `@mixin solaris-*-tokens` in `token/color/` | `--solaris-primary-solid: #3f5dca` (`color/_light.scss:28`)                                                                                    |
| Density          | `[data-density]` in `token/density/`        | `--solaris-density-min-height` (`density/_normal.scss:14`)                                                                                     |
| Component        | Component SCSS / `styles/_*.scss` partials  | `--solaris-select-value-color` (`select.component.scss:8`); `--solaris-segmented-indicator-background` (`segmented-control.component.scss:29`) |

FACT: component tokens alias global tokens (e.g. `--solaris-segmented-gap: var(--solaris-spacing-4)`, `segmented-control.component.scss:9`).

## 3. Palettes and states

9 families: `primary, success, warning, danger, info, accent, violet, cyan, pink` (`color/_light.scss:28-131`, `color/_dark.scss:28-131`).

Per-family contract (light/dark): `solid / solid-hover / solid-active`, `soft / soft-hover / [soft-active]`, `border`, `foreground`, `on-solid`, `light`, `dark`. `danger` additionally has `solid-deep` (light `:67`, dark `:67`).

Neutral contract: `page / default / subtle / sunken (+hover/active) / overlay / inverse (+subtle/muted) / backdrop`; text `heading / body / secondary / tertiary / light / inverse`; borders `subtle / default / strong`; plus `--solaris-button-group-separator-color[ -on-solid]` (`_light.scss:2-26`).

## 4. Theme support

| Theme              | Selector                                                                                    | System fallback                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| light              | `:root, [data-theme='light']` (`_light.scss:134-137`)                                       | default (no attr)                                                                |
| dark               | `[data-theme='dark']` (`_dark.scss:134-136`)                                                | `prefers-color-scheme: dark` on `:root:not([data-theme])` (`_dark.scss:138-142`) |
| high-contrast      | `[data-theme='high-contrast'], [data-high-contrast='true']` (`_high-contrast.scss:229-232`) | `prefers-contrast: high` → light HC (`_high-contrast.scss:238-242`)              |
| high-contrast-dark | `[data-theme='high-contrast-dark']` (`_high-contrast.scss:234-236`)                         | none (explicit opt-in only)                                                      |

FACT: `theme()` accepts `color-scheme: light | dark | system | high-contrast | high-contrast-dark` (`_theme.scss:40-64`). `SolarisColorScheme` type is `light | dark | system` (`theme/model/solaris-theme.types.ts:1`); full 5-value union lives in `solaris-theme-config.interface.ts:5-7`.

## 5. Typography and fonts

Stacks (`typography/_font-family.scss:1-12`): sans `Inter, system-ui…`; display `'Space Grotesk', Inter…`; mono `'JetBrains Mono'…`; serif `'IBM Plex Serif'…`.

FACT: `@fontsource` deps in root `package.json:137-140` — `inter`, `space-grotesk`, `ibm-plex-serif`, `jetbrains-mono` (weights 300–700 loaded via `apps/showcase/project.json:29-45`). No `@fontsource` import inside `packages/angular` (grep: zero matches) — fonts are consumer/showcase-wired.

Sizes (`_typography.scss:2-15`): `3xs 8 / 2xs 12 / xs 14 / sm 16 / md 18 / lg 20 / xl 24 / 2xl 32 / 3xl 36 / 4xl 48` + `display-sm/md/lg` aliases. Weights 300–800, line-heights 1–1.6, letter-spacing `-0.01em / 0 / 0.02em`.

OBSERVATION: actual base (14px `xs`, 16–18px controls/body) differs from Master Plan §3 candidate (13–14px controls); no Geist fonts present — both are candidates only, no action in this phase.

## 6. Spacing / sizing / radii / elevation / density / breakpoints

| System         | Values                                                                                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spacing        | 19 steps `0,1,2,3…18` = `0–128px`, non-linear (`_spacing.scss:1-21`)                                                                                           |
| Control height | Ladder 28–52px in 4px steps, 9 tokens (`compact-sm 28 … comfortable-lg 52`); `md` = density `min-height` (`_control-height.scss:32-42`)                        |
| Radius         | `none 0 / sm 2 / md 4 / lg 8 / xl 12 / 2xl 16 / full 9999px` (`_radius.scss:1-9`)                                                                              |
| Elevation      | `xs–2xl` layered shadows + per-theme overrides (`_shadow.scss:1-37`)                                                                                           |
| Border         | widths `1–4px`, `style-default: solid` (`_border.scss:1-7`)                                                                                                    |
| Focus          | `width 2px, offset 2px, color primary-solid`; dark → `primary-solid-hover`; HC → `3px #000` (`_focus.scss:1-18`)                                               |
| Opacity        | `0–100` in 10s (`_opacity.scss:1-13`)                                                                                                                          |
| Z-index        | `decorative -1 … popover 1000` (`_z-index.scss:1-13`)                                                                                                          |
| Layout         | `sm 280 / md 320 / lg 480 / xl 640` (`_layout.scss:1-6`)                                                                                                       |
| Density        | `compact 0.5 / normal 0.75 / comfortable 1.0` scale + padding/gap/min-height/font-size maps (`density/_*.scss`)                                                |
| Breakpoints    | Sass map `xs 360 / sm 480 / md 640 / lg 720 / xl 768 / 2xl 1023` (`mixins/_breakpoint.scss:16-23`); `var()` invalid in `@media` — Sass mixins are the contract |

## 7. Consumer customization

Per `docs/guides/theme-customization.md`: override any token in own CSS (`--solaris-primary-solid` example, `:36-46`); named custom scheme via `[data-theme='brand']` (`:61-77`); full dark copy from `_dark.scss` (`:104-121`); new tokens via theme files + `token-rules.json` (`:123-129`); SSR density via `data-density-default` attr / `--solaris-density-default` / config (`:130-162`). Allowed `radius/density/colorScheme` values enforced by `docs/standards/styling-and-tokens.md:34-56`.

## 8. Inconsistencies, duplications, legacy values

| #    | Finding                                                                                                                                                                                                                                                                                                                                                      | Kind                      |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| F-01 | Press-scale triplicated: `--solaris-motion-scale-active: 0.97` (`motion/_motion.scss:16`) vs `--solaris-button-scale-active: 0.99` + `--solaris-icon-button-scale-active: 0.99` (same file `:18-19`) vs component override `--solaris-button-scale-active: 0.98` (`_button.scss:66`) and `--solaris-icon-button-scale-active: 0.98` (`_icon-button.scss:67`) | OBSERVATION (duplication) |
| F-02 | No `[data-theme='high-contrast-dark']` overrides in `_shadow.scss` or `_focus.scss` — HC-dark inherits `:root` light shadows and dark-theme focus color                                                                                                                                                                                                      | OBSERVATION (gap)         |
| F-03 | HC-light mixin drops `-light/-dark/-soft-active` variants present in light/dark/HC-dark (e.g. `_high-contrast.scss:28-36` vs `:123-133`)                                                                                                                                                                                                                     | OBSERVATION (asymmetry)   |
| F-04 | `accent/violet/cyan/pink` lack `soft-active` in light theme                                                                                                                                                                                                                                                                                                  | FACT (verify)             |
| F-05 | `--solaris-content-*` applied only inside `theme()` mixin (`_theme.scss:72`); consumers not calling `theme()` miss content tokens                                                                                                                                                                                                                            | OBSERVATION               |
| F-06 | `docs/guides/icons.md:81` and Master Plan report "209 built-in icons" but `tools/icons/src/outline/` holds **226** SVGs (counted 2026-12-01)                                                                                                                                                                                                                 | FACT (stale doc number)   |
| F-07 | Task brief path `packages/angular/src/lib/styles/` does not exist; actual root is `packages/angular/src/styles/`                                                                                                                                                                                                                                             | FACT                      |

HYPOTHESIS (unverified): glass/filter tokens (`_glass.scss` raw `#ffffff38`-style hex) predate the current token-lint allowlist and may need `SOLARIS_TOKEN_EXCEPTION`-style scoping if linted as component values.

## 9. What to preserve (Phase 03 inputs)

- 9-family state contract (`solid/soft/border/foreground/on-solid`) + neutral tiers — stable cross-theme.
- Control-height ladder + `md = min-height` alignment rule (`_control-height.scss:1-30`).
- Sass-only breakpoint map (deliberate, documented `var()` limitation).
- Doubled reduced-motion + `theme(motion: reduce)` escape hatch.

## Resumo (pt-BR)

1. Tokens ficam em `packages/angular/src/styles/`, com 1284 definicoes e 603 nomes distintos medidos.
2. Ha tres niveis: globais no `:root`, semanticos por tema e de componente com prefixo proprio.
3. Nove familias de cor seguem o contrato solid, soft, border, foreground e on-solid.
4. Quatro temas existem: claro, escuro, alto contraste e escuro de alto contraste.
5. Sistema usa ausencia de `data-theme`; escuros de alto contraste exigem opcao explicita.
6. Fontes reais sao Inter, Space Grotesk, JetBrains Mono e IBM Plex Serif via Fontsource.
7. Nenhum Geist esta instalado; valores do Master Plan sao apenas candidatos exploratorios.
8. Escalas de espacamento, altura, raio, elevacao, densidade e breakpoints foram inventariadas.
9. Encontradas duplicacoes de escala de pressao e lacunas em sombras e foco do HC escuro.
10. Documentacao cita 209 icones, mas ha 226 SVGs outline; nada de producao foi alterado.
