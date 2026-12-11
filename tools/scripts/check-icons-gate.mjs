import { execFileSync } from 'node:child_process';
import path from 'node:path';

import { workspaceRoot } from './shared.mjs';

// Thin CI wrapper: forwards --base (and any other gate flags) to the
// read-only contribution gate. The gate compiles the worktree collection
// once, base sources once per compared concept, and strict-conformance
// findings reuse the compiled representation (no recompilation per
// finding). run-checks --skip check-icons-gate opts out locally, but the
// skip is ignored under GITHUB_ACTIONS so the mandatory CI gate still
// runs. Without an explicit --base, the gate prefers the CI event base
// (pull-request base SHA, push before SHA) over origin/develop, so the
// worktree is never compared with itself; fetch-depth 0 keeps the base
// available and a missing base fails the gate explicitly.
const args = process.argv.slice(2);

try {
  execFileSync(
    process.execPath,
    [path.join(workspaceRoot, 'tools', 'icons', 'icons-gate.mjs'), ...args],
    { stdio: 'inherit' },
  );
} catch (error) {
  const status = /** @type {{ status?: unknown }} */ (
    /** @type {unknown} */ (error)
  ).status;
  process.exitCode = typeof status === 'number' ? status : 1;
}
