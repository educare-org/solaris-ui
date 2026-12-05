# Motion Lab — Structure Handoff for External Review (2026-12-05)

> Purpose: give an INDEPENDENT agent everything needed to analyze the current
> Motion Lab structure without prior context. Read-only brief — propose changes,
> do not apply them. Status of every claim below is evidenced; re-verify before
> citing.
>
> Language of this artifact: English (permanent planning artifact).
> Maintainer communication stays in Brazilian Portuguese (pt-BR).

## 1. Where you are

- Repo root (session must start here): `F:/Desenvolvimento/Framework/projects/solaris-ui`
- Branch: `feature/04-motion-recovery`, HEAD `8ccf1e84` (Slider surface + Segmented commits).
- Working set: UNCOMMITTED (`git status --short` shows `M` + `??` only, staging empty).
  D-GIT-001 is in force: no add/commit/amend/merge/rebase/reset/stash/clean/tag/push/publish.
  Do not run any of them. Proposals only.
- Live state lives in `docs/planning/solaris-2.0/phase-04/STATE.md` (packet
  `P04-LAB-REFACTOR` + incident + verify records) and `../DECISIONS.md`.
  File state wins over any chat history.

## 2. File inventory (line counts measured 2026-12-05)

Page root: `apps/showcase/src/app/pages/motion-lab/`

| File                                                 | Lines | Role                                                                                                                              |
| ---------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------- |
| `component/motion-lab.ts`                            | 2037  | Showcase wiring ONLY: signals, lifecycle, WAAPI playback engine, DOM glue. No exported types/utils.                               |
| `component/motion-lab.html`                          | 1066  | 6 study stages + inspector + timeline + transport + notes/reference. `data-testid` attributes are contract (unit + e2e pin them). |
| `component/motion-lab.scss`                          | 1157  | Token-only styles (`--solaris-*`, no raw values). BEM `motion-lab__*`.                                                            |
| `model/motion-lab.data.ts`                           | 248   | Data only: types, consts, code snippets. No Angular imports (only `import type`).                                                 |
| `functions/motion-lab-curves.ts`                     | 70    | Pure: bezier clamp/update/css, progress bisection, duration parsing.                                                              |
| `functions/motion-lab-export.ts`                     | 109   | Pure: production vs experimental reference builders.                                                                              |
| `functions/motion-lab-geometry.ts`                   | 69    | NEW this session. Pure: named curve-editor geometry + path/handle/pointer math.                                                   |
| `functions/motion-lab-timeline.ts`                   | 119   | NEW this session. Pure: clamps, totals, stagger bars, cursor.                                                                     |
| `testing/motion-lab.spec.ts`                         | 623   | Component specs (35 tests incl. 3 added this session).                                                                            |
| `functions/motion-lab-geometry.spec.ts`              | 80    | NEW. 5 tests.                                                                                                                     |
| `functions/motion-lab-timeline.spec.ts`              | 165   | NEW. 6 tests incl. edge cases.                                                                                                    |
| `translation/{pt-BR,en-US,es-419}.json` + `index.ts` | —     | Triple locale, identical key sets (enforced).                                                                                     |

Adjacent production file touched (authorized shared-infra exception
D-CODEBLOCK-THEME-001): `packages/angular/src/lib/components/data-display/code-block/component/code-block.component.ts` (880 lines) + its spec.

## 3. Folder-contract compliance (verified)

- `component/`: single exported class (wiring). No exported types/functions.
- `model/`: `import type` only. No Angular values, no browser globals.
- `functions/`: zero `@angular/` imports, zero `document/window/localStorage/sessionStorage/navigator`
  (only `Math`/`Number`/`Intl`, which the validator permits). Verified via grep + `pnpm check` (`validate-component`, `check-comments`).
- `translation/`: pt-BR + en-US + es-419, parity enforced by `check-translation` + contract spec.
- Comments: only canonical `// Exception: <rule> — <justification>` single-line form
  (`check-comments.mjs` enforces `^//\s*Exception:` on added lines). No `NOSONAR`, no suppressions.

## 4. What changed in this working set (two layers — do not conflate)

### 4a. Pre-existing P04-FINAL polish (maintainer-authorized, predates this session)

Obsidian/Light tonal refs via lab-scoped `--solaris-lab-*` roles, tabs-in-workspace, compact inspector,
profile comparison table, Slider `surface` + Segmented `plain/uniform` adoption, semantic status dot,
isolated demos, Code Block theme-reactivity fix + regression test, `Intl` numeric formatting,
translation parity, one changeset. Uncommitted: `DESIGN.md`, e2e spec, translations, code-block files,
`artifacts/13-motion-lab-final-polish.md`, `.changeset/code-block-theme-reactivity.md`.

### 4b. This session (structure + Sonar/quality follow-ups, behavior-preserving)

1. Extracted `motion-lab-geometry.ts` + `motion-lab-timeline.ts` (+ specs): curve magic numbers
   (`252/159/31/202/111/66`) replaced by named geometry; timeline math, clamps (`100..800`,
   `10..100`), `speed === 0` and `total === NaN` guards.
2. `motion-lab.ts`: cached `Intl.NumberFormat` per locale with invalidation on locale change;
   `cancelStageAnimations()` scoped from `'*'` to owned WAAPI producers; `applyOverride/clearOverride`
   consolidated; `NgTemplateOutlet` readout (`track kind + label`); `void` on floating promises
   (`navigateByUrl`, `allSettled().then`); removed dead `setSpeed/setDuration/setJourney`
   (superseded by `onSpeedChange/onDurationCommit/onJourneyCommit`; zero references);
   `catch { continue; }` replaced by `// Exception:` best-effort catches; complexity splits
   (`preparePlaybackPosition`, `layoutTrack/paintScaleNote/queueJourneyRetry`, per-mode
   `append*Entries` + `interactionStateLabel`); constructor split into setup methods
   (`setupLocaleRefresh/setupLabLifecycle/setupReducedMotionSources/setupViewportListeners/setupLabTeardown`).
3. `motion-lab.html`: 3 inspector readouts deduplicated via `ng-template #readoutRows`.
4. `motion-lab.scss`: 3 dead/leak rules removed (no visual effect):
   `.inspector-field label`, `.reference solaris-collapsible`, `.transport .btn`
   (button directive uses `data-*`; no `.btn` exists in the DOM).
5. `code-block.component.ts`: `void` on `handleCopy()` and highlight `result.then`
   (precedent: `button.directive.ts` `void this.handleActionClick`); constructor split into
   `setupSelectedCommandSync/setupExpandedSync/setupHighlighting/setupThemeReactivity`.
6. Tests: `clamp*` NaN/Infinity guards, `speed=0`, `total=NaN`, stagger-cap equality (10 == 6),
   fill clamps 0/100, scale-invariant pointer mapping, component clamp/override-scope/readout tests.
7. `prettier --write` scoped to the 6 drifted files (see §6).

## 5. What was deliberately NOT changed (with rationale)

- Profile comparison `<table>` NOT migrated to `solaris-table`: the table component is a full data
  grid (columns/sort/selection models); the lab table is a static 4×4 display. YAGNI.
- 7× "assign to readonly" findings (two-way bindings onto `readonly` signals) NOT "fixed":
  classified FALSE POSITIVE. Angular compiles `[(x)]="sig"` to `sig.set()`, never reassignment;
  build + typecheck + e2e (which exercise all 7) are green, and the pattern is repo-wide
  convention (e.g. `table-showcase.ts:196` `protected readonly sort = signal(...)` + `[(sort)]="sort"`).
  Changing it would diverge 30+ files for zero gain.
- Status pill, multitrack bars, curve editor, readout `<dl>`: bespoke or simpler than any lib
  equivalent (badge lacks live-region semantics; progress lacks positioned bars; no description-list
  component exists). Only consolidation with merit — ghost-button groups → `segmented-control` —
  is BLOCKED on layout (segmented is single-axis, no wrap; grids are 2-col + wrapping subnavs,
  320px viewport covered by e2e) and on R3-approved visuals. Logged as follow-up, not actioned.

## 6. Validation evidence (commands + results)

- `pnpm check` → PASS (workspace, deps, tokens, translation, comments, lint, typecheck,
  validate-component; 117 pre-existing non-fatal warnings; vulnerabilities are pre-existing advisories).
- `pnpm nx test showcase --coverage=false` → 20 files / **147 passed**.
- `pnpm nx test angular --coverage=false` → 338 files / **5938 passed**.
- `pnpm verify` (full: doctor + check + format:check + test + test:ssr + coverage + build +
  schematics + size-limit + bundle checks) → all PASS except `format:check` (6 files drift,
  partly pre-existing P04-FINAL, partly this session); resolved via scoped `prettier --write`;
  revalidated `format:check` PASS + unit 147/147 + `check-comments` PASS.
  Bundle: **401.18 / 420 kB** Brotli.
- E2E `motion-lab.spec.ts` full matrix (chromium+firefox+webkit): **106/108**, plus **6/6** on
  isolated reruns of the 2 webkit `scrollIntoViewIfNeeded` stability flakes (environmental,
  same family as the earlier `pause-motion` detached-node flake). No failure reproduces in isolation.
- Independent reviews (subagents, read-only): code-quality SHIP, compliance PASS, test-engineer
  initial FAIL → resolved by the edge tests in §4b.6.
- Sonar: IDE-only, UNVERIFIED gate per `docs/quality-and-validation/sonar-policy.md`
  (no binding/scanner in repo). Findings treated as quality input; maintainer IDE re-check pending.

## 7. Known incident (recovered, no loss — process note)

During the approved SCSS-split attempt, line-number-based slicing plus `git show HEAD:… > file`
(PowerShell UTF-16 redirect) overwrote `motion-lab.scss` with the committed version, discarding
that file's uncommitted working set. Recovered via rewrite from the full file content read earlier
in-session + the 3 known deletions; verified by diff shape, `stylelint`, unit 147/147, and the e2e
matrix above. Lessons recorded in STATE.md: never shell-redirect over a dirty tree; future splits
by selector anchors, not line numbers. The SCSS partial split (Phase A) is PAUSED pending
maintainer approval; the approved detailed plan (Phase A partials list + Phase B
curve-editor/timeline/inspector children with I/O contracts) is in chat history, not yet executed.

## 8. How to verify (cheapest to dearest)

1. `git status --short --branch` — expect `M` + `??` only, no staging, branch `feature/04-motion-recovery`.
2. `node tools/scripts/check-comments.mjs` — expect "No issues found".
3. `pnpm exec prettier --check <changed files>` — expect clean.
4. `pnpm nx test showcase --coverage=false` — expect 20/147.
5. `pnpm nx e2e showcase-e2e --grep="motion-lab"` — expect 108/108 modulo webkit flakes; rerun any
   `scrollIntoView`/detached-node failure in isolation before calling it a regression.
6. Full: `pnpm verify` (~30 min).

## 9. Constraints for your analysis

- Propose, do not implement. No git writes of any kind.
- Do not propose: commits/pushes, threshold/contract weakening, `NOSONAR`/suppressions,
  new dependencies, public API changes, visual redesign (R3 reference is vigente), route/IA changes.
- Line count is an auxiliary signal, never an approval criterion (per `solaris-simplification`).
- Splits must follow responsibility seams (`solaris-code-review`: split by job, never by line count);
  the pending Phase A/B plan in chat history is the reference — critique or refine it.
