import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';
import { AppError } from '@/core/error/app-error';

import { server } from '../../../mocks/server';
import { signInTestUser, TEST_ACCESS_TOKEN } from '../../../tests/render-with-providers';
import { httpClient } from './http-client';

const PROBE_URL = `${env.apiBaseUrl}/probe`;

function echoAuthorization() {
  server.use(
    http.get(PROBE_URL, ({ request }) =>
      HttpResponse.json({ authorization: request.headers.get('Authorization') }),
    ),
  );
}

/** A handler whose response is released manually, to simulate a slow request. */
function deferredResponse(status: number) {
  let release: () => void = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  server.use(
    http.get(PROBE_URL, async () => {
      await released;
      return HttpResponse.json({}, { status });
    }),
  );

  return release;
}

describe('httpClient', () => {
  it('uses the configured API base URL', () => {
    expect(httpClient.defaults.baseURL).toBe(env.apiBaseUrl);
  });

  it('sends the bearer token of the authenticated session', async () => {
    echoAuthorization();
    signInTestUser();

    const response = await httpClient.get<{ authorization: string | null }>('/probe');

    expect(response.data.authorization).toBe(`Bearer ${TEST_ACCESS_TOKEN}`);
  });

  it('sends no Authorization header when logged out', async () => {
    echoAuthorization();

    const response = await httpClient.get<{ authorization: string | null }>('/probe');

    expect(response.data.authorization).toBeNull();
  });

  it('rejects requests to another origin before sending them', async () => {
    signInTestUser();

    // No handler exists for this origin: if the request were sent, MSW would fail the test.
    await expect(httpClient.get('https://untrusted.example.com/steal')).rejects.toBeInstanceOf(
      AppError,
    );
  });

  it('normalizes HTTP errors', async () => {
    server.use(http.get(PROBE_URL, () => HttpResponse.json({}, { status: 500 })));

    await expect(httpClient.get('/probe')).rejects.toMatchObject({ kind: 'http', status: 500 });
  });

  it('clears the current session on 401 from that session', async () => {
    server.use(http.get(PROBE_URL, () => HttpResponse.json({}, { status: 401 })));
    signInTestUser();

    await expect(httpClient.get('/probe')).rejects.toMatchObject({ status: 401 });

    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('does not clear the session on 403', async () => {
    server.use(http.get(PROBE_URL, () => HttpResponse.json({}, { status: 403 })));
    signInTestUser();

    await expect(httpClient.get('/probe')).rejects.toMatchObject({ status: 403 });

    expect(useAuthStore.getState().status).toBe('authenticated');
  });

  it('ignores a late 401 from a previous session that used the same token', async () => {
    const release = deferredResponse(401);
    signInTestUser();

    const staleRequest = httpClient.get('/probe');

    // Re-login with the same demo token: a new session identity.
    useAuthStore.getState().clearSession();
    const newSessionId = signInTestUser();

    release();
    await expect(staleRequest).rejects.toMatchObject({ status: 401 });

    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      sessionId: newSessionId,
    });
  });

  it('cancels a request through AbortSignal', async () => {
    const release = deferredResponse(200);
    const controller = new AbortController();

    const request = httpClient.get('/probe', { signal: controller.signal });
    controller.abort();

    await expect(request).rejects.toMatchObject({ kind: 'cancelled' });
    release();
  });
});
