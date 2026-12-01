# 08 — Quality & Performance Baseline (Phase 01, read-only)

> Language: English (permanent planning artifact).
> Revision: `develop` HEAD `64017dd2`. All commands run 2026-12-01 in-repo unless noted.
> Master Plan §8 (testing/Sonar) and §13 (DoD/evidence) are the strategic refs; numbers below are measured.

## 1. Full verification (`pnpm verify`, 2026-12-01)

| Gate                                                           | Result             | Evidence                                                                                                                                                  |
| -------------------------------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `doctor`                                                       | PASS               | `artifacts/verify-run.log`                                                                                                                                |
| `check` (lint, tokens, deps, i18n, changesets, bundle-import…) | PASS with warnings | warnings: folder-contract `functions/` drift list (existing components migrate opportunistically); vulnerability-audit warnings (see §4)                  |
| `format:check`                                                 | FAIL → PASS        | initial FAIL listed only the 9 new Phase-01 planning md files; fixed with `prettier --write` (authorized exception); re-run `pnpm nx format:check` EXIT=0 |
| `test` (angular + showcase)                                    | PASS               | 2m26s, `test:ssr` PASS                                                                                                                                    |
| `test:coverage` (fresh, `--skip-nx-cache`)                     | PASS               | §2, `artifacts/coverage-fresh-run.log`                                                                                                                    |
| `build` (angular + showcase production)                        | PASS               | `build:schematics` PASS                                                                                                                                   |
| `size-limit`                                                   | PASS               | 399.79 kB brotlied < 420 kB limit                                                                                                                         |
| `check:bundle-import`                                          | PASS               | no temporal-dead-zone errors                                                                                                                              |
| `package:check`                                                | PASS               | `@educarehq/solaris-ui` 2.2.0, FESM + types + schematics entries verified                                                                                 |

Overall: PASS after the planning-docs formatting fix (which was Phase-01's own doing, not a production regression).

## 2. Coverage, same HEAD (fresh run, v8 provider)

```
Statements : 90.13% (27086/30050)   threshold 85% PASS
Branches   : 83.05% (17250/20769)   threshold 83% PASS (margin 0.05pp — tight)
Functions  : 92.82% (5485/5909)    threshold 85% PASS
Lines      : 92.50% (24743/26747)   threshold 85% PASS
Test Files : 336 passed (336) · Tests: 5873 passed (5873) · Duration 245.69s
```

FACT: matches the Phase-00 historical refs (90.14/83.06/92.82/~92.50, 336 files, 5873 tests) within rounding — the integrated `develop` HEAD preserves the Phase-00 state. Branch margin is thin (83.05 vs 83.00); any branch-coverage regression fails the gate. Filesystem count finds 364 `*.spec.ts` vs 336 executed test files — delta is the excluded `*.ssr.spec.ts` tier plus schematics/showcase specs (OBSERVATION, exact split not chased — low value).

## 3. Bundle

- `size-limit`: 399.79 kB brotlied vs 420 kB limit → 20.21 kB headroom (4.8%). FACT.
- Raw/gzip/Brotli split, per-chart renderer cost, initial vs lazy cost: INVESTIGATE (Phase 02/09 work; `size-limit` reports only the single FESM brotlied number).
- Tree-shaking: `check:bundle-import` PASS (no TDZ); selective icon registry does not exist yet (per `04-icons.md`) — full-registry import cost unmeasured. INVESTIGATE.

## 4. Security / dependencies

- `check:dependencies`: PASS (no issues).
- Vulnerability audit (inside `verify`): warnings only, no high/critical hard errors in the log tail (FULL detail in `verify-run.log` warnings block; non-sensitive summary only — no advisories reproduced here).
- PAT revocation/replacement remains the maintainer's responsibility (untouched, unread).

## 5. Benchmarks (existing, reproducible)

- `tools/benchmarks/recurrence.bench.mjs` (`pnpm bench:recurrence`), 2026-12-01, node v24.18.0 win32/x64 16 cpus: min 13.60ms / median 20.13ms / max 26.93ms, budget 50ms → PASS with ~2.5× headroom. FACT (11 runs).
- No invented performance budgets (per §10 constraint); budgets are set after this baseline (Master Plan §13).

## 6. SonarQube

- NOT RUN — no scanner config, quality profile, gate, or project binding found in-repo; IDE-only per task §10. No cognitive-complexity numbers invented. Required before any merge gate claim (Master Plan §8).

## 7. Test-gap posture (from `13-test-gap-analysis.md`)

Strongest: select, rich-text-editor. Weakest: table keyboard model, SSR/hydration for table/calendar/charts/dialog, locale/theme/zoom switching, input/switch adversarial + focus contracts. No new tests written in Phase 01 (by design).

## Resumo (pt-BR)

Verificação integral PASS após correção de formatação dos próprios artefatos. Cobertura fresca confirma o estado da fase 00 (statements 90,13%, branches 83,05% com margem apertada, functions 92,82%, lines 92,50%; 336 arquivos, 5873 testes). Bundle 399,79 kB brotlied dentro do limite de 420 kB. Benchmark de recorrência com folga de 2,5×. SonarQube NOT RUN. Nenhum teste novo escrito, por desenho da fase.
