import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    testTimeout: 90000,
    hookTimeout: 180000,
    globals: true,
    environment: 'node',
    fileParallelism: false,
    maxConcurrency: 1
  }
});
