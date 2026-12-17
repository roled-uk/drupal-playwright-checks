import { defineConfig } from '@playwright/test';
import { loadConfig } from './src/config.mjs';

const checks = loadConfig();
export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results/',
  workers: 2,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: checks.baseURL, ignoreHTTPSErrors: true },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
