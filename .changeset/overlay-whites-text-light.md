---
'@educarehq/solaris-ui': patch
---

Replace hardcoded overlay whites with the fixed light token: image-editor scrim glyphs, hover/track washes and card glass `::before` washes now derive from `--solaris-neutral-text-light` (constant across themes, pure white in high-contrast) via direct reference or `color-mix`, removing three `SOLARIS_TOKEN_EXCEPTION`s with no visual change.
