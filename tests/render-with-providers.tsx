import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App as AntdApp, ConfigProvider } from 'antd';
import { MemoryRouter } from 'react-router';

import { useAuthStore } from '@/core/auth/auth.store';

import type { UserRole } from '@/core/auth/auth.types';
import type { ReactElement, ReactNode } from 'react';

/** The token accepted by the mock backend. */
export const TEST_ACCESS_TOKEN = 'demo-access-token';

const queryClients = new Set<QueryClient>();

/** A fresh, isolated QueryClient: no retries and no garbage collection during a test. */
export function createTestQueryClient() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity, staleTime: 0 },
      mutations: { retry: false },
    },
  });

  queryClients.add(queryClient);

  return queryClient;
}

/** Called after each test by tests/setup.ts. */
export function cleanupTestQueryClients() {
  for (const queryClient of queryClients) {
    void queryClient.cancelQueries();
    queryClient.clear();
  }

  queryClients.clear();
}

/** Starts an authenticated session through the real auth store. Returns its session ID. */
export function signInTestUser(role: UserRole = 'admin'): string {
  useAuthStore.getState().setSession({
    user: { id: '1', name: 'Test User', role },
    accessToken: TEST_ACCESS_TOKEN,
  });

  const { sessionId } = useAuthStore.getState();

  if (sessionId === null) {
    throw new Error('Test session was not created.');
  }

  return sessionId;
}

interface TestProvidersProps {
  children: ReactNode;
  queryClient: QueryClient;
}

export function TestProviders({ children, queryClient }: TestProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {/* jsdom never fires transitionend, so closing animations would never finish. */}
      <ConfigProvider theme={{ token: { motion: false } }}>
        <AntdApp>{children}</AntdApp>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

interface RenderOptions {
  /** Router entries; set to null when the UI provides its own router (e.g. AppRouter). */
  initialEntries?: string[] | null;
  authenticated?: boolean;
  queryClient?: QueryClient;
}

export function renderWithProviders(
  ui: ReactElement,
  { initialEntries = ['/'], authenticated = false, queryClient }: RenderOptions = {},
) {
  if (authenticated) {
    signInTestUser();
  }

  const client = queryClient ?? createTestQueryClient();

  const content =
    initialEntries === null ? (
      ui
    ) : (
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    );

  return {
    queryClient: client,
    user: userEvent.setup(),
    ...render(<TestProviders queryClient={client}>{content}</TestProviders>),
  };
}
