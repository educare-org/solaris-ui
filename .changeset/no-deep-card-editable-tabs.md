---
'@educarehq/solaris-ui': minor
---

Eliminate `::ng-deep` from card and editable-tabs: move card projected-slot styles to the global `_card.scss` shim (same pattern as `_alert.scss`, identical specificity) and drop the unnecessary `::ng-deep` from editable-tabs (all targets live in its own template). Expose `--solaris-card-title-color` and `--solaris-card-description-color` tokens defaulting to the previous values. No visual change.
