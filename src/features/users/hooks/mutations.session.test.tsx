import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';

import { server } from '../../../../mocks/server';
import { recordRequests } from '../../../../tests/msw-utils';
import {
  createTestQueryClient,
  signInTestUser,
  TestProviders,
} from '../../../../tests/render-with-providers';
import { useCreateUser } from './useCreateUser';
import { useDeleteUser } from './useDeleteUser';
import { useUpdateUser } from './useUpdateUser';

import type { ReactNode } from 'react';

const payload = {
  name: 'Session Test',
  email: 'session.test@example.com',
  role: 'user',
  status: 'active',
} as const;

function renderMutations() {
  const queryClient = createTestQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <TestProviders queryClient={queryClient}>{children}</TestProviders>
  );

  const { result } = renderHook(
    () => ({ create: useCreateUser(), update: useUpdateUser(), remove: useDeleteUser() }),
    { wrapper },
  );

  return { queryClient, result };
}

function relogin() {
  useAuthStore.getState().clearSession();
  return signInTestUser();
}

describe('mutation session scope', () => {
  it('refuses to send requests for a previous session, even with the same token', async () => {
    const recorder = recordRequests();
    const { result } = renderMutations();
    const oldSessionId = signInTestUser();
    relogin();

    const sessionChanged = expect.objectContaining({ code: 'SESSION_CHANGED' });

    await expect(
      result.current.create.mutateAsync({ sessionId: oldSessionId, payload }),
    ).rejects.toEqual(sessionChanged);
    await expect(
      result.current.update.mutateAsync({ sessionId: oldSessionId, id: '1', payload }),
    ).rejects.toEqual(sessionChanged);
    await expect(
      result.current.remove.mutateAsync({ sessionId: oldSessionId, id: '1' }),
    ).rejects.toEqual(sessionChanged);

    expect(recorder.requests).toHaveLength(0);
    recorder.stop();
  });

  it('sends the request for the current session', async () => {
    const recorder = recordRequests();
    const { result } = renderMutations();
    const sessionId = signInTestUser();

    await act(() => result.current.create.mutateAsync({ sessionId, payload }));

    expect(recorder.find('POST', '/users')).toHaveLength(1);
    recorder.stop();
  });

  it('does not invalidate the new session cache when an old mutation completes', async () => {
    let release: () => void = () => {};
    const released = new Promise<void>((resolve) => {
      release = resolve;
    });
    server.use(
      http.post(`${env.apiBaseUrl}/users`, async () => {
        await released;
        return HttpResponse.json({}, { status: 201 });
      }),
    );

    const { queryClient, result } = renderMutations();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const oldSessionId = signInTestUser();

    const pending = result.current.create.mutateAsync({ sessionId: oldSessionId, payload });
    await waitFor(() => expect(result.current.create.isPending).toBe(true));

    relogin();
    release();
    await act(() => pending);

    expect(invalidate).not.toHaveBeenCalled();
  });
});
