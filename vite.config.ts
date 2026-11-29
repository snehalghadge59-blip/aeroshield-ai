/**
 * @fileoverview Vite build configuration for AeroShield AI.
 *
 * Build targets:
 * - ES2020 for broad browser support (including Safari 14+)
 * - esbuild minification for smallest production bundle
 * - Manual chunk splitting: react, lucide icons, google genai
 *
 * Test runner: Vitest (configured separately via vitest.config.ts)
 */

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  build: {
    target: 'es2020',
    sourcemap: false,
    cssCodeSplit: true,
    minify: 'esbuild',
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      treeshake: true,
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('node_modules/@google')) {
            return 'vendor-genai';
          }
        },
      },
    },
    reportCompressedSize: true,
  },
});
