import { exec, execFileSync } from 'node:child_process';
import path from 'node:path';
import { workspaceRoot } from './shared.mjs';

const args = process.argv.slice(2);

function flagValue(name) {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : null;
}

const base = flagValue('--base');
const skip = new Set(
  (flagValue('--skip') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
);

const nodeSteps = [
  'check-workspace',
  'check-package-manager',
  'check-scripts',
  'check-docs',
  'check-dependencies',
  'check-token-references',
  'check-translation',
  'check-token-fallbacks',
  'check-contrast',
  'check-comments',
  'check-generated',
];

const changesetArgs = base ? ['--base', base] : [];
const pnpmSteps = ['lint:scss', 'lint', 'typecheck'];

let failed = false;

function runNode(script, scriptArgs = []) {
  const scriptPath = path.join(
    workspaceRoot,
    'tools',
    'scripts',
    `${script}.mjs`,
  );
  console.log(`\n▶ ${script}`);
  try {
    execFileSync(process.execPath, [scriptPath, ...scriptArgs], {
      stdio: 'inherit',
      cwd: workspaceRoot,
      timeout: 300000,
    });
  } catch {
    failed = true;
  }
}

function runPnpmAsync(script) {
  console.log(`\n▶ pnpm ${script} (parallel static check)`);
  return new Promise((resolve) => {
    exec(
      `pnpm ${script}`,
      {
        cwd: workspaceRoot,
        shell: true,
        timeout: 300000,
        maxBuffer: 64 * 1024 * 1024,
      },
      (error, stdout, stderr) => {
        if (stdout) {
          process.stdout.write(stdout);
        }
        if (stderr) {
          process.stderr.write(stderr);
        }
        if (error) {
          failed = true;
          console.log(`\n  ❌ pnpm ${script} FAILED`);
        } else {
          console.log(`\n  ✅ pnpm ${script} passed`);
        }
        resolve();
      },
    );
  });
}

for (const step of nodeSteps) {
  if (skip.has(step)) continue;
  runNode(step);
}

if (!skip.has('check-changeset')) {
  runNode('check-changeset', changesetArgs);
}

if (skip.has('check-icons-gate') && process.env['GITHUB_ACTIONS'] === 'true') {
  console.log('\n▶ check-icons-gate (mandatory in CI — ignoring --skip)');
}
if (!skip.has('check-icons-gate') || process.env['GITHUB_ACTIONS'] === 'true') {
  runNode('check-icons-gate', changesetArgs);
}

if (!skip.has('check-vulnerabilities')) {
  runNode('check-vulnerabilities');
}

const pendingPnpmSteps = pnpmSteps.filter((step) => !skip.has(step));
if (pendingPnpmSteps.length > 0) {
  // The static checks are independent (distinct tools and inputs), so they
  // run concurrently; output is replayed per step and any failure still
  // fails the suite. Timeouts and failure semantics are unchanged.
  await Promise.all(pendingPnpmSteps.map((step) => runPnpmAsync(step)));
}

if (!skip.has('validate-component')) {
  runNode('validate-component');
}

if (failed) {
  console.log('\n  ❌ Checks failed — review errors above');
  process.exitCode = 1;
} else {
  console.log('\n  ✅ All checks passed');
}
