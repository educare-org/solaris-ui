import { printSummary, readJson, fileExists } from './shared.mjs';
import { execSync } from 'node:child_process';

const errors = [];
const warnings = [];

function runCommand(label, command, required = false) {
  console.log(`\n▶ Running ${label}...`);
  try {
    execSync(command, { stdio: 'inherit', shell: true, timeout: 300000 });
    console.log(`  ✓ ${label} passed`);
    return true;
  } catch (e) {
    const status = e.status !== null ? `exit code ${e.status}` : 'timed out';
    if (required) {
      errors.push(`${label} failed (${status})`);
      console.log(`  ✗ ${label} FAILED`);
    } else {
      warnings.push(`${label} not available (${status}) — skipped`);
      console.log(`  ⚠ ${label} skipped`);
    }
    return false;
  }
}

function runTooling(label, timeoutMs = 300000) {
  const scripts = readJson('package.json').scripts || {};
  const exists = !!scripts[label];

  if (!exists) {
    warnings.push(`${label} is not configured in package.json — skipped`);
    console.log(`\n▶ Running ${label}...`);
    console.log(`  ⚠ ${label} not configured — skipped`);
    return false;
  }

  console.log(`\n▶ Running ${label}...`);
  try {
    execSync(`pnpm ${label}`, {
      stdio: 'inherit',
      shell: true,
      timeout: timeoutMs,
    });
    console.log(`  ✓ ${label} passed`);
    return true;
  } catch (e) {
    errors.push(`${label} failed (exit code ${e.status})`);
    console.log(`  ✗ ${label} FAILED`);
    return false;
  }
}

console.log('\n═══════════════════════════════════════');
console.log('  Solaris UI — Full Verification');
console.log('═══════════════════════════════════════');

runCommand('pnpm run doctor', 'node tools/scripts/doctor.mjs', true);

console.log('\n--- Check Suite ---');
runCommand('pnpm check', 'pnpm check', true);

console.log('\n--- Tooling ---');
runTooling('format:check');
// The Angular unit suite is covered once, with coverage (thresholds
// enforced below). The plain `test` pass runs the remaining projects plus
// the SSR/hydration matrix so the identical Angular suite is not executed
// twice. All signals are preserved: unit (all projects, coverage on
// Angular) + SSR/hydration matrix.
runCommand(
  'unit tests (showcase/design-lab) + SSR matrix',
  'pnpm nx run-many -t test --exclude=angular && pnpm nx run-many -t test:ssr',
  true,
);
runTooling('test:coverage', 600000);
runTooling('build');
runTooling('build:schematics');

console.log('\n--- Bundle Size (needs dist/) ---');
if (fileExists('dist/packages/angular')) {
  runTooling('size-limit');
} else {
  errors.push(
    'dist/packages/angular not found after build — size-limit FAILED (mandatory artifact missing)',
  );
  console.log('  ✗ size-limit FAILED — dist/ not found after build');
}

console.log('\n--- Bundle Evaluation (needs dist/) ---');
runCommand(
  'check:bundle-import',
  'node tools/scripts/check-bundle-import.mjs',
  true,
);
runCommand('package:check', 'node tools/scripts/check-package.mjs', true);

console.log('\n═══════════════════════════════════════');
const result = printSummary('Verification Complete', errors, warnings);

if (errors.length > 0) {
  console.log('\n  ❌ Verification failed — review errors above');
} else {
  console.log('\n  ✅ Verification passed');
}

process.exitCode = result.errorCount > 0 ? 1 : 0;
