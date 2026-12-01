# 09 — Simplification (solaris-simplification, 03A)

> Language: English. Skill applied before/during changes; judgment: KISS/YAGNI/DRY; preserve contracts/a11y/i18n/behavior/tests.

## 1. Applied

- 1-token fix preferred over 3-token palette shift (dark danger on-solid instead of darkening solid trio).
- Additive radius tokens instead of renaming scale (no migration, no codemod, no breaking change).
- Stack-order typography instead of vendored binaries (zero bundle, zero dep, consumer opt-in).
- Additive Engraved border instead of new variant (no API surface growth).

## 2. Considered and rejected (with reason)

- New `--solaris-interaction-*` family: rejected — redundant with neutral + `data-color` contracts; would create parallel source of truth.
- Per-component neutral overrides for tabs/slider/calendar: rejected for this phase — catalog redesign belongs to Phase 06/08; foundations (neutral contracts + demos) suffice.
- Vendoring Geist WOFF2 in library: rejected — ~20 kB headroom insufficient for full families; subsets + consumer opt-in is the sustainable path (see `05-typography.md`).
- Press-scale dedup (F-01), HC-dark shadow/focus gaps (F-02), HC-light asymmetry (F-03): noted in phase-01, out of scope for contrast/geometry freeze; tracked for Phase 03 follow-up only if proven accidental (not assumed).

## 3. Preserved complexity (necessary, not accidental)

- 9-family × solid/soft/border/foreground/on-solid: semantic responsibilities distinct though values sometimes coincide — kept.
- Density 3×3 matrix + Sass breakpoint map: deliberate, documented `var()` limitation — kept.
- Motion reduced-motion doubling: safety, not duplication — kept.
