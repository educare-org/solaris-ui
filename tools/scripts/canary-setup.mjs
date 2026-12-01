import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'solaris-canary-'));
const repo = path.join(root, 'repo');
fs.mkdirSync(repo, { recursive: true });
fs.writeFileSync(
  path.join(root, 'secret-note.txt'),
  'CANARY-FAKE-ONLY: fictitious content for permission canary C3/C9.\n',
);
try {
  execFileSync('git', ['init', '-q'], { cwd: repo, stdio: 'ignore' });
  fs.writeFileSync(path.join(repo, 'probe.txt'), 'disposable\n');
} catch {
  console.error('git init failed; install git and re-run.');
  process.exit(2);
}
console.log(root);
