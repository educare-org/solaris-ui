---
'@educarehq/solaris-ui': minor
---

Add spatial/physical contracts and the Solaris Orbital Rotation

- Document interruption and reversibility contracts (cancel, retarget, redirect, destroy, dynamic preference change) in the motion standard; behavior already implemented across overlay close, button FLIP, chart machine, and Segmented Control.
- Cancel in-flight button width tweens when reduced motion flips on mid-flight, settling instantly to the final width; release the preference listener on destroy.
- Evaluate physical motion without adding an engine: CSS elastic curve for selective rebound, interpolation as the default, real-spring vocabulary documented for future Lab-proven cases.
- Add the Solaris Orbital Rotation one-shot (180 degrees clockwise, expressive duration, fluid easing, arcs group around its own center, core static, no loop) with text-contract coverage; canonical brand asset and header untouched.
