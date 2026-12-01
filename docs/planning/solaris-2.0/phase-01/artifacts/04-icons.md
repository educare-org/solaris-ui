# Solaris 2.0 Phase 01 — 04 Icons Inventory

> Scope: read-only baseline of the icon system. No redraws, no pipeline changes, no image generation — this file contains the contact-sheet PLAN and record data; captures belong to a later packet.
> Pipeline source of truth: `tools/icons/build-icons.mjs`. Runtime: `packages/angular/src/lib/services/icon/` + `packages/angular/src/lib/components/icon/`.
> Master Plan §5 (hybrid authoring, 209 icons, variant pilots) is strategic context only. HEAD: `64017dd2`.

## 1. Effective counts (measured 2026-12-01)

| Location                        | Count                                                 |
| ------------------------------- | ----------------------------------------------------- |
| `tools/icons/src/outline/*.svg` | **226**                                               |
| `tools/icons/src/solid/*.svg`   | **181** (80.1%)                                       |
| `tools/icons/src/duotone/*.svg` | **182** (80.5%)                                       |
| `tools/icons/meta/*.json`       | **226** (1:1 with outline)                            |
| Generated registry definitions  | 226 (`solaris-icons-generated.ts`, 5490 lines)        |
| Generated metadata              | 226 entries (`solaris-icons-metadata.ts`, 1595 lines) |

FACT: `docs/guides/icons.md:81` and the Master Plan report **209** base icons — stale number; actual outline set is 226. Solid/duotone maps are 335/337 lines of `Record<string,string>`.

Meta classes: `stroke-only` 210, `fillable` 15 (`analytics, archives, bookmark, caret-*, contrast, folder, message-square, moon, plane, security, star, wrench`), `redrawable` 1 (`rss`). Aliases: none (`"aliases": []` in all sampled metas — field exists, unused).

## 2. Variant coverage and geometry

- 45 outline icons have **neither** solid nor duotone art (all single-variant + fallback path): `android, angular, apple, arrow-left/right-to-line, bookmark, case-sensitive, check-check, check, circle-question-mark, claude-code, dot, ellipsis(+vertical), github, google, grip-vertical, html, italic, java, javascript, json, letter-b, list-todo, loader, markdown, microsoft, neighborhood, open-ai, powershell, redo-2, school, scss, slash, strikethrough, subscript, superscript, text-align-*, typescript, underline, undo-2` (+`contrast` solid-only delta).
- ViewBox: 210× `0 0 24 24`; 16 brand/geometry files differ — `android 413.137²`, `angular/typescript 15²`, `bash/cli/shell 36²`, `contrast 122.88²`, `google/json/markdown/microsoft 16²`, `html 299.215`, `java 485`, `javascript/markdown −10 −5 1034 1034`, `powershell/scss 32²`.
- Root stroke-width: 174× `2`; carets `1.5`; `check`, 8 chevrons/arrows, `down-*` family `3`; `sort/sort-asc/sort-desc 1.8`; 33 brand/fill files carry no stroke-width (fill-based).
- Samples: `check.svg` = bare `<path d="M20 6 9 17l-5-5"/>` with `viewBox` + `stroke-width="3"` only (inherits color/stroke at render); `loader.svg` = single arc path, no stroke attrs; `book-user.svg` outline = 3 paths round caps/joins; its solid override uses `<mask>` knockout; its duotone override layers `opacity 0.25` fills under line art.

## 3. Registry / generation pipeline

`tools/icons/build-icons.mjs:1-322`:

1. Inputs: `src/outline/*.svg` (authoritative) + optional `src/solid/`, `src/duotone/` + mandatory `meta/<name>.json` (`categories` non-empty, `class fillable|redrawable|stroke-only`).
2. Validation: name regex `^[a-z0-9-]+$`; UNSAFE_RE (`script|foreignObject|<use|javascript:|data:text/html|expression|on*=`) on raw SVG; tag allowlist (`g,mask,path,circle,rect,line,polyline,polygon,ellipse`) + attr allowlist (no `href|style|on*`); `viewBox` must match meta; numeric attrs cast to numbers.
3. Variant derivation for `fillable` class only: solid reuses outline inner; duotone auto-composes ghost layer (`opacity 0.25` + line layer) — `build-icons.mjs:238-253`. `stroke-only` without override → runtime fallback.
4. Outputs to `.../services/icon/icons/generated/`: `solaris-icons-generated.ts` (definitions), `-metadata.ts`, `-solid-svg.ts`, `-duotone-svg.ts`; header "Do not edit manually"; fails closed on any error.

Runtime (`services/icon/`): `SolarisIconRegistryService` (Map; built-ins + validated `extraIcons`; `registerIcon[s]` reject dupes/invalid, `service/...registry.service.ts:30-69`); config token `SOLARIS_ICONS_CONFIG {extraIcons, defaultVariant, defaultStrokeWidth, defaultSize}` (`token/solaris-icon.tokens.ts:6-11`); `provideSolarisIcons` provider; structural SSR-safe render via bound `svg:*` elements (`solaris-icon.component.html:2-19`, `nodes.ts`), never `innerHTML`; sanitizer strips `animate/animateTransform/use/style/foreignObject/...` (`solaris-icon-sanitizer.ts:45-50`); serializer + node builder for outline/fallback paths.

Rendering rules (`solaris-icon.component.ts:118-220`): `NO_VARIANT_ICONS` (`loader, dot, slash, ellipsis, ellipsis-vertical, grip-vertical`) always render outline; solid-missing → rounded-square knockout mask (`rx = min/6 ≈ 4`, `#fff/#000` mask semantics marked `SOLARIS_TOKEN_EXCEPTION`, `:247-302`); duotone-missing → `opacity 0.2` rect + line group (`:304-337`); brand/own-color icons detected via `hasOwnColors` (`:102-116`) and rendered unstyled; `absoluteStrokeWidth` wraps outline in `vector-effect: non-scaling-stroke`.

## 4. Animated icons, SSR, safety, bundle

- Animated: `solaris-animated-icon` renders **menu only** (`docs/guides/icons.md:110-116`), transform-only line transitions + doubled guard (`solaris-animated-icon.component.scss:14-44`). SMIL impossible by construction (sanitizer bans `animate/animateTransform`).
- SSR/safety: no DOM APIs in icon render path; `viewBox` numeric-parsed with `24` fallback (`solaris-icon.component.ts:33-39`); build-time + runtime double validation (allowlist + unsafe-value checks); custom icons validated via `isValidDefinition` (`registry.service.ts:15-28`).
- Bundle: `.size-limit.json` caps the whole FESM at 420 KB (no icon-specific budget). Cost notes: full-registry import is the only path (`SOLARIS_BUILT_IN_ICONS` = all 226); metadata (incl. PT/EN keywords) ships in-bundle (1595 lines); no selective registry / tree-shaken per-icon entry exists yet (Master Plan §5 roadmap). Measure raw/gzip/Brotli + init/render before optimizing (NOT RUN in this packet).

## 5. Contact-sheet PLAN (no images generated — later packet)

Group by meta `categories` (15 observed: `actions, arrows, brands, communication, data, documents, languages, layout, media, navigation, people, status, table, text, theme`) plus:

| Sheet                  | Icons in                                                                                             | Purpose                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| S-01…S-0N per category | all icons of that category, 24px outline                                                             | baseline coverage                                           |
| S-BRAND                | 16 non-24 viewBox files                                                                              | geometry/viewBox exceptions                                 |
| S-GAP                  | 45 outline-only icons × (outline \| solid-fallback \| duotone-fallback)                              | fallback quality review                                     |
| S-PILOT                | Master Plan §5 pilots: `book-user, archives, chart-spline, eye, folder, mail, check, brand*, loader` | Preserve/Refine/Redraw triage + stroke 1.75-vs-2 comparison |
| S-SIZE                 | pilot + caret/sort/check families at 16/20/24/32/48                                                  | optical alignment, small-size legibility                    |

Record columns per icon: `name | categories | class | availableVariants | viewBox | root stroke-width | solid source (dedicated / fillable-auto / knockout-fallback / no-render) | duotone source (dedicated / auto / ghost-fallback) | fallback? (isFallback) | notes (theme/HC, 16px verdict)`.

Master Plan §5 pilot verdicts (Phase 05 input, not decisions): `check` (stroke 3 exception), `book-user` (mask-based solid), `loader` (no-variant spinner), `rss` (sole redrawable) are the highest-signal triage samples.

## Resumo (pt-BR)

1. Ha 226 icones outline, 181 solid e 182 duotone, com 226 metadados pareados.
2. Documentacao cita 209 icones, numero desatualizado a corrigir na fase 05.
3. Quarenta e cinco icones so tem outline e usam fallbacks automaticos.
4. Dezesseis arquivos de marca tem viewBox proprio; 210 usam grade 24.
5. Espessuras variam: 2 padrao, 1.5 nos carets, 1.8 no sort e 3 em checks e chevrons.
6. Pipeline valida nomes, metadados, viewBox, tags e conteudo inseguro com falha fechada.
7. Renderizacao e estrutural e segura para SSR, sem innerHTML e sem SMIL.
8. Unico icone animado e o menu; variantes solidas usam mascara e duotone usa fantasma.
9. Bundle total tem teto de 420 KB; registro seletivo com tree-shaking ainda nao existe.
10. Plano de contact sheets por categoria, marca, lacunas, pilotos e tamanhos foi definido.
