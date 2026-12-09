import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';

import { server } from '../../../mocks/server';
import { recordRequests } from '../../../tests/msw-utils';
import { login } from '@/features/auth/api/auth.api';

import { signInTestUser } from '../../../tests/render-with-providers';
import { refreshSession, signOut } from './session-api';

describe('session api', () => {
  it('sends the refresh cookie without any bearer token', async () => {
    signInTestUser();
    const recorder = recordRequests();
    server.use(
      http.post(`${env.apiBaseUrl}/Login/PostRefreshToken`, () =>
        HttpResponse.json({ id: 'u1', username: 'admin', role: 'admin', token: 'new-token' }),
      ),
    );

    await expect(refreshSession()).resolves.toMatchObject({ accessToken: 'new-token' });

    const [request] = recorder.find('POST', '/PostRefreshToken');
    expect(request?.authorization).toBeNull();
    recorder.stop();
  });

  it('resolves to null for an invalid response', async () => {
    server.use(
      http.post(`${env.apiBaseUrl}/Login/PostRefreshToken`, () => HttpResponse.json({ nope: 1 })),
    );

    await expect(refreshSession()).resolves.toBeNull();
  });

  it('clears the session and asks the server to revoke the refresh cookie on sign out', async () => {
    signInTestUser();
    const recorder = recordRequests();

    await signOut();

    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(recorder.find('POST', '/PostLogout')).toHaveLength(1);
    recorder.stop();
  });

  it('still signs out locally when the server cannot be reached', async () => {
    signInTestUser();
    server.use(http.post(`${env.apiBaseUrl}/Login/PostLogout`, () => HttpResponse.error()));

    await signOut();

    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('restores a session through the mock backend after login, and not after sign out', async () => {
    await login({ username: 'admin', password: 'secret' });

    await expect(refreshSession()).resolves.toMatchObject({ user: { name: 'admin' } });

    await signOut();

    await expect(refreshSession()).resolves.toBeNull();
  });
});
