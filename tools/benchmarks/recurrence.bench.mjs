import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(`${process.cwd()}/package.json`);
const buildRequire = createRequire(require.resolve('@angular/build'));
const esbuild = buildRequire('esbuild');

const BUDGET_MS = 50;
const WARMUP_RUNS = 3;
const MEASURED_RUNS = 11;

const entry = path.join(
  process.cwd(),
  'packages/angular/src/lib/components/scheduling/calendar/model/recurrence.utils.ts',
);
const tmpDir = fs.mkdtempSync(
  path.join(os.tmpdir(), 'solaris-recurrence-bench-'),
);
const bundle = path.join(tmpDir, 'recurrence.bundle.mjs');

esbuild.buildSync({
  entryPoints: [entry],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node24',
  outfile: bundle,
  logLevel: 'silent',
});

const { expandSolarisRecurrence } = await import(pathToFileURL(bundle).href);

function buildOptions() {
  return {
    start: '2026-10-15T09:00:00-03:00',
    end: '2026-10-15T10:00:00-03:00',
    recurrence: { freq: 'daily', count: 10_000 },
    timeZone: 'America/Sao_Paulo',
    rangeStart: '2026-01-01T00:00:00-03:00',
    rangeEnd: '2060-01-01T00:00:00-03:00',
  };
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

for (let i = 0; i < WARMUP_RUNS; i += 1) {
  expandSolarisRecurrence(buildOptions());
}

const samples = [];
for (let i = 0; i < MEASURED_RUNS; i += 1) {
  const started = performance.now();
  const occurrences = expandSolarisRecurrence(buildOptions());
  samples.push(performance.now() - started);
  if (occurrences.length !== 10_000) {
    console.error(
      `Functional check failed: expected 10000, got ${occurrences.length}`,
    );
    process.exit(2);
  }
}

const result = {
  budgetMs: BUDGET_MS,
  runs: MEASURED_RUNS,
  minMs: Math.min(...samples),
  medianMs: median(samples),
  maxMs: Math.max(...samples),
  environment: {
    node: process.version,
    platform: `${os.platform()}/${os.arch()}`,
    cpus: os.cpus().length,
  },
};

console.log(JSON.stringify(result, null, 2));

if (result.medianMs >= BUDGET_MS) {
  console.error(
    `Over budget: median ${result.medianMs.toFixed(2)}ms >= ${BUDGET_MS}ms`,
  );
  process.exit(1);
}
