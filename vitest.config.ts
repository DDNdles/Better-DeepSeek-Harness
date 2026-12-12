import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@bdsh/shared': path.join(root, 'packages/shared/src/index.ts'),
    },
  },
  test: {
    environment: 'node',
    include: [
      'tests/**/*.test.ts',
      'packages/modules/notify/tests/core-notify.test.ts',
      'packages/modules/side-question/tests/core-prompt.test.ts',
    ],
  },
});
