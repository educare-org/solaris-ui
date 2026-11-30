import path from 'node:path';
import fs from 'node:fs';
import {
  workspaceRoot,
  fileExists,
  printSummary,
  findFilesRecursive,
} from './shared.mjs';

// Fails when icon generated sources are older than their inputs.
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

function newestMtime(files) {
  let newest = 0;
  let newestFile = null;
  for (const f of files) {
    try {
      const t = fs.statSync(f).mtimeMs;
      if (t > newest) {
        newest = t;
        newestFile = f;
      }
    } catch {
      errors.push(`Input not found: ${path.relative(workspaceRoot, f)}.`);
    }
  }
  return { newest, newestFile };
}

const inputs = [...INPUT_FILES];
for (const dir of INPUT_DIRS) {
  if (!fileExists(dir)) {
    errors.push(`Input dir not found: ${path.relative(workspaceRoot, dir)}.`);
    continue;
  }
  inputs.push(...findFilesRecursive(dir, /\.(svg|json|ts)$/, 12));
}

const { newest, newestFile } = newestMtime(inputs);
for (const name of OUTPUTS) {
  const out = path.join(OUT_DIR, name);
  if (!fileExists(out)) {
    errors.push(
      `Generated file missing: ${path.relative(workspaceRoot, out)} — run "pnpm icons:build".`,
    );
    continue;
  }
  const outTime = fs.statSync(out).mtimeMs;
  if (newest > 0 && outTime < newest) {
    errors.push(
      `Generated file is stale: ${path.relative(workspaceRoot, out)} is older than ${path.relative(workspaceRoot, newestFile ?? 'inputs')} — run "pnpm icons:build".`,
    );
  }
}

const result = printSummary('Generated Check', errors, warnings);
process.exitCode = result.errorCount > 0 ? 1 : 0;
