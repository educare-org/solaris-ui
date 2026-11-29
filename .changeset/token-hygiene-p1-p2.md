---
'@educarehq/solaris-ui': patch
---

Token hygiene pass with no public API changes: replace raw design values with `var(--solaris-*)` tokens across component styles, fix the spacing scale typos (`00px` to `0`), rename the unused `radius-xxl` token to `radius-2xl`, and add opt-in semantic tokens (`layout-*`, `filter-*`, `blur-sm`, `motion-duration-autoplay`, `font-size-display-*`) plus a Sass-only breakpoint scale (`styles/mixins/_breakpoint.scss`). Component token names are unchanged. Also repairs Storybook stories type errors that blocked `build-storybook`.
