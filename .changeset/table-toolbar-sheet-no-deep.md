---
'@educarehq/solaris-ui': minor
---

Eliminate `::ng-deep` from table-toolbar-sheet: move sheet layout overrides into table-toolbar's own stylesheet (the component that owns the projected DOM) and add a `hideTitle` input to column-manager so the sheet variant hides its title without piercing encapsulation. No visual change.
