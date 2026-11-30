import path from 'node:path';
import { execSync } from 'node:child_process';
import {
  workspaceRoot,
  fileExists,
  printSummary,
  findFilesRecursive,
} from './shared.mjs';

// Content-based freshness (git), never mtime: an input is stale only when its
// content (committed or dirty) is newer than the generated outputs' content.
// Regenerate with: pnpm icons:build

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

function git(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf-8', shell: true }).trim();
  } catch {
    return null;
  }
}

function rel(p) {
  return path.relative(workspaceRoot, p).split(path.sep).join('/');
}

let missing = false;
for (const name of OUTPUTS) {
  if (!fileExists(path.join(OUT_DIR, name))) {
    errors.push(
      `Generated file missing: ${rel(path.join(OUT_DIR, name))} — run "pnpm icons:build".`,
    );
    missing = true;
  }
}
if (missing) {
  const result = printSummary('Generated Check', errors, warnings);
  process.exitCode = result.errorCount > 0 ? 1 : 0;
  process.exit(process.exitCode);
}

const inputs = [...INPUT_FILES];
for (const dir of INPUT_DIRS) {
  if (!fileExists(dir)) {
    errors.push(`Input dir not found: ${rel(dir)}.`);
  } else {
    inputs.push(...findFilesRecursive(dir, /\.(svg|json|ts)$/, 12));
  }
}
if (errors.length > 0) {
  const result = printSummary('Generated Check', errors, warnings);
  process.exitCode = result.errorCount > 0 ? 1 : 0;
  process.exit(process.exitCode);
}

const dirty = git('git status --porcelain -- .');
if (dirty === null) {
  warnings.push('git status unavailable — generated check skipped.');
} else {
  const dirtyInputs = dirty
    .split('\n')
    .map((r) => r.slice(3).trim().replace(/"/g, ''))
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
    const since = (paths) => {
      const out = git(
        `git log -1 --format=%ct -- ${paths.map((p) => `"${p}"`).join(' ')}`,
      );
      if (!out) return null;
      const n = Number(out.split('\n').pop());
      return Number.isFinite(n) ? n : null;
    };
    const inTs = since([
      'tools/icons/src',
      'tools/icons/meta',
      'tools/icons/build-icons.mjs',
    ]);
    const outTs = since([
      'packages/angular/src/lib/services/icon/icons/generated',
    ]);
    if (inTs === null || outTs === null) {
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
