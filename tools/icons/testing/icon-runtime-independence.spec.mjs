import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const RUNTIME_DIR = path.join(
  process.cwd(),
  'packages',
  'angular',
  'src',
  'lib',
  'services',
  'icon',
  'runtime',
);

describe('canonical icon runtime boundary', () => {
  it('stays framework-independent: no Angular, DOM, or browser globals', () => {
    const sources = fs
      .readdirSync(RUNTIME_DIR)
      .filter((entry) => entry.endsWith('.ts') && !entry.endsWith('.spec.ts'))
      .map((entry) => ({
        entry,
        source: fs.readFileSync(path.join(RUNTIME_DIR, entry), 'utf-8'),
      }));
    expect(sources.length).toBeGreaterThan(0);
    for (const { entry, source } of sources) {
      expect(source, entry).not.toMatch(/@angular\//);
      expect(source, entry).not.toMatch(/\bdocument\./);
      expect(source, entry).not.toMatch(/\bwindow\./);
      expect(source, entry).not.toMatch(
        /HTMLElement|DOMParser|localStorage|navigator\./,
      );
      expect(source, entry).not.toMatch(/\.spec\.ts/);
    }
  });

  it('exposes resolution, registry, and freeze helpers from one entrypoint', () => {
    const index = fs.readFileSync(path.join(RUNTIME_DIR, 'index.ts'), 'utf-8');
    for (const name of [
      'resolveIconVariant',
      'resolveRegisteredIcon',
      'isKnownConceptName',
      'SolarisIconRenderRegistry',
      'deepFreezeRenderConcept',
      'isPreparedRenderConcept',
      'prepareRenderConcept',
    ]) {
      expect(index, name).toContain(name);
    }
  });
});
