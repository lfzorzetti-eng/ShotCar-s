import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        extends: './vite.config.mjs',
        test: {
          name: 'web',
          environment: 'jsdom',
          include: ['web/src/**/*.test.{ts,tsx}'],
          setupFiles: ['./web/src/test-utils/setup.ts'],
          // Os testes rodam com o back-end falso (mostra o botão da conta de teste).
          env: { VITE_API: 'mock' },
        },
      },
      {
        test: {
          name: 'server',
          environment: 'node',
          include: ['server/**/*.test.mjs'],
        },
      },
    ],
  },
});
