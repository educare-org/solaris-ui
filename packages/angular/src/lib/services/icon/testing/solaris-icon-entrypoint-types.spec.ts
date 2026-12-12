import { describe, expect, it } from 'vitest';

import type { SolarisIconRenderConcept as SecondaryIconRenderConcept } from '@educarehq/solaris-ui/icons';
import type { SolarisIconRenderConcept as PrimaryIconRenderConcept } from '../model/solaris-icon-render.types';

describe('icon entrypoint type parity', () => {
  it('keeps the secondary render concept structurally identical to the canonical one', () => {
    const fromPrimary = {} as PrimaryIconRenderConcept;
    const fromSecondary: SecondaryIconRenderConcept = fromPrimary;
    const backToPrimary: PrimaryIconRenderConcept = fromSecondary;
    expect(backToPrimary).toBe(fromPrimary);
  });
});
