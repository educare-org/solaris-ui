# Phase 04B — Motion Foundations (implemented)

> Additive only. Zero behavior change to existing components; reduced-motion
> zeroing is the single functional delta (accessibility correctness).
> Status: implemented + tested; public freeze pending lab validation (F) and
> maintainer review of D-MOTION-TOKENS / D-MOTION-PROFILES / D-MOTION-SEP.

## 1. What was built

| File                                                     | Change                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `styles/token/motion/_motion.scss`                       | += fundamental scale (feedback 100, micro 160, short 240, medium 320, long 400, extended 520, expressive 680ms), Precision/Fluid/Elastic easings, semantic aliases (`enter`→normal, `state`→fast, `spatial`→normal, all token-to-token), `stagger-step: 0ms`, `spatial-distance: var(translate-sm)`. All pre-existing values byte-identical. |
| `styles/token/motion/_motion-profiles.scss` (new)        | `data-motion-profile` contract: `off` zeroes every duration; `subtle` halves amplitude, neutralizes elastic, disables stagger; `expressive` widens amplitude 1.5×, sets 40ms stagger step, keeps elastic. Absence = `standard`. Full precedence + cascade documentation in header.                                                           |
| `styles/token/motion/_index.scss`                        | forwards `motion-profiles` BEFORE `reduced-motion` (accessibility wins ties).                                                                                                                                                                                                                                                                |
| `styles/token/motion/_reduced-motion.scss`               | += `autoplay` + all new tokens zeroed in both media and attribute blocks.                                                                                                                                                                                                                                                                    |
| `styles/_theme.scss`                                     | `theme(motion: reduce)` block extended with the same zeroing.                                                                                                                                                                                                                                                                                |
| `styles/mixins/_motion-keyframes.scss`                   | += `solaris-motion-fade-enter/exit` (opacity only).                                                                                                                                                                                                                                                                                          |
| `styles/mixins/_motion-mixins.scss`                      | += `solaris-motion-fade-enter/exit` (semantic durations, `both` fill), `solaris-motion-stagger($index, $cap: 6)` (token-driven delay, documented clear-after-entrance rule).                                                                                                                                                                 |
| `lib/core/utils/testing/motion-foundation.spec.ts` (new) | 10 text-contract tests: frozen values, fundamentals, semantic mapping, reduced zeroing (all three layers), forward order, off/subtle/expressive semantics, fade + stagger, no `transition: all` / `!important`.                                                                                                                              |
| `docs/standards/motion-standard.md`                      | += fundamental/semantic token tables, Motion profiles, precedence. MUST guards untouched.                                                                                                                                                                                                                                                    |
| `.changeset/phase-04-motion-foundations.md` (new)        | patch changeset.                                                                                                                                                                                                                                                                                                                             |

## 2. Consumers (no speculative APIs)

- Every new token is consumed: fundamentals by profiles/reduced layers; semantic aliases by fade mixins; `stagger-step` by the stagger mixin; `spatial-distance` by profiles; `off/subtle/expressive` by the cascade.
- Existing components consume NOTHING new — adoption is Checkpoint C with lab proof.

## 3. Validation (2026-12-01)

- `stylelint` on touched SCSS: PASS (one `declaration-empty-line-before` fixed in place).
- `check-token-references` / `check-token-fallbacks`: PASS (`No issues found`).
- `prettier --check` on all touched files: PASS (DECISIONS.md kept to a +3-line diff).
- `pnpm nx test angular --skip-nx-cache`: PASS (337 files incl. the 10 new foundation tests; 5873+10 tests green).
- Full `pnpm check`: NOT RUN to green in this packet (single stylelint error fixed after the run; pre-existing vuln-audit notices and 117 folder-contract drift warnings unchanged). Full `pnpm verify` reserved for Checkpoint G.

## 4. Known gaps (owned by later checkpoints)

- Toast spinner hardcodes `1s` (`toast.component.scss:510`): outside the profile contract; keeps its own reduced-motion guard. Reconcile in Checkpoint C.
- 8 color-only/var-indirect files without a local doubled guard (audit §A6): disposition in Checkpoint C (confirm inheritance vs add guard).
- TS-side profile awareness (`shouldAnimateWidth`, chart machine, media-carousel): new primitives are CSS-only; WAAPI readers resolve computed tokens (0ms under `off`/reduced) but do not switch curves/amplitude semantically. Checkpoint C/D design item.
- Semantic→fundamental remapping (e.g. `enter`→`medium` 320, exits→`feedback` 100, Fluid as default enter easing): explicitly NOT done; needs Motion Lab comparison first (Checkpoint F).
