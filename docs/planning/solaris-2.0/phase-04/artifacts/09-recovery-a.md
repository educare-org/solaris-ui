# Phase 04 Recovery Checkpoint A — Design Workflow & Motion Contract Reconciliation

> 04R-A execution record (2026-12-02). Exclusive scope per the recovery task:
> continuity, showcase page kinds, design-first workflow, simplification
> clarification, DESIGN.md v1, normative reconciliation, motion profile
> contract risks, Motion Lab defect register, proportional validation.
> No Motion Lab redesign, no new prototype, no global showcase reform, no
> identity changes, no duration remapping, no new dependencies/agents/skills,
> no Git writes, no Phase 05.

## 1. Normative changes

- `docs/standards/showcase-content-standard.md` — new §0 page kinds
  (Reference / Experience / Prototype). Fixed anatomy, B2/F1 prev-next chain,
  S1–S3 sections, and 1:1 TOC are Reference-only. Experience pages own
  per-route layout, stage, inspector, contextual navigation, asymmetric
  composition, collapsible docs, own headers, and local spacing from existing
  tokens. A11y, i18n, security, public contracts, and token consistency stay
  MUST on all kinds (D-SHOWCASE-001).
- `docs/engineering/ai-development-rules.md` — new normative § Design-first
  workflow (single authority): brief → independent prototype → human approval
  → integration → fidelity review; Lead Developer coordinates, Design Reviewer
  judges fidelity, maintainer is the aesthetic authority (D-WORKFLOW-001).
  `docs/quality-and-validation/definition-of-done.md` references it.
- `.opencode/skills/solaris-simplification/SKILL.md` — reuse-during-redesign
  clarification: reuse infrastructure, not obsolete compositions; replacing a
  rejected composition over the same infrastructure is simplification
  (D-SIMPL-001). Full default / Ultra on-request and Ponytail attribution
  preserved.
- `docs/standards/motion-standard.md` — three reconciliations: Balanced +
  Fluid as new-work direction without remapping frozen fast/normal;
  inheritance-based precedence with structural reduced-motion guards (module
  order is a same-element tiebreaker only); orbital replay as seamless
  retrigger, lab unmount marked temporary (D-RECON-001).

## 2. DESIGN.md v1

- Root `DESIGN.md` (English) per the `google-labs-code/design.md` format
  specification (version `alpha`, consulted 2026-12-02) with
  `VoltAgent/awesome-design-md` section conventions (D-DESIGN-001).
- Content derived exclusively from D-VISUAL-030–040, D-BRAND-003,
  D-PHASE03-ACCEPT, D-MOTION-ARCH-001, the Phase 04 Orbital Rotation
  approval, and 04R-A reconciliations. Definitive / implementation-reference /
  experimental values labeled; no external palettes; no hand-duplicated token
  tables; no new normative values.

## 3. Reconciled decision conflicts

See D-RECON-001 (DECISIONS.md, APPROVED 2026-12-02; originals preserved):

1. D-PEND-001 vs later approvals — geometry/radius (D-VISUAL-033,
   D-FOUND-002), Serif option (D-VISUAL-038), favicon option C (D-BRAND-003),
   brand motion (Phase 04 §11) marked approved-since; remaining scope
   (vector outlines, tracking/kerning, lockups, exact palette, type scales,
   legal) stays PROPOSED.
2. fast/normal vs Balanced + Fluid — frozen defaults stand; medium-320 plus
   fluid is new-work direction validated per primitive.
3. Contextual precedence vs CSS — precedence is inheritance-based; added
   structural guards because module order never proves ancestor/descendant
   precedence.
4. Reduced-motion contract — doubled guard plus token zeroing plus
   no-profile-override guards on all three mechanisms (media, attribute,
   theme config).
5. Orbital replay vs SVG-unmount restart — contract requires seamless
   retrigger; unmount is lab-internal, replaced in 04R-C.

No Master Plan rewrite; no general normative audit.

## 4. Reproduced profile defects (real code inspection + cascade analysis)

Against the pre-fix state (`_motion-profiles.scss` with rules only for Off,
Subtle, Expressive; `_reduced-motion.scss`; `theme(motion: reduce)`):

1. Standard inside Expressive/Subtle/Off inherited outer values — no
   Standard reset existed, so explicit Standard selection was a no-op.
2. Expressive inside Subtle inherited `easing-elastic: standard` — Expressive
   never restored the elastic default.
3. Subtle/Expressive inside Off inherited 0ms durations — neither restored
   defaults because durations were set only as `:root` literals and alias
   chains (`var(--solaris-motion-duration-normal)`) would resolve through an
   Off ancestor even if referenced.
4. `duration-exit` never zeroed explicitly — it collapsed to 0 only
   indirectly via `var(--solaris-motion-duration-fast)`; any direct exit
   override would have escaped Off/reduced-motion.
5. Reduced-motion ancestor + Expressive descendant reintroduced
   `--solaris-motion-stagger-step: 40ms` — profile properties beat inherited
   `:root` zeroing, delaying entrances under reduced motion.
6. OS `prefers-reduced-motion` (`:root`-only rule) + any profiled descendant
   — same override leak as (5) for stagger.
7. `theme(motion: reduce)` (`:root`-only) + profiled descendant — same leak,
   plus missing exit zeroing.

## 5. Fixes (D-MOTION-PROFILE-001; smallest sustainable CSS)

- `_motion-profiles.scss` — explicit `[data-motion-profile='standard']`
  reset; Subtle/Expressive restore every duration alias with frozen literals
  (literals required — `var()` chains resolve through outer scopes);
  Subtle pins elastic-to-standard + stagger 0; Expressive pins elastic
  default + stagger 40ms; Off zeroes exit explicitly.
- `_reduced-motion.scss` — exit zeroed in both mechanisms; added
  `[data-reduced-motion] [data-motion-profile]` guards (0,2,0 beats 0,1,0)
  and an OS-media `[data-motion-profile]` rule (tie won by load order per
  `_index.scss`).
- `_theme.scss` — `theme(motion: reduce)` zeroes exit and emits the same
  profile guard.
- Public `:root` values unchanged. No provider, engine, or package.
- Functional feedback preserved: Off/reduced-motion flip state instantly
  (0ms durations); no orphan intermediate states — changes apply
  synchronously via inheritance.

## 6. Regression tests

- Unit (`motion-foundation.spec.ts`, extended): exit zeroed everywhere;
  Standard reset literals; Subtle/Expressive determinism incl. elastic
  restoration; reduced-motion guards on all mechanisms; theme guard.
- Real browser
  (`apps/showcase-e2e/src/motion-profiles.spec.ts`, new, 9 tests on
  `/motion/lab` with live library CSS): Standard-in-Expressive,
  Standard-in-Off, Expressive-in-Subtle, Subtle-in-Expressive, Off exit,
  attribute-reduced + nested/same-element Expressive, OS emulated
  reduced-motion + Expressive, dynamic profile switching settling
  synchronously. Run: `pnpm nx e2e showcase-e2e -g "nested scopes and reduced
motion"`. First run (2026-12-02): 15/27 green across
  chromium/firefox/webkit with zero contract failures — the 12 failures were
  CSS serialization only (`.15s` vs `150ms`, `.22` vs `0.22`, identical
  values), fixed by normalizing computed serialization in the spec helper;
  all nested-restore and reduced-motion-wins values were behaviorally correct
  in every browser. Re-run after normalization (chromium, 2026-12-02):
  9/9 PASS.

## 7. Motion Lab preservation (no layout work in 04R-A)

No component extracted, no folder reorganized, no layout reimplemented.
Valid corrections stay; the following local defects are registered for
04R-C: profile comparison, Easing Explorer and spatial path, effective
dimensional transform, orbital replay without symbol unmount, stagger,
responsiveness, i18n, inspector with effectively computed parameters. 04R-C
MAY drop `app-docs-page-layout` and conventional docs anatomy while
preserving the institutional shell.

## 8. Validation

- Reviewers (applicable, read-only): compliance PASS 5/5 (normative
  reconciliation); code-quality SHIP with no blockers (profile/accessibility
  contracts); test-engineer PASS on all three items (unit assertions fail
  pre-fix; e2e asserts real computed behavior with robust selectors and no
  arbitrary delays; no threshold/spec weakening); adversarial-qa matrix PASS
  9/9 static cases plus 3 minor wording findings (F-1/F-2/F-3) dispositioned
  as a motion-standard precision fix (structural vs order-dependent guards
  distinguished; reduced-motion load order and theme-include order recorded
  as normative) — the harden-vs-document question on the two (0,1,0) ties is
  left to the maintainer, in-repo order is deterministic.
- Proportional gates: targeted unit spec (22/22), targeted e2e spec (9 tests
  × chromium/firefox/webkit; serialization-normalized), stylelint on touched
  SCSS, eslint, prettier, `check-docs`, `check-translation` PASS.
  `check-token-references` reports one pre-existing error in untracked
  `motion-lab.scss` (`--solaris-lab-track-distance` undefined — file untouched
  by 04R-A, registered for 04R-C). Full `nx test angular` + coverage and
  bundle-budget gates run at 04R-C integration (no production token values
  changed, so no suite impact is expected).
- No invented results: only executed gates are reported; NOT RUN items are
  marked NOT RUN (Sonar per policy; full-suite and `pnpm verify` aggregate
  deferred to 04R-C).

## 9. Files modified

- `docs/standards/showcase-content-standard.md`
- `docs/standards/motion-standard.md`
- `docs/engineering/ai-development-rules.md`
- `docs/quality-and-validation/definition-of-done.md`
- `.opencode/skills/solaris-simplification/SKILL.md`
- `DESIGN.md` (new)
- `packages/angular/src/styles/token/motion/_motion-profiles.scss`
- `packages/angular/src/styles/token/motion/_reduced-motion.scss`
- `packages/angular/src/styles/_theme.scss`
- `packages/angular/src/lib/core/utils/testing/motion-foundation.spec.ts`
- `apps/showcase-e2e/src/motion-profiles.spec.ts` (new)
- `docs/planning/solaris-2.0/DECISIONS.md` (D-REC-001, D-WORKFLOW-001,
  D-SHOWCASE-001, D-RECON-001, D-MOTION-PROFILE-001, D-DESIGN-001,
  D-SIMPL-001)
- `docs/planning/solaris-2.0/phase-04/STATE.md`
- `docs/planning/solaris-2.0/phase-04/artifacts/09-recovery-a.md` (this file)

## 10. Git state and pendencies

- Branch `feature/04-motion-recovery` @ `6ab8536b`; worktree single, no
  detached HEAD; pre-existing `main` stash untouched; nothing staged,
  committed, merged, rebased, or pushed (D-GIT-001).
- Pending 04R-B: independent visual prototype — awaits the maintainer visual
  reference. Pending 04R-C: production integration + QA incl. the §7 defect
  register. Phase 04 NOT declared complete; 04R-A closes here.
