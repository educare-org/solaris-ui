import type {
  CandidateArtwork,
  CandidateVariant,
  IconCandidate,
  IconCandidateNotes,
  IconCandidateTreatment,
} from './model/icon-candidate.model';
import {
  parseCandidateArtwork,
  validateCandidateFile,
} from './functions/candidates';

import searchNotes from '../../../public/icon-candidates/search/icon.json';
import homeNotes from '../../../public/icon-candidates/home/icon.json';
import settingsNotes from '../../../public/icon-candidates/settings/icon.json';
import userNotes from '../../../public/icon-candidates/user/icon.json';
import notificationNotes from '../../../public/icon-candidates/notification/icon.json';
import folderNotes from '../../../public/icon-candidates/folder/icon.json';
import calendarNotes from '../../../public/icon-candidates/calendar/icon.json';
import heartNotes from '../../../public/icon-candidates/heart/icon.json';
import securityNotes from '../../../public/icon-candidates/security/icon.json';
import lockNotes from '../../../public/icon-candidates/lock/icon.json';
import downloadNotes from '../../../public/icon-candidates/download/icon.json';
import plusNotes from '../../../public/icon-candidates/plus/icon.json';
import checkNotes from '../../../public/icon-candidates/check/icon.json';
import xNotes from '../../../public/icon-candidates/x/icon.json';
import chevronDownNotes from '../../../public/icon-candidates/chevron-down/icon.json';
import rightArrowNotes from '../../../public/icon-candidates/right-arrow/icon.json';
import trashNotes from '../../../public/icon-candidates/trash/icon.json';
import fileTextNotes from '../../../public/icon-candidates/file-text/icon.json';

export interface CandidateSource {
  readonly id: string;
  readonly notes: IconCandidateNotes;
}

const TREATMENTS: readonly IconCandidateTreatment[] = [
  'preserved',
  'refined',
  'redesigned',
  'new',
];

const VARIANTS: readonly CandidateVariant[] = ['outline', 'solid', 'duotone'];

interface RawNotes {
  readonly concept: string;
  readonly secondary?: string;
  readonly notes: string;
  readonly provenance: string;
  readonly treatment?: string;
  readonly variants?: readonly string[];
}

function isTreatment(value: string): value is IconCandidateTreatment {
  return (TREATMENTS as readonly string[]).includes(value);
}

function isVariant(value: string): value is CandidateVariant {
  return (VARIANTS as readonly string[]).includes(value);
}

function toVariants(
  id: string,
  raw: readonly string[] | undefined,
): readonly CandidateVariant[] {
  if (!raw || raw.length === 0 || !raw.includes('outline')) {
    throw new Error(`Unknown icon variants for ${id}: ${JSON.stringify(raw)}`);
  }
  return raw.map((variant) => {
    if (!isVariant(variant)) {
      throw new Error(`Unknown icon variant for ${id}: ${variant}`);
    }
    return variant;
  });
}

function source(id: string, raw: RawNotes): CandidateSource {
  const treatment = raw.treatment;
  if (treatment !== undefined && !isTreatment(treatment)) {
    throw new Error(`Unknown icon treatment for ${id}: ${treatment}`);
  }
  return {
    id,
    notes: { ...raw, treatment, variants: toVariants(id, raw.variants) },
  };
}

export const CANDIDATE_SOURCES: readonly CandidateSource[] = [
  source('search', searchNotes),
  source('home', homeNotes),
  source('settings', settingsNotes),
  source('user', userNotes),
  source('notification', notificationNotes),
  source('folder', folderNotes),
  source('calendar', calendarNotes),
  source('heart', heartNotes),
  source('security', securityNotes),
  source('lock', lockNotes),
  source('download', downloadNotes),
  source('plus', plusNotes),
  source('check', checkNotes),
  source('x', xNotes),
  source('chevron-down', chevronDownNotes),
  source('right-arrow', rightArrowNotes),
  source('trash', trashNotes),
  source('file-text', fileTextNotes),
];

export type CandidateFetcher = (url: string) => Promise<string | null>;

export function createUrlFetcher(base: string): CandidateFetcher {
  return async (url: string) => {
    try {
      const response = await fetch(new URL(url, base).toString());
      return response.ok ? response.text() : null;
    } catch {
      return null;
    }
  };
}

function toArtwork(
  label: string,
  variant: 'outline' | 'solid' | 'duotone',
  raw: string,
  issues: string[],
): CandidateArtwork | undefined {
  const report = validateCandidateFile(label, variant, raw);
  if (report.issues.length > 0) {
    issues.push(...report.issues.map((issue) => `${label}: ${issue}`));
    return undefined;
  }
  const artwork = parseCandidateArtwork(raw);
  if (!artwork) {
    issues.push(`${label}: unable to parse artwork.`);
    return undefined;
  }
  return artwork;
}

export async function loadIconCandidates(
  fetcher: CandidateFetcher,
): Promise<{ candidates: IconCandidate[]; issues: string[] }> {
  const candidates: IconCandidate[] = [];
  const issues: string[] = [];
  for (const source of CANDIDATE_SOURCES) {
    const wanted = source.notes.variants;
    if (!wanted.includes('outline')) {
      issues.push(`${source.id}: missing required outline.svg.`);
      continue;
    }
    const outlineRaw = await fetcher(
      `icon-candidates/${source.id}/outline.svg`,
    );
    if (!outlineRaw) {
      issues.push(`${source.id}: missing required outline.svg.`);
      continue;
    }
    const label = `${source.id}/outline.svg`;
    const outline = toArtwork(label, 'outline', outlineRaw, issues);
    if (!outline) continue;
    const solidRaw = wanted.includes('solid')
      ? await fetcher(`icon-candidates/${source.id}/solid.svg`)
      : null;
    const solid = solidRaw
      ? toArtwork(`${source.id}/solid.svg`, 'solid', solidRaw, issues)
      : undefined;
    const duotoneRaw = wanted.includes('duotone')
      ? await fetcher(`icon-candidates/${source.id}/duotone.svg`)
      : null;
    const duotone = duotoneRaw
      ? toArtwork(`${source.id}/duotone.svg`, 'duotone', duotoneRaw, issues)
      : undefined;
    candidates.push({
      id: source.id,
      concept: source.notes.concept,
      secondary: source.notes.secondary,
      notes: source.notes.notes,
      provenance: source.notes.provenance,
      treatment: source.notes.treatment,
      variants: source.notes.variants,
      outline,
      solid,
      duotone,
    });
  }
  return { candidates, issues };
}
