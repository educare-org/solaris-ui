---
'@educarehq/solaris-ui': patch
---

Distribute official Geist variable fonts with the package

- Ships `styles/fonts/geist/` (Geist Sans + Geist Mono variable WOFF2, wght 100–900; optional Geist Serif static; OFL-1.1 license) via a new `styles/fonts/geist/geist-fonts.css` styles entry with bundler-resolved relative URLs (subpath-safe).
- No JavaScript impact, no new npm dependency, no CDN; browsers fetch only the faces a rendered page actually uses (`font-display: swap`).
- Stacks already named Geist first with existing fallbacks; omitting the CSS entry disables the bundled faces and overriding `--solaris-font-family-*` substitutes any family.
