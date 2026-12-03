import { configDefaults, defineConfig, mergeConfig } from 'vitest/config';

import viteConfig from './vite.config.ts';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      // jsdom enforces CORS; serving the test page from the API origin avoids preflight
      // requests that the mock backend does not model.
      environmentOptions: {
        jsdom: { url: 'http://api.test.local/' },
      },
      setupFiles: ['./tests/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
      exclude: [...configDefaults.exclude, 'public/**'],
      // Deterministic environment for tests; the API host is never contacted because
      // MSW intercepts every request and fails on unhandled ones.
      env: {
        VITE_APP_NAME: 'React Base Platform',
        VITE_API_BASE_URL: 'http://api.test.local/api',
        VITE_API_TIMEOUT: '10000',
        VITE_ENABLE_MOCK: 'false',
      },
      // Integration tests render the full Ant Design page several times per test.
      testTimeout: 20000,
      restoreMocks: true,
      unstubGlobals: true,
    },
  }),
);
