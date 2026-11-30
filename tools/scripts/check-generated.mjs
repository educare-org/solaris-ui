import path from 'node:path';
import { execSync } from 'node:child_process';
import { workspaceRoot, fileExists, printSummary } from './shared.mjs';

const errors = [];
const warnings = [];

const INPUT_DIRS = [
  path.join(workspaceRoot, 'tools', 'icons', 'src'),
  path.join(workspaceRoot, 'tools', 'icons', 'meta'),
];
const INPUT_FILES = [
  path.join(workspaceRoot, 'tools', 'icons', 'build-icons.mjs'),
];
const OUT_DIR = path.join(
  workspaceRoot,
  'packages',
  'angular',
  'src',
  'lib',
  'services',
  'icon',
  'icons',
  'generated',
);
const OUTPUTS = [
  'solaris-icons-generated.ts',
  'solaris-icons-metadata.ts',
  'solaris-icons-solid-svg.ts',
  'solaris-icons-duotone-svg.ts',
];

function runGit(command) {
  try {
    return execSync(command, { encoding: 'utf-8', shell: true }).trim();
  } catch {
    return null;
  }
}

function rel(p) {
  return path.relative(workspaceRoot, p).split(path.sep).join('/');
}

function quotePaths(paths) {
  return paths.map((p) => `"${p}"`).join(' ');
}

function fail() {
  const result = printSummary('Generated Check', errors, warnings);
  process.exitCode = result.errorCount > 0 ? 1 : 0;
  process.exit(process.exitCode);
}

for (const name of OUTPUTS) {
  if (!fileExists(path.join(OUT_DIR, name))) {
    errors.push(
      `Generated file missing: ${rel(path.join(OUT_DIR, name))} — run "pnpm icons:build".`,
    );
  }
}
if (errors.length > 0) fail();

for (const file of INPUT_FILES) {
  if (!fileExists(file)) {
    errors.push(`Input not found: ${rel(file)}.`);
  }
}
for (const dir of INPUT_DIRS) {
  if (!fileExists(dir)) {
    errors.push(`Input dir not found: ${rel(dir)}.`);
  }
}
if (errors.length > 0) fail();

const status = runGit('git status --porcelain -- .');
if (status === null) {
  warnings.push('git status unavailable — generated check skipped.');
} else {
  const dirtyInputs = status
    .split('\n')
    .map((row) => row.slice(3).trim().replaceAll('"', ''))
    .filter(
      (f) =>
        f.startsWith('tools/icons/src/') ||
        f.startsWith('tools/icons/meta/') ||
        f === 'tools/icons/build-icons.mjs',
    );
  if (dirtyInputs.length > 0) {
    errors.push(
      `Uncommitted icon inputs require "pnpm icons:build" + review: ${dirtyInputs.join(', ')}.`,
    );
  } else {
    const inLog = runGit(
      'git log -1 --format=%ct -- ' +
        quotePaths([
          'tools/icons/src',
          'tools/icons/meta',
          'tools/icons/build-icons.mjs',
        ]),
    );
    const outLog = runGit(
      'git log -1 --format=%ct -- ' +
        quotePaths(['packages/angular/src/lib/services/icon/icons/generated']),
    );
    const inTs = inLog ? Number(inLog) : null;
    const outTs = outLog ? Number(outLog) : null;
    if (
      inTs === null ||
      outTs === null ||
      !Number.isFinite(inTs) ||
      !Number.isFinite(outTs)
    ) {
      warnings.push(
        'git history unavailable for icon inputs/outputs — generated check skipped.',
      );
    } else if (inTs > outTs) {
      errors.push(
        'Icon inputs changed after the last generated rebuild — run "pnpm icons:build" and review the diff.',
      );
    }
  }
}

const result = printSummary('Generated Check', errors, warnings);
process.exitCode = result.errorCount > 0 ? 1 : 0;
