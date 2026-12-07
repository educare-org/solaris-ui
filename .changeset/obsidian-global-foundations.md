## '@educarehq/solaris-ui': minor

Integrate the approved Obsidian visual direction globally into the Light and Dark themes.

- Rebuild Light and Dark neutrals from the approved R2 references (canvas, sunken, default, overlay, subtle, hover, pressed, borders, text, inverse roles) inside the existing theme mixins; no new theme, no parallel token infrastructure.
- Add `--solaris-neutral-selected` (all four themes) for selected-item and selection-indicator surfaces; reconcile sunken (genuinely recessed), control tracks (subtle), hover/pressed states and field/control boundaries across Button, Switch, Slider, Range Slider, Segmented Control, Checkbox, Radio, Tabs, Option, Selection Card, Form Field, Input, Textarea, Dialog, Popover, Dropdown, Progress and Table.
- Consolidate elevation on the six existing shadow tokens (floating maps to the R2 floating refs, overlay to the R2 overlay refs; dialog panel promoted to the overlay level); adopt the institutional radius ladder on conventional controls, floating surfaces and dialogs and accept `control` and `dialog` in `theme(radius:)`.
- Fix the High Contrast Dark focus ring (was resolving to black on near-black); add an automated WCAG 2.2 AA contrast guard (`check-contrast`) to the check pipeline.
