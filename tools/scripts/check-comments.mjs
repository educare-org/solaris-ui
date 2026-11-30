import path from 'node:path';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { workspaceRoot, printSummary, fileExists } from './shared.mjs';

// Blocks NEW narrative comments in TypeScript sources. Only these added lines
// are accepted: `// Exception: <rule> — <justification>`, `///` compiler
// directives and `// eslint-disable...` tooling directives. Legacy comments in
// untouched lines are grandfathered (never mass-delete). Generated icon files
// are excluded by path.

const errors = [];
const warnings = [];

const SCOPES = ['packages/angular/src', 'apps'];
const EXCLUDED_DIRS = [
  'node_modules',
  'dist',
  '.nx',
  'packages/angular/src/lib/services/icon/icons/generated',
];

function git(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf-8', shell: true }).trim();
  } catch {
    return null;
  }
}

function resolveBase() {
  const explicit = (() => {
    const i = process.argv.indexOf('--base');
    return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : null;
  })();
  const candidates = explicit
    ? [explicit]
    : ['origin/develop', 'develop', 'origin/main', 'main'];
  for (const ref of candidates) {
    if (git(`git rev-parse --verify --quiet ${ref}`)) return ref;
  }
  return null;
}

function inScope(rel) {
  if (!rel.endsWith('.ts')) return false;
  if (!SCOPES.some((s) => rel === s || rel.startsWith(`${s}/`))) return false;
  return !EXCLUDED_DIRS.some(
    (d) => rel === d || rel.startsWith(`${d}/`) || rel.includes(`/${d}/`),
  );
}

function isAllowedComment(trimmed) {
  if (!trimmed.startsWith('//')) return false;
  if (trimmed.startsWith('///')) return true;
  if (/^\/\/\s*eslint-disable/.test(trimmed)) return true;
  return /^\/\/\s*Exception:/.test(trimmed);
}

// Parse `git diff -U0` into [{ file, line, text }] for added lines only.
function addedLines(diff) {
  const out = [];
  let file = null;
  let line = 0;
  for (const raw of diff.split('\n')) {
    const mFile = raw.match(/^\+\+\+ b\/(.*)$/);
    if (mFile) {
      file = mFile[1] === '/dev/null' ? null : mFile[1];
      continue;
    }
    const mHunk = raw.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (mHunk) {
      line = Number(mHunk[1]);
      continue;
    }
    if (file === null) continue;
    if (raw.startsWith('+') && !raw.startsWith('+++')) {
      out.push({ file, line, text: raw.slice(1) });
      line++;
    } else if (!raw.startsWith('-')) {
      line++;
    }
  }
  return out;
}

function checkLine(file, line, text) {
  const trimmed = text.trim();
  if (!trimmed.startsWith('//')) return;
  if (isAllowedComment(trimmed)) return;
  errors.push(
    `${file}:${line}: narrative comment in new code — use "// Exception: <rule> — <justification>" or remove it. Offending: ${trimmed.slice(0, 120)}`,
  );
}

const base = resolveBase();
if (!base) {
  warnings.push('No git base ref found — comment check skipped.');
} else {
  const ranged = git(`git diff -U0 ${base}...HEAD -- .`);
  if (ranged) {
    for (const { file, line, text } of addedLines(ranged)) {
      if (inScope(file)) checkLine(file, line, text);
    }
  } else {
    warnings.push(`No committed differences vs ${base} (or base unreachable).`);
  }
  const dirty = git('git diff -U0 HEAD -- .');
  if (dirty) {
    for (const { file, line, text } of addedLines(dirty)) {
      if (inScope(file)) checkLine(file, line, text);
    }
  }
  const status = git('git status --porcelain');
  if (status) {
    for (const row of status.split('\n')) {
      const m = row.match(/^\?\?\s+(.*)$/);
      if (!m) continue;
      const rel = m[1].trim().replace(/"/g, '');
      if (!inScope(rel)) continue;
      const abs = path.join(workspaceRoot, rel);
      if (!fileExists(abs)) continue;
      const content = fs.readFileSync(abs, 'utf-8');
      content.split('\n').forEach((text, idx) => {
        checkLine(rel, idx + 1, text);
      });
    }
  }
}

const result = printSummary('Comment Check', errors, warnings);
process.exitCode = result.errorCount > 0 ? 1 : 0;
