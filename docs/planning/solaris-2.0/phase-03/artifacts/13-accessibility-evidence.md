# 13 — Accessibility Evidence (review task §5)

> Language: English. Only executed checks are claimed. Everything below ran
> against the built showcase in Chromium (Playwright); raw output in
> `review-results.json` / `review-results-2.json`. No full-catalog audit.

## 1. Executed

| Check                    | Method                                                                                                         | Result                                                                                                                                                                                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keyboard navigation      | `Tab` on `/actions/button`, read `document.activeElement` + computed outline, screenshot                       | First stop = skip link (`<a>`), outline **2px solid `rgb(63,93,202)`** (`--solaris-primary-solid`) — visible focus indicator beyond color. Capture: `review-keyboard-focus.1440-light.png`. **PASS**                                                     |
| Focus visibility         | same as above                                                                                                  | Outline present and contrasting against light page. **PASS**                                                                                                                                                                                             |
| 200% zoom                | new context 720 CSS px + `deviceScaleFactor: 2` on `/actions/button`                                           | No horizontal overflow; capture `review-zoom200.1440-light.png`. **PASS** (emulation; real browser zoom not driven)                                                                                                                                      |
| Reflow 360px             | viewport 360×800 on `/actions/button`                                                                          | `scrollWidth > innerWidth` = **false**; capture `review-reflow.360-light.png`. **PASS**                                                                                                                                                                  |
| Distinction beyond color | inspected captures: checkbox ✓/indeterminate glyphs, switch position + thumb, focus outline, alert icon + text | State never carried by color alone on sampled components. **PASS (sampled)**                                                                                                                                                                             |
| Forced colors            | Chromium `forcedColors: 'active'` context on `/actions/button`                                                 | `matchMedia('(forced-colors: active)')` = **true**; neutral solid button border resolves to `rgb(0,0,0)` (system-mapped, not `transparent` — indicators survive). Capture `review-button.1440-forced-colors.png`. **PASS (Chromium emulation)**          |
| Contrast, 3 fixed pairs  | recomputed from shipped tokens + live dark-theme token read                                                    | light success solid/hover/active 5.13/6.26/7.80; light tertiary 4.82; dark danger solid/hover/active with new on-solid 5.53/5.97/6.95 — all ≥ 4.5. Dark-theme live read: `--solaris-danger-solid #f84857`, `--solaris-danger-on-solid #0c100c`. **PASS** |
| Danger dark appearance   | `/feedback/alert` with `data-theme="dark"`                                                                     | Renders coherently (capture `review-alert-danger.1440-dark.png`); live token values as above. Component-level rendered-pixel ratio **NOT RUN** (computed from token values only — stated, not overclaimed)                                               |
| HC themes                | `data-theme="high-contrast"` / `"high-contrast-dark"` on button page                                           | Both render functionally; HC focus width **3px**; HC-dark focus width **2px** (pre-existing F-02 inheritance, unchanged by phase-03). Captures `review-button.1440-high-contrast(-dark).png`. **PASS with note**                                         |

## 2. NOT RUN / BLOCKED

- Screen-reader pass: **NOT RUN** (no AT in this environment).
- Real (OS-level) 200% browser zoom and text-spacing overrides: **NOT RUN**
  (emulation only, labeled as such above).
- Rendered-pixel contrast of every state: **NOT RUN** beyond token math +
  sampled screenshots; full sweep belongs to the component pilots (Phase 06).
- No WCAG-conformance claim is made; the matrix stays a representative sample.
