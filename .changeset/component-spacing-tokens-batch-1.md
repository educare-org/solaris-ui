---
'@educarehq/solaris-ui': minor
---

Tokenize button, icon-button, button-group and card spacing: expose component-level CSS variables (`--solaris-button-wide-*`, `--solaris-button/icon-button-flex/shadow`, `--solaris-button/icon-button-group-radius-*`, `--solaris-icon-button-padding/font-size/icon-size/touch-target/hit-inset/badge-*/wide/chromeless-*`, `--solaris-button-group-border-width/attached-offset`, `--solaris-button/icon-button-focus-ring-*`, `--solaris-button/icon-button-scale-active`) defaulting to previous values so consumers can override padding, gap, radius and hit-areas without `ng-deep`. Fixes card host ignoring its own gap/padding tokens.
