import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/icons/src/**/*.spec.ts', 'tools/icons/**/*.spec.mjs'],
    // Full-collection compilation touches 589 files; keep headroom for cold CI.
    testTimeout: 30000,
    coverage: {
      enabled: false,
    },
  },
});
