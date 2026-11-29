---
'@educarehq/solaris-ui': minor
---

Pin card `glass` text to the fixed light tone (`--solaris-neutral-text-light`,
constant across themes) instead of the theme-adaptive heading/inverse tokens
that turned dark and unreadable over vibrant imagery. Consumers can still
override per instance via `--solaris-card-title-color`,
`--solaris-card-description-color` and `--solaris-card-color`.
