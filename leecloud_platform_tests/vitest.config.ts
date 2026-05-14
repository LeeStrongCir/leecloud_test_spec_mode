import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['integration/frontend/**/*.test.{ts,tsx}'],
    setupFiles: ['integration/frontend/setup.ts'],
  },
});
