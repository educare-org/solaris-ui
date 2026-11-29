---
'@educarehq/solaris-ui': minor
---

Eliminate `::ng-deep` from tabs, dropdown-menu, calendar, date-range-picker, otp-input, alert, announcement, select and multi-select: panel enter animation driven by an inherited token, group/label styles moved to their own stylesheets, calendar icons sized via the icon API, date-range mobile layout via inherited tokens, otp inner field fixed to the borderless `minimal` appearance, alert/announcement projected slots moved to global style shims, and select form-field integration via `:host-context` plus global selectors. One behavior fix: alert `space-between` description flex now applies (the encapsulated rule never matched projected content). No other visual change.
