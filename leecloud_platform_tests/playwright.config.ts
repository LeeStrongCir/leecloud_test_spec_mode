import { defineConfig } from '@playwright/test';

export default defineConfig({
  baseURL: 'http://localhost:3000',
  testDir: './e2e',
  use: {
    headless: true,
    screenshot: 'only-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 10000,
  },
  fullyParallel: false,
  workers: 1,
});
