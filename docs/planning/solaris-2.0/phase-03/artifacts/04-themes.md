# 04 — Theme System (03C)

> Language: English.

## 1. Themes consolidated (no new palette)

- Light (`:root, [data-theme='light']`), Dark (`[data-theme='dark']` + `prefers-color-scheme` fallback), High Contrast (`[data-theme='high-contrast']`/`[data-high-contrast]` + `prefers-contrast` fallback), High Contrast Dark (`[data-theme='high-contrast-dark']`, explicit opt-in). System = resolution strategy (light/dark via media + manual override), not a separate palette.
- Infrastructure reused: `solaris.theme()` mixin (`color-scheme/density/radius/motion`), `ThemeService` (init, manual selection, persistence, SSR/hydration, inheritance/isolation), existing selectors. No theme-switch animation introduced.

## 2. Evaluation

- Init: default light (no attr), system fallback via media queries; manual `data-theme` overrides media. Persistence via service (existing). SSR: density attr + theme config preserved; hydration sets attributes before paint where configured (existing behavior, no flash regression introduced by token value changes).
- HC/HC-dark kept as functional references (all matrix rows ≥4.94 in phase-02; untouched here except dark danger on-solid which improves HC-dark? HC-dark danger on-solid already `#000000`, untouched).
- Forced-colors: focus rings use `outline` (not box-shadow-only) for critical indicators; high-contrast widths (3px) preserved; no box-shadow-only critical path introduced.
- Isolation: `[data-theme]` scoping preserved; no global reset change.

## 3. Customization

- Consumers override any token in own CSS; named scheme via `[data-theme='brand']`; full dark copy pattern documented in `theme-customization.md` (unchanged). No new provider/property/override mechanism introduced (§11: preserve existing API).
