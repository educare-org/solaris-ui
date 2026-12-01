# Interaction Patterns

Principles only. Do NOT implement these patterns in components from this skill; Phase 04 owns implementation.

- Button press: immediate visual press (scale/ink), release reverses from current state; disabled shows no press.
- Checkbox/radio: state flips synchronously; check draw is enhancement only; `aria-checked` is the source of truth.
- Switch: thumb travels with interruptible retarget; state identifiable beyond color; no new Switch animation is introduced by this task.
- Segmented Control/tabs: indicator retargets continuously from measurement (ResizeObserver + rAF pattern preserved as reference); first paint sets position without transition.
- Select/dropdown/popover/tooltip/dialog/drawer: enter decelerates, exit accelerates and holds `both` fill until delayed detach; exiting overlay is inert (`data-closing`, no pointer events); focus moves in and restores on close.
- Accordion/collapsible: height via grid-rows or measured retarget; chevron flips (no Chromium-only path morph); padding lives on the inner panel, never on the collapsing track.
- Loading/skeleton: skeleton mirrors final content; minimum visible windows avoid flicker; status exposed via `role="status"` / `aria-live`.
- Feedback (toast, success, error): rise/fade in, faster out; error shake replays without flickering the error treatment; success check pairs animation with state text.
- Content change/reorder: cross-fade or retarget in place; lists open a slot during drag; drag disables selection and marks `inert` while dragging; every gesture has a keyboard/tap equivalent.
- Icon transitions: cross-fade same-slot icons with blur/scale; no layout shift; reduced-motion shows the end state instantly.
- Spatial continuity: preserve element identity across navigation/expansion where it aids orientation; never at the cost of focus predictability.
