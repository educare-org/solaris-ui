---
'@educarehq/solaris-ui': patch
---

Fix component tokens consumed inside CDK Overlay detached content: toolbar overlay panel tokens now live on `:root` (global shim) instead of the toolbar `:host`, and dropdown/select/multi-select panel tokens are defined on the in-overlay elements that consume them. Bare `:host` tokens do not inherit into overlay portals — and a `var()` fallback chain poisons inheritance as invalid — so the color panel lost `min-width`/padding/gap and changed width on selection. Document the per-instance limitation for overlay panels.
