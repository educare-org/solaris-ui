import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['packages/angular/src/vitest.setup.ts'],
    minWorkers: 1,
    maxWorkers: 1,
    coverage: {
      provider: 'v8',
      enabled: true,
      // All paths below are relative to the workspace root (vitest root = cwd).
      reportsDirectory: 'coverage/packages/angular',
      include: ['packages/angular/src/lib/**'],
      exclude: [
        'packages/angular/src/**/*.spec.ts',
        'packages/angular/src/**/*.test.ts',
        'packages/angular/src/**/*.stories.ts',
        'packages/angular/src/**/*.d.ts',
        'packages/angular/src/index.ts',
        'packages/angular/src/lib/**/index.ts',
        'packages/angular/src/lib/**/*.tokens.ts',
        'packages/angular/src/lib/**/*.types.ts',
        'packages/angular/src/lib/**/*.interface.ts',
        'packages/angular/src/lib/**/testing/**',
      ],
      thresholds: {
        global: {
          statements: 85,
          branches: 85,
          functions: 85,
          lines: 85,
        },
      },
    },
  },
});
