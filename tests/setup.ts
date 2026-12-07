import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';

import { useAuthStore } from '@/core/auth/auth.store';

import { resetMockProducts } from '../mocks/handlers/products.handlers';
import { resetMockUsers } from '../mocks/handlers/users.handlers';
import { server } from '../mocks/server';
import { cleanupTestQueryClients } from './render-with-providers';

// Ant Design renders slowly in jsdom; the 1s default makes async queries flaky.
configure({ asyncUtilTimeout: 5000 });

// jsdom does not implement matchMedia, which Ant Design's responsive utilities use.
if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

// jsdom does not implement ResizeObserver, which Ant Design Table and Select use.
if (!('ResizeObserver' in window)) {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  Object.defineProperty(window, 'ResizeObserver', { writable: true, value: ResizeObserverStub });
}

// Any request without a handler fails the test instead of reaching a real network.
beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

beforeEach(() => {
  resetMockUsers();
  resetMockProducts();
});

afterEach(() => {
  cleanup();
  cleanupTestQueryClients();
  server.resetHandlers();
  server.events.removeAllListeners();
  useAuthStore.getState().clearSession();
});

afterAll(() => {
  server.close();
});
