# 08 — Compatibility Record (03A/§13)

> Language: English.

- No breaking changes: no public API renamed/removed (button/checkbox/radio/switch `color`/`appearance` inputs unchanged; defaults unchanged); no npm identifier changed; no physical package extraction.
- Token compat: existing names unchanged (only values fixed for 3 pairs + 2 additive radius tokens + stack order); fallbacks not introduced; checkers not weakened.
- Component scope: localized SCSS only (`_button-variants.scss` additive border-color for neutral solid); no logic/TS/template change; no new variant/API.
- Consumers: explicit `color='primary|…'` keeps working; custom CSS overrides keep working; density/radius/theme contracts unchanged.
- Deferred catalog migration (tabs/slider/calendar primary defaults → neutral) explicitly out of scope for this phase to avoid redesign; tracked as Phase-06/08 backlog in `10-validation.md`.
