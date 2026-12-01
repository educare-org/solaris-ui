import { describe, expect, it } from 'vitest';

import type { SolarisExporter } from '../model/export.types';
import {
  SOLARIS_EXPORT_CONFIG,
  SOLARIS_EXPORTERS,
} from '../token/export.tokens';
import { provideSolarisExport } from '../provider/provide-solaris-export';

const exporter: SolarisExporter = {
  id: 'csv',
  label: 'CSV',
  extension: 'csv',
  mime: 'text/csv',
  buildContent: () => '',
};

describe('provideSolarisExport', () => {
  it('provides empty defaults', () => {
    const providers = provideSolarisExport() as unknown as Array<{
      provide: unknown;
      useValue: unknown;
    }>;
    expect(providers).toHaveLength(2);
    expect(providers[0].provide).toBe(SOLARIS_EXPORTERS);
    expect(providers[0].useValue).toEqual([]);
    expect(providers[1].provide).toBe(SOLARIS_EXPORT_CONFIG);
    expect(providers[1].useValue).toEqual({});
  });

  it('provides the given exporters and config', () => {
    const exporters = [exporter];
    const config = { maxRows: 10 };
    const providers = provideSolarisExport(
      exporters,
      config,
    ) as unknown as Array<{
      provide: unknown;
      useValue: unknown;
    }>;
    expect(providers[0].useValue).toBe(exporters);
    expect(providers[1].useValue).toBe(config);
  });
});
