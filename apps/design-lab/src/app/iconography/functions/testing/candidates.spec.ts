import { describe, expect, it } from 'vitest';

import {
  SOLARIS_BUILT_IN_ICONS,
  SOLARIS_DUOTONE_SVG,
  SOLARIS_SOLID_SVG,
} from '@solaris-ui/angular';
import {
  CANDIDATE_SOURCES,
  loadIconCandidates,
  type CandidateFetcher,
} from '../../icon-candidates';
import type { IconCandidate } from '../../model/icon-candidate.model';
import {
  availableCandidateVariants,
  parseCandidateArtwork,
  validateCandidateFile,
} from '../candidates';
import {
  DUOTONE_FIXTURE,
  OUTLINE_FIXTURE,
  OUTLINE_ONLY_IDS,
  SOLID_FIXTURE,
  candidateFileTree,
} from './candidate-fixtures';

const EXPECTED_IDS = [
  'search',
  'home',
  'settings',
  'user',
  'notification',
  'folder',
  'calendar',
  'heart',
  'security',
  'lock',
  'download',
  'plus',
  'check',
  'x',
  'chevron-down',
  'right-arrow',
  'trash',
  'file-text',
];

const OUTLINE_ONLY = OUTLINE_ONLY_IDS;

function byId(candidates: readonly IconCandidate[], id: string): IconCandidate {
  const found = candidates.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`Missing candidate: ${id}`);
  return found;
}

function stubFetcher(
  files: Readonly<Record<string, string>>,
): CandidateFetcher {
  return async (url: string) => files[url] ?? null;
}

function fullTree(): Record<string, string> {
  return candidateFileTree(CANDIDATE_SOURCES.map((source) => source.id));
}

describe('icon candidate pilot scope', () => {
  it('covers exactly the 18 authorized concepts', () => {
    expect(CANDIDATE_SOURCES.map((source) => source.id)).toEqual(EXPECTED_IDS);
  });

  it('documents every concept without duplicating inferable metadata', () => {
    for (const source of CANDIDATE_SOURCES) {
      expect(source.notes.concept.length).toBeGreaterThan(0);
      expect(source.notes.notes.length).toBeGreaterThan(0);
      expect(Object.keys(source.notes).sort()).toEqual(
        OUTLINE_ONLY_IDS.includes(source.id)
          ? ['concept', 'notes', 'provenance', 'treatment', 'variants']
          : [
              'concept',
              'notes',
              'provenance',
              'secondary',
              'treatment',
              'variants',
            ],
      );
      expect(source.notes.provenance).toBe(
        'Solaris Design Lab iconography pilot',
      );
      expect(['preserved', 'refined', 'redesigned', 'new']).toContain(
        source.notes.treatment,
      );
    }
  });

  it('keeps settings distinct from gear', () => {
    expect(
      SOLARIS_BUILT_IN_ICONS.some((icon) => icon.name === 'settings'),
    ).toBe(true);
    const settings = CANDIDATE_SOURCES.find(
      (source) => source.id === 'settings',
    );
    expect(settings?.notes.concept.toLowerCase()).toContain('slider');
  });

  it('presents heart as a new concept incorporated into the registry', () => {
    expect(SOLARIS_BUILT_IN_ICONS.some((icon) => icon.name === 'heart')).toBe(
      true,
    );
  });
});

describe('candidate loader', () => {
  it('infers variant availability from the canonical files', async () => {
    const { candidates, issues } = await loadIconCandidates(
      stubFetcher(fullTree()),
    );

    expect(issues).toEqual([]);
    expect(candidates.map((candidate) => candidate.id)).toEqual(EXPECTED_IDS);
    for (const candidate of candidates) {
      expect(candidate.outline.primary.length).toBeGreaterThan(0);
      expect(candidate.outline.secondary).toHaveLength(0);
      expect(candidate.outline.fileStroke).toBe(1.75);
    }
    for (const id of OUTLINE_ONLY) {
      const candidate = byId(candidates, id);
      expect(candidate.solid).toBeUndefined();
      expect(candidate.duotone).toBeUndefined();
      expect(availableCandidateVariants(candidate)).toEqual(['outline']);
    }
    expect(byId(candidates, 'search').solid).toBeUndefined();
    expect(byId(candidates, 'download').solid).toBeUndefined();
    expect(
      byId(candidates, 'download').duotone?.secondary.length,
    ).toBeGreaterThan(0);
    expect(
      byId(candidates, 'search').duotone?.secondary.length,
    ).toBeGreaterThan(0);
    expect(byId(candidates, 'home').solid?.secondary).toHaveLength(0);
  });

  it('never fetches variants missing from the icon manifest', async () => {
    const requested: string[] = [];
    const fetcher: CandidateFetcher = async (url: string) => {
      requested.push(url);
      const files = fullTree();
      return files[url] ?? null;
    };
    const { issues } = await loadIconCandidates(fetcher);
    expect(issues).toEqual([]);
    for (const url of requested) {
      expect(url).not.toContain('search/solid.svg');
      expect(url).not.toContain('download/solid.svg');
      expect(url).not.toContain('plus/solid.svg');
      expect(url).not.toContain('plus/duotone.svg');
      expect(url).not.toContain('check/solid.svg');
      expect(url).not.toContain('check/duotone.svg');
      expect(url).not.toContain('x/solid.svg');
      expect(url).not.toContain('x/duotone.svg');
      expect(url).not.toContain('chevron-down/solid.svg');
      expect(url).not.toContain('chevron-down/duotone.svg');
      expect(url).not.toContain('right-arrow/solid.svg');
      expect(url).not.toContain('right-arrow/duotone.svg');
    }
    const outlineCount = requested.filter((url) =>
      url.endsWith('/outline.svg'),
    ).length;
    expect(outlineCount).toBe(18);
  });

  it('skips concepts without a required outline and reports them', async () => {
    const files = fullTree();
    delete files['icon-candidates/heart/outline.svg'];
    const { candidates, issues } = await loadIconCandidates(stubFetcher(files));

    expect(candidates.map((candidate) => candidate.id)).not.toContain('heart');
    expect(issues).toEqual(['heart: missing required outline.svg.']);
  });

  it('treats missing optional variants as unavailable without issues', async () => {
    const files = fullTree();
    delete files['icon-candidates/home/solid.svg'];
    delete files['icon-candidates/home/duotone.svg'];
    const { candidates, issues } = await loadIconCandidates(stubFetcher(files));

    expect(byId(candidates, 'home').solid).toBeUndefined();
    expect(byId(candidates, 'home').duotone).toBeUndefined();
    expect(issues).toEqual([]);
  });

  it('rejects invalid optional variants while keeping the outline', async () => {
    const files = {
      ...fullTree(),
      'icon-candidates/home/duotone.svg': OUTLINE_FIXTURE,
    };
    const { candidates, issues } = await loadIconCandidates(stubFetcher(files));

    expect(byId(candidates, 'home').duotone).toBeUndefined();
    expect(issues.length).toBeGreaterThan(0);
  });
});

describe('candidate file validation', () => {
  it('accepts well-formed outline, solid and duotone art', () => {
    for (const [variant, raw] of [
      ['outline', OUTLINE_FIXTURE],
      ['solid', SOLID_FIXTURE],
      ['duotone', DUOTONE_FIXTURE],
    ] as const) {
      expect(validateCandidateFile(`${variant}.svg`, variant, raw)).toEqual({
        label: `${variant}.svg`,
        issues: [],
      });
      expect(parseCandidateArtwork(raw)).not.toBeNull();
    }
  });

  it('preserves canonical order in ordered layers', () => {
    const duotone = parseCandidateArtwork(DUOTONE_FIXTURE);
    expect(duotone?.primary).toHaveLength(1);
    expect(duotone?.secondary).toHaveLength(1);
    expect(
      duotone?.ordered.map((layer) => ({
        secondary: layer.secondary,
        dim: layer.dim,
      })),
    ).toEqual([
      { secondary: true, dim: false },
      { secondary: false, dim: false },
    ]);
    expect(parseCandidateArtwork(OUTLINE_FIXTURE)?.secondary).toHaveLength(0);
  });

  it('supports dimmed-stroke secondary layers without geometry changes', () => {
    const raw =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" fill="none" opacity="0.2"/><polyline points="7 10 12 15 17 10"/></svg>';
    expect(validateCandidateFile('duotone.svg', 'duotone', raw)).toEqual({
      label: 'duotone.svg',
      issues: [],
    });
    const artwork = parseCandidateArtwork(raw);
    expect(artwork?.secondary).toHaveLength(1);
    expect(
      artwork?.ordered.map((layer) => ({
        secondary: layer.secondary,
        dim: layer.dim,
      })),
    ).toEqual([
      { secondary: true, dim: true },
      { secondary: false, dim: false },
    ]);
    expect(artwork?.secondary[0].attrs['opacity']).toBeUndefined();
  });

  it('rejects invisible secondary layers without paint', () => {
    const raw =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16" fill="none" stroke="none" opacity="0.2"/><circle cx="12" cy="12" r="8"/></svg>';
    expect(validateCandidateFile('bad.svg', 'duotone', raw).issues).toEqual(
      expect.arrayContaining([expect.stringContaining('dimmed stroke')]),
    );
  });

  it('reports the production fallback honestly for check solid', () => {
    expect('check' in SOLARIS_SOLID_SVG).toBe(false);
    expect('check' in SOLARIS_DUOTONE_SVG).toBe(false);
    expect('plus' in SOLARIS_SOLID_SVG).toBe(false);
  });

  it('rejects a wrong viewBox', () => {
    const raw =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="8"/></svg>';
    expect(validateCandidateFile('bad.svg', 'outline', raw).issues).toEqual(
      expect.arrayContaining([expect.stringContaining('viewBox')]),
    );
    expect(parseCandidateArtwork(raw)).toBeNull();
  });

  it('rejects opacity layers in outline art', () => {
    expect(
      validateCandidateFile('bad.svg', 'outline', DUOTONE_FIXTURE).issues,
    ).toEqual(
      expect.arrayContaining([expect.stringContaining('full opacity')]),
    );
  });

  it('rejects duotone art without a secondary layer', () => {
    expect(
      validateCandidateFile('bad.svg', 'duotone', OUTLINE_FIXTURE).issues,
    ).toEqual(
      expect.arrayContaining([expect.stringContaining('secondary shape')]),
    );
  });

  it('requires double-quoted canonical attributes', () => {
    const raw =
      "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='8'/></svg>";
    expect(validateCandidateFile('quoted.svg', 'outline', raw).issues).toEqual(
      expect.arrayContaining([
        expect.stringContaining('production icon sanitizer'),
      ]),
    );
  });

  it('rejects documents with more than one root svg', () => {
    const raw = `${OUTLINE_FIXTURE}${OUTLINE_FIXTURE}`;
    expect(validateCandidateFile('double.svg', 'outline', raw).issues).toEqual(
      expect.arrayContaining([expect.stringContaining('single root')]),
    );
    expect(parseCandidateArtwork(raw)).toBeNull();
  });

  it('partitions containers carrying their own secondary marker', () => {
    const raw =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><g opacity="0.2"><circle cx="12" cy="12" r="8" fill="currentColor" stroke="none"/></g><circle cx="12" cy="12" r="8"/></svg>';
    expect(validateCandidateFile('grouped.svg', 'duotone', raw)).toEqual({
      label: 'grouped.svg',
      issues: [],
    });
    const artwork = parseCandidateArtwork(raw);
    expect(artwork?.primary.length).toBe(1);
    expect(artwork?.secondary.length).toBe(1);
  });

  it('rejects id attributes to prevent cross-instance collisions', () => {
    const raw =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" id="a"/></svg>';
    const report = validateCandidateFile('bad.svg', 'outline', raw);
    expect(report.issues.length).toBeGreaterThan(0);
    expect(report.issues.join(' ')).toContain('id');
  });

  it('rejects unsafe markup that the production sanitizer would alter', () => {
    const raw =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" onclick="alert(1)"/></svg>';
    expect(validateCandidateFile('bad.svg', 'outline', raw).issues).toEqual(
      expect.arrayContaining([
        expect.stringContaining('production icon sanitizer'),
      ]),
    );
  });
});
