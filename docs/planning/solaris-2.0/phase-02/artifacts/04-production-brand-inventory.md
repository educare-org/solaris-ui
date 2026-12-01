# 04 — Production Brand Surface Inventory (read-only)

> Language: English (permanent planning artifact).
> Contract ref: `phase-02/PHASE_SPEC.md` §9.1 (record affected paths; replace nothing). No file below was modified.

## 1. Showcase shell brand (header)

| Path                                                                      | Role                                                                                                                                                                 |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/showcase/src/app/shell/shell-header/shell-header.html:8-13`         | Brand link: `.shell-header__brand` with `aria-label` → `shell.brand.home`, decorative `.shell-header__brand-mark` (`aria-hidden`), visible name → `shell.brand.name` |
| `apps/showcase/src/app/shell/shell-header/shell-header.scss:44-50`        | Mark is a CSS-drawn rounded square (`spacing-8`, `radius-md`, `background: primary-solid`) — NO logo SVG, NO orbital geometry                                        |
| `apps/showcase/src/app/shell/translation/{pt-BR,en-US,es-419}.json:23-27` | `shell.brand.name` = `Solaris UI` (proper noun, identical in all 3 locales — correct per i18n standard); `shell.brand.home` localized                                |
| `apps/showcase/src/app/shell/shell-header/shell-header.spec.ts:32-34`     | Existing coverage asserts the brand link renders                                                                                                                     |

Brand implication: the header mark is a generic primary-color tile. It is the natural future slot for the Balanced R1 symbol, but replacement belongs to the implementation phase (10/showcase or 03-foundations token work) — NOT this phase.

## 2. Favicon gap (finding)

- `apps/showcase/src/index.html:8` references `<link rel="icon" type="image/x-icon" href="favicon.ico">`, but **no `favicon.*` exists anywhere under `apps/showcase/`** (recursive search 2026-12-01: zero matches). The reference is currently dangling.
- The kit's `favicon.svg` (+ `.ico`/32px PNG) is therefore a genuine improvement candidate with evidence — still, no automatic replacement (contract §9.4). Recorded for the §20 human-acceptance round and the Phase 10 showcase work.

## 3. Other brand-text usages (no geometry)

- Mega-menu showcase demos (`apps/showcase/src/app/pages/navigation/mega-menu/examples/*/component/*.html`) render `{{ 'mega-menu.brand' | translate }}` = `SOLARIS` (uppercase text, all locales) inside `.mega-menu-showcase__brand` — demo content, not a logo asset.
- Icon registry `brands` category (`google`, `microsoft`, `apple`, `android`, `github`, `open-ai`, `claude-code`) concerns third-party product icons (`hasOwnColors` handling), unrelated to the Solaris identity. No name/behavior collision with the Orbital System.
- Library docs (`button.md`, `icon.md`, `spinner.md`, `progress.md`, `loading-text.md`, `announcement.md`) mention "brand color/icons" only in the generic customization sense — no Solaris-logo references.

## 4. Result

Affected production paths are identified; nothing is replaced or edited. The showcase currently has NO SVG/image logo asset, a CSS-tile header mark, and a dangling favicon reference — i.e. a clean slate for the future approved-asset integration, with zero migration conflicts.

## Resumo (pt-BR)

Marca em produção hoje: tile CSS genérico no header, nome traduzido "Solaris UI" e referência de favicon sem arquivo. Nenhum logo SVG. Nada alterado; favicon do kit registrado como candidato com evidência para decisão humana.
