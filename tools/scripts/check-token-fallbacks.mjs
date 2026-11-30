import path from 'node:path';
import fs from 'node:fs';
import {
  workspaceRoot,
  fileExists,
  printSummary,
  findFilesRecursive,
  readFileSafe,
} from './shared.mjs';

// Enforces the reconciled token rule: var(--solaris-*, <fallback>) is only
// accepted when the fallback is itself a var() reference (token-to-token
// chain) or when the site is registered in the justification baseline
// (tools/config/token-fallback-baseline.json). Raw-value fallbacks outside
// the baseline block CI. Run with --dump-baseline to print the current
// inventory (review before saving it as the new baseline).

const errors = [];
const warnings = [];

const DUMP = process.argv.includes('--dump-baseline');
const BASELINE_PATH = path.join(
  workspaceRoot,
  'tools',
  'config',
  'token-fallback-baseline.json',
);

function stripScssComments(content) {
  return content.replace(/\/\*[\s\S]*?\*\//g, '');
}

// Yields { token, fallback, index } for every var(--solaris-*, ...) call,
// honouring nested parentheses and multi-line calls.
function* findFallbacks(content) {
  let i = 0;
  while (i < content.length) {
    const start = content.indexOf('var(', i);
    if (start === -1) return;
    let depth = 0;
    let j = start + 4;
    for (; j < content.length; j++) {
      if (content[j] === '(') depth++;
      else if (content[j] === ')') {
        if (depth === 0) break;
        depth--;
      }
    }
    if (j >= content.length) return;
    const inner = content.slice(start + 4, j);
    // Split on the first top-level comma.
    let d2 = 0;
    let comma = -1;
    for (let k = 0; k < inner.length; k++) {
      if (inner[k] === '(') d2++;
      else if (inner[k] === ')') d2--;
      else if (inner[k] === ',' && d2 === 0) {
        comma = k;
        break;
      }
    }
    if (comma !== -1) {
      const token = inner.slice(0, comma).trim().replace(/\s+/g, ' ');
      const fallback = inner
        .slice(comma + 1)
        .trim()
        .replace(/\s+/g, ' ');
      if (/^--solaris-[\w-]+$/.test(token)) {
        yield { token, fallback };
      }
    }
    i = j + 1;
  }
}

const roots = [
  path.join(workspaceRoot, 'packages/angular/src/lib'),
  path.join(workspaceRoot, 'packages/angular/src/styles'),
  path.join(workspaceRoot, 'apps'),
];

const current = new Map(); // key -> { file, token, fallback }
for (const root of roots) {
  for (const file of findFilesRecursive(root, /\.scss$/, 14)) {
    const content = stripScssComments(readFileSafe(file) ?? '');
    for (const { token, fallback } of findFallbacks(content)) {
      const rel = path.relative(workspaceRoot, file).split(path.sep).join('/');
      current.set(`${rel} :: ${token} :: ${fallback}`, {
        file: rel,
        token,
        fallback,
      });
    }
  }
}

if (DUMP) {
  console.log(JSON.stringify({ sites: [...current.keys()].sort() }, null, 2));
  process.exit(0);
}

let baseline = { sites: [] };
if (fileExists(BASELINE_PATH)) {
  try {
    baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf-8'));
  } catch {
    errors.push(
      `Cannot parse baseline ${path.relative(workspaceRoot, BASELINE_PATH)} — fix or regenerate with --dump-baseline.`,
    );
  }
}
const allowed = new Set(baseline.sites ?? []);

for (const [key, site] of current) {
  if (site.fallback.startsWith('var(')) continue; // token-to-token chain
  if (!allowed.has(key)) {
    errors.push(
      `Raw token fallback without justification: ${site.file} — var(${site.token}, ${site.fallback}). Register it in tools/config/token-fallback-baseline.json with rationale or replace it with an approved token.`,
    );
  }
}

for (const key of allowed) {
  if (!current.has(key)) {
    warnings.push(
      `Baseline entry no longer found in sources (remove it from the baseline): ${key}.`,
    );
  }
}

const result = printSummary('Token Fallback Check', errors, warnings);
process.exitCode = result.errorCount > 0 ? 1 : 0;
