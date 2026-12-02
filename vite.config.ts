import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

import { designAlias } from './gallery/alias';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: designAlias },
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: 'src',
          environment: 'jsdom',
          setupFiles: ['./src/setup.ts'],
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: ['src/**/*.layout.test.{ts,tsx}'],
          // A file's first test pays its cold imports (ThemeSetting, FieldList),
          // which can pass 5 s on a loaded machine.
          testTimeout: 15_000,
        },
      },
      {
        extends: true,
        test: {
          name: 'gallery',
          environment: 'jsdom',
          setupFiles: ['./src/setup.ts'],
          include: ['gallery/**/*.test.{ts,tsx}'],
          // A gallery test renders whole pages from the full site data; its first
          // render in a file can take over 5 s on a loaded machine.
          testTimeout: 30_000,
        },
      },
      {
        // Real layout in headless Chromium, for what jsdom cannot measure: line
        // wrapping, element boxes, baselines. Name such a file `*.layout.test.tsx`.
        extends: true,
        test: {
          name: 'layout',
          include: ['src/**/*.layout.test.{ts,tsx}'],
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            instances: [{ browser: 'chromium' }],
            screenshotFailures: false,
          },
          testTimeout: 30_000,
        },
      },
    ],
  },
});
