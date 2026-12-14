import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  root: process.cwd(),
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: [path.resolve(process.cwd(), 'src/test/setup.ts')],
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'tests/**/*.{test,spec}.{ts,tsx}'],
    fileParallelism: false,
    maxWorkers: 1,
  },
});
