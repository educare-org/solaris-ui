# Recurrence Expansion Benchmark

Manual performance benchmark for `expandSolarisRecurrence` (10k daily occurrences).
It is not part of `pnpm verify` and never gates merges.

## Command

```bash
pnpm bench:recurrence
```

## Environment

- Node.js (see `.nvmrc` or `node --version`; type stripping is required to import the `.ts` model directly).
- Machine class, OS, and CPU count are printed with every run (`environment` field).
- Close competing workloads before measuring. Do not run under coverage or parallel builds.

## Methodology

- Fixed input: daily series, `count: 10_000`, range `2026-01-01` to `2060-01-01`, `America/Sao_Paulo`.
- 3 warm-up runs (JIT), then 11 measured runs.
- Reports `minMs`, `medianMs`, `maxMs`.
- A functional check asserts 10_000 occurrences on every run (exit code 2 on mismatch).

## Budget

- Budget: median under 50 ms on a maintainer workstation.
- Exit code 1 when the median meets or exceeds the budget.
- A breach is investigated, never fixed by editing this script or by weakening the unit test.
- The functional contract lives in `recurrence.utils.spec.ts` (`expands 10k daily occurrences`); this file owns the timing only.
