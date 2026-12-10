export const OUTLINE_FIXTURE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/></svg>';

export const DUOTONE_FIXTURE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity="0.2" stroke="none"/><circle cx="12" cy="12" r="8"/></svg>';

export const SOLID_FIXTURE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="12" cy="12" r="8"/></svg>';

export const OUTLINE_ONLY_IDS = [
  'plus',
  'check',
  'x',
  'chevron-down',
  'right-arrow',
];

export const WITHOUT_SOLID_IDS = ['search', 'download', ...OUTLINE_ONLY_IDS];

export function candidateFileTree(
  ids: readonly string[],
): Record<string, string> {
  const files: Record<string, string> = {};
  for (const id of ids) {
    files[`icon-candidates/${id}/outline.svg`] = OUTLINE_FIXTURE;
    if (!OUTLINE_ONLY_IDS.includes(id)) {
      files[`icon-candidates/${id}/duotone.svg`] = DUOTONE_FIXTURE;
    }
    if (!WITHOUT_SOLID_IDS.includes(id)) {
      files[`icon-candidates/${id}/solid.svg`] = SOLID_FIXTURE;
    }
  }
  return files;
}
