import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import * as path from 'path';

export default defineConfig({
  plugins: [
    // @vitejs/plugin-react transforms .tsx/.jsx files at the Vite plugin level
    // so vite:import-analysis sees already-compiled JS, not raw JSX.
    // This is needed because tsconfig.json has jsx:"preserve" for Next.js.
    react(),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/unit/setup.ts'],
    include: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.test.tsx'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
