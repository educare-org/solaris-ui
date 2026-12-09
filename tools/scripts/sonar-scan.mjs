import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(__dirname, '..', '..');

const PROPERTIES_FILE = 'sonar-project.properties';
const COVERAGE_REPORT = 'coverage/packages/angular/lcov.info';
const PROBE_TIMEOUT_MS = 10000;

function localScannerEntry() {
  return path.join(
    workspaceRoot,
    'node_modules',
    '@sonar',
    'scan',
    'bin',
    'sonar-scanner.js',
  );
}

function installedScannerVersion() {
  try {
    const pkg = JSON.parse(
      fs.readFileSync(
        path.join(
          workspaceRoot,
          'node_modules',
          '@sonar',
          'scan',
          'package.json',
        ),
        'utf-8',
      ),
    );
    return typeof pkg.version === 'string' ? pkg.version : 'unknown';
  } catch {
    return 'unknown';
  }
}

function fail(message, hint) {
  console.error(`\n  Sonar scan FAILED: ${message}`);
  if (hint) {
    console.error(`  ${hint}`);
  }
  process.exitCode = 1;
}

function readPropertyFileValue(content, key) {
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const separator = trimmed.indexOf('=');
    if (separator < 0) {
      continue;
    }
    if (trimmed.slice(0, separator).trim() === key) {
      return trimmed.slice(separator + 1).trim();
    }
  }
  return null;
}

const propertiesPath = path.join(workspaceRoot, PROPERTIES_FILE);
if (!fs.existsSync(propertiesPath)) {
  fail(
    `${PROPERTIES_FILE} not found.`,
    'Restore the analysis configuration before scanning.',
  );
  process.exit(process.exitCode ?? 1);
}
const propertiesContent = fs.readFileSync(propertiesPath, 'utf-8');

// The analyzed version always matches the real released artifact: it is
// read from packages/angular/package.json on every run (root package.json
// is the fallback) and passed explicitly, keeping the server-side New Code
// reference (previous version) coherent. The token below travels
// exclusively via the process environment to the authorized host probed
// at scan time; it is never printed, never written to a versioned file,
// and never interpolated into log or error messages.
const versionSources = [
  path.join(workspaceRoot, 'packages', 'angular', 'package.json'),
  path.join(workspaceRoot, 'package.json'),
];
let projectVersion = null;
for (const versionFile of versionSources) {
  try {
    const pkg = JSON.parse(fs.readFileSync(versionFile, 'utf-8'));
    if (typeof pkg.version === 'string' && pkg.version.trim()) {
      projectVersion = pkg.version.trim();
      break;
    }
  } catch {
    continue;
  }
}
if (!projectVersion) {
  fail(
    'Could not determine the project version from package.json.',
    'Restore the "version" field in packages/angular/package.json (fallback: root package.json) before scanning.',
  );
  process.exit(process.exitCode ?? 1);
}

const host =
  process.env['SONAR_HOST_URL'] ||
  readPropertyFileValue(propertiesContent, 'sonar.host.url') ||
  'http://localhost:9002';
const token = process.env['SONAR_TOKEN'];

if (!token) {
  fail(
    'SONAR_TOKEN is not set.',
    'Create a project token in SonarQube (My Account > Security) and export SONAR_TOKEN. Tokens are never stored in the repository.',
  );
  process.exit(process.exitCode ?? 1);
}

const coveragePath = path.join(workspaceRoot, COVERAGE_REPORT);
let coverageValid = false;
if (fs.existsSync(coveragePath)) {
  const coverageContent = fs.readFileSync(coveragePath, 'utf-8');
  coverageValid =
    coverageContent.trim().length > 0 && coverageContent.includes('SF:');
}
if (!coverageValid) {
  fail(
    `Valid LCOV not available at ${COVERAGE_REPORT}.`,
    'Regenerate coverage with the existing pipeline ("pnpm test:coverage") and retry. Analyses without coverage never count as integration gates.',
  );
  process.exit(process.exitCode ?? 1);
}
console.log(`  Coverage report: ${COVERAGE_REPORT}`);
console.log(`  Project version: ${projectVersion}`);

console.log(`  SonarQube host: ${host}`);

let reachable = false;
try {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  try {
    const response = await fetch(`${host}/api/system/status`, {
      signal: controller.signal,
    });
    reachable = response.status < 500;
  } finally {
    clearTimeout(timer);
  }
} catch {
  reachable = false;
}

if (!reachable) {
  fail(
    `SonarQube server is unreachable at ${host}.`,
    'Start the local server (docker compose --env-file .env.sonar -f docker-compose.sonar.yml up -d, requires owner authorization) or set SONAR_HOST_URL to an authorized instance. A missing server never counts as a passed analysis.',
  );
  process.exit(process.exitCode ?? 1);
}

const scannerEntry = process.env['SONAR_SCANNER_BIN'] ?? localScannerEntry();
if (!process.env['SONAR_SCANNER_BIN'] && !fs.existsSync(scannerEntry)) {
  fail(
    'Local scanner not found in node_modules/@sonar/scan.',
    'Run "pnpm install" to install the pinned @sonar/scan devDependency. The scan never downloads indeterminate versions.',
  );
  process.exit(process.exitCode ?? 1);
}
// The scanner entry is a Node script, so it is executed with the current
// Node runtime on every platform (no shell, no .CMD indirection).
// sonar.qualitygate.wait is the officially supported gate mechanism: the
// scanner polls the server-side Quality Gate after the analysis is
// processed and exits non-zero when the gate fails, so this script doubles
// as the integration gate — a red gate is a failed scan, never a silent pass.
const analysisArgs = [
  `-Dsonar.host.url=${host}`,
  `-Dsonar.projectVersion=${projectVersion}`,
  '-Dsonar.qualitygate.wait=true',
  '-Dsonar.qualitygate.timeout=300',
];
const command = process.env['SONAR_SCANNER_BIN'] ?? process.execPath;
const args = process.env['SONAR_SCANNER_BIN']
  ? [...analysisArgs]
  : [scannerEntry, ...analysisArgs];

console.log(
  `\n  Running analysis with @sonar/scan ${installedScannerVersion()} (local)...`,
);
const result = spawnSync(command, args, {
  cwd: workspaceRoot,
  stdio: 'inherit',
  env: {
    ...process.env,
    SONAR_HOST_URL: host,
    SONAR_TOKEN: token,
  },
});

if (result.error) {
  fail(
    `Could not launch the scanner (${result.error.message}).`,
    'Run "pnpm install" to restore node_modules, or set SONAR_SCANNER_BIN to a local sonar-scanner executable.',
  );
  process.exit(process.exitCode ?? 1);
}

if (result.status !== 0) {
  fail(
    `Scanner exited with code ${result.status}.`,
    'Review the scanner output above; fix prerequisites or server-side project setup and retry.',
  );
  process.exit(process.exitCode ?? 1);
}

console.log(
  '\n  Sonar analysis completed and the Quality Gate result was awaited.',
);
console.log(
  '  Review results in the SonarQube UI (Quality Gate status above).',
);
