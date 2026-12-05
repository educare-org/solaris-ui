---
'@educarehq/solaris-ui': patch
---

Fix `solaris-code-block` highlight staleness on dynamic theme changes. The highlight effect now tracks the effective theme (scoped `data-theme` mutations and `prefers-color-scheme` changes), so switching between light and dark re-highlights with the matching Shiki theme without a page reload. Also maps `high-contrast-dark` to the dark Shiki theme (previously it fell through to the OS preference).
