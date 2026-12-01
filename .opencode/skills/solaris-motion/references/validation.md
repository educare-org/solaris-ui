# Motion Validation

Evidence beats assertion. A static screenshot of the end state proves nothing about motion.

## Required passes

- Enter and exit; rapid clicks; interruption mid-flight; reversal; cancel; destroy mid-animation; preference change mid-animation.
- Reduced motion: OS setting + Solaris `data-reduced-motion` + theme reduce mode; state MUST remain instantly perceivable.
- Keyboard and focus: focus never lost, never obscured, trap and restore hold during transitions.
- SSR/hydration: no focus/value loss, no mismatched first paint, no animation from mount unless intended.
- Performance: compositor-friendly properties, no layout thrash, no per-frame global updates, cleanup verified (no orphan timers/listeners); measure on representative devices, throttled CPU/network, and varied refresh rates.
- Final-state consistency: the functional state always matches the latest interaction, never a stale callback.

## Method

- Use recordings, live demos, or representative timelines. Inspect with `document.getAnimations()` / `Element.getAnimations()` where useful.
- NEVER invent FPS numbers or subjective scores as proof.
- Record PASS/FAIL/BLOCKED/NOT RUN per item with revision SHA, evidence path, and affected contract. Mark visual review BLOCKED when no vision-capable reviewer is available.
