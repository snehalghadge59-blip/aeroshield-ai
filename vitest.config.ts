/**
 * @fileoverview Vitest configuration for AeroShield AI.
 * Separated from vite.config.ts to avoid Vite 8 / Vitest 3 type conflicts
 * caused by the rolldown → rollup Plugin type migration in Vite 8.
 *
 * Environment: node (pure TypeScript unit tests — no DOM required)
 * Suite coverage: math engine, sanitizer, security, constants, presets,
 *                 impact simulator, logger, boundary values, ICS calendar,
 *                 component exports and prop-type contracts.
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./src/__tests__/setup.ts'],
    include: ['src/__tests__/**/*.test.ts', 'src/__tests__/**/*.test.tsx'],
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
  },
});
